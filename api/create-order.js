import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue } from "firebase-admin/firestore";
import { getFirestore } from "firebase-admin/firestore";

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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const db = getAdminDb();
    const { customer, items } = req.body || {};

    if (!customer || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, "بيانات الطلب غير مكتملة");
    }

    if (items.length > 50) {
      return sendError(res, 400, "عدد المنتجات في الطلب غير صالح");
    }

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

      const itemTotal = price * quantity;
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

      cartCount: orderItems.reduce((total, item) => total + item.quantity, 0),

      subtotal,
      shippingCost: null,
      total: subtotal,
      totalPendingShipping: true,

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
