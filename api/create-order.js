import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

function getAdminDb() {
  if (!getApps().length) {
    const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (!serviceAccountText) {
      throw new Error("Firebase service account is not configured");
    }

    const serviceAccount = JSON.parse(serviceAccountText);

    serviceAccount.private_key = serviceAccount.private_key.replace(
      /\\n/g,
      "\n",
    );

    initializeApp({
      credential: cert(serviceAccount),
    });
  }

  return getFirestore();
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const db = getAdminDb();

    const { customer, items, shipping } = req.body || {};

    // التحقق من بيانات الطلب
    if (!customer || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, "بيانات الطلب غير مكتملة");
    }

    if (items.length > 50) {
      return sendError(res, 400, "عدد المنتجات في الطلب غير صالح");
    }

    // التحقق من بيانات العميل
    const customerName = String(customer.name || "").trim();
    const phone = String(customer.phone || "").trim();
    const country = String(customer.country || "").trim();
    const city = String(customer.city || "").trim();
    const address = String(customer.address || "").trim();
    const neighborhood = String(customer.neighborhood || "").trim();

    if (
      !customerName ||
      !phone ||
      !country ||
      !city ||
      !address ||
      !neighborhood
    ) {
      return sendError(res, 400, "يرجى إكمال بيانات التوصيل");
    }

    // التحقق من اختيار شركة الشحن وخيار التوصيل
    const companyId = String(shipping?.companyId || "").trim();
    const optionId = String(shipping?.optionId || "").trim();

    if (!companyId || !optionId) {
      return sendError(res, 400, "يرجى اختيار شركة الشحن وطريقة التوصيل");
    }

    // التحقق من المنتجات والكميات
    const quantities = new Map();

    for (const item of items) {
      const productId = String(item?.id || "").trim();
      const quantity = Number(item?.quantity);

      if (
        !productId ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return sendError(res, 400, "بيانات أحد المنتجات غير صحيحة");
      }

      if (quantities.has(productId)) {
        return sendError(res, 400, "يوجد منتج مكرر في الطلب");
      }

      quantities.set(productId, quantity);
    }

    // قراءة المنتجات من Firestore للتحقق من الأسعار الحقيقية
    const productIds = [...quantities.keys()];

    const productSnapshots = await Promise.all(
      productIds.map((id) => db.collection("products").doc(id).get()),
    );

    const orderItems = [];
    let subtotal = 0;

    for (const productDoc of productSnapshots) {
      if (!productDoc.exists) {
        return sendError(res, 400, "أحد المنتجات لم يعد متوفرًا");
      }

      const product = productDoc.data();

      if (product.active !== true) {
        return sendError(res, 400, "أحد المنتجات غير متاح حاليًا");
      }

      const price = Number(product.price);
      const quantity = quantities.get(productDoc.id);

      if (!Number.isFinite(price) || price <= 0) {
        return sendError(res, 400, "سعر أحد المنتجات غير صالح");
      }

      const itemTotal = roundMoney(price * quantity);

      subtotal += itemTotal;

      orderItems.push({
        id: productDoc.id,
        name: String(product.name || ""),
        image: String(product.image || product.images?.[0] || ""),
        price,
        quantity,
        total: itemTotal,
      });
    }

    subtotal = roundMoney(subtotal);

    // قراءة إعدادات الشحن مباشرة من Firestore
    const settingsSnapshot = await db.collection("settings").doc("store").get();

    if (!settingsSnapshot.exists) {
      return sendError(res, 400, "إعدادات الشحن غير متاحة حاليًا");
    }

    const settings = settingsSnapshot.data();
    const shippingSettings = settings.shipping || {};

    const companies = Array.isArray(shippingSettings.companies)
      ? shippingSettings.companies
      : [];

    // التحقق من الشركة المختارة
    const selectedCompany = companies.find(
      (company) =>
        String(company.id || "") === companyId && company.active === true,
    );

    if (!selectedCompany) {
      return sendError(res, 400, "شركة الشحن المختارة غير متاحة حاليًا");
    }

    // التحقق من خيار التوصيل المختار
    const options = Array.isArray(selectedCompany.options)
      ? selectedCompany.options
      : [];

    const selectedOption = options.find(
      (option) =>
        String(option.id || "") === optionId && option.active === true,
    );

    if (!selectedOption) {
      return sendError(res, 400, "خيار التوصيل المختار غير متاح حاليًا");
    }

    // التحقق من رسوم الشحن
    const optionFee = Number(selectedOption.fee);

    if (!Number.isFinite(optionFee) || optionFee < 0) {
      console.error("Invalid shipping option fee:", {
        companyId,
        optionId,
      });

      return sendError(res, 500, "تعذر التحقق من رسوم الشحن حاليًا");
    }

    // التحقق من حد الشحن المجاني
    const freeShippingThreshold = Number(
      shippingSettings.freeShippingThreshold ?? 0,
    );

    if (!Number.isFinite(freeShippingThreshold) || freeShippingThreshold < 0) {
      console.error("Invalid free shipping threshold");

      return sendError(res, 500, "إعدادات الشحن المجاني غير صالحة");
    }

    // حساب رسوم الشحن من الخادم
    const hasFreeShipping =
      freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;

    const shippingCost = hasFreeShipping ? 0 : roundMoney(optionFee);

    const total = roundMoney(subtotal + shippingCost);

    // إنشاء الطلب
    const orderRef = db.collection("orders").doc();

    const orderNumber = `ORD-${orderRef.id.slice(0, 8).toUpperCase()}`;

    const order = {
      orderNumber,

      customer: {
        name: customerName,
        phone,

        phoneCountryCode: String(
          customer.phoneCountryCode || customer.phoneCode || "+966",
        ),

        fullPhone: String(
          customer.fullPhone ||
            `${customer.phoneCountryCode || customer.phoneCode || "+966"}${phone}`,
        ),

        country,
        countryName: String(customer.countryName || ""),
        city,
        neighborhood,
        address,
        notes: String(customer.notes || "").trim(),
      },

      items: orderItems,

      cartCount: orderItems.reduce((count, item) => count + item.quantity, 0),

      subtotal,

      // بيانات شركة الشحن المختارة
      shippingCompany: {
        id: String(selectedCompany.id),
        name: String(selectedCompany.name || ""),
        logo: String(selectedCompany.logo || ""),
      },

      // بيانات خيار التوصيل المختار
      shippingOption: {
        id: String(selectedOption.id),
        name: String(selectedOption.name || ""),
        estimatedDelivery: String(selectedOption.estimatedDelivery || ""),
        description: String(selectedOption.description || ""),
      },

      shippingCost,
      total,
      totalPendingShipping: false,
      freeShipping: hasFreeShipping,

      paymentMethod: "الدفع عند الاستلام",
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    };

    await orderRef.set(order);

    return res.status(201).json({
      success: true,
      message: "تم إنشاء الطلب بنجاح",

      order: {
        id: orderRef.id,
        ...order,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Create order error:", error);

    return sendError(
      res,
      500,
      "تعذر إنشاء الطلب حاليًا، يرجى المحاولة مرة أخرى",
    );
  }
}
