import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, Timestamp, getFirestore } from "firebase-admin/firestore";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";

const ALLOWED_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

function getAdminApp() {
  const existingApp = getApps().find((app) => app.name === "[DEFAULT]");

  if (existingApp) return existingApp;

  const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!serviceAccountText) {
    throw new Error("Firebase service account is not configured");
  }

  const serviceAccount = JSON.parse(serviceAccountText);
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

function getAdminDb() {
  return getFirestore(getAdminApp());
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

function formatDate(timestamp) {
  if (!timestamp) return null;

  if (typeof timestamp.toDate === "function") {
    return timestamp.toDate().toISOString();
  }

  return timestamp instanceof Date ? timestamp.toISOString() : null;
}

function serializeOrder(doc) {
  const order = doc.data();

  const statusHistory = Array.isArray(order.statusHistory)
    ? order.statusHistory.map((entry) => ({
        ...entry,
        changedAt: formatDate(entry.changedAt),
      }))
    : [];

  return {
    id: doc.id,
    ...order,
    createdAt: formatDate(order.createdAt),
    updatedAt: formatDate(order.updatedAt),
    statusHistory,
  };
}

async function verifyAdmin(req, app) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    const error = new Error("يجب تسجيل الدخول أولًا");
    error.status = 401;
    throw error;
  }

  const token = authorization.slice(7);
  const decodedToken = await getAuth(app).verifyIdToken(token);

  if (decodedToken.uid !== ADMIN_UID) {
    const error = new Error("ليس لديك صلاحية الوصول");
    error.status = 403;
    throw error;
  }
}

function getProductImage(product) {
  if (typeof product.image === "string") {
    return product.image;
  }

  if (Array.isArray(product.images) && product.images.length > 0) {
    const firstImage = product.images[0];

    return typeof firstImage === "string" ? firstImage : firstImage?.url || "";
  }

  return "";
}

async function normalizeOrderItems(db, items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("يجب إضافة منتج واحد على الأقل");
  }

  if (items.length > 100) {
    throw new Error("عدد المنتجات في الطلب أكبر من المسموح");
  }

  const normalizedItems = [];

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];

    if (!item || typeof item !== "object") {
      throw new Error("بيانات أحد المنتجات غير صالحة");
    }

    const quantity = Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      throw new Error("كمية أحد المنتجات غير صالحة");
    }

    // منتج مخصص لهذا الطلب فقط
    if (item.isCustom === true) {
      const name = String(item.name || "").trim();
      const price = Number(item.price);

      if (!name || name.length > 160) {
        throw new Error("اسم المنتج المخصص غير صالح");
      }

      if (!Number.isFinite(price) || price < 0 || price > 10000000) {
        throw new Error("سعر المنتج المخصص غير صالح");
      }

      normalizedItems.push({
        id:
          typeof item.id === "string" && item.id.startsWith("custom-")
            ? item.id
            : `custom-${Date.now()}-${index}`,
        name,
        image: typeof item.image === "string" ? item.image : "",
        price,
        quantity,
        total: price * quantity,
        isCustom: true,
      });

      continue;
    }

    // منتج موجود في كتالوج المتجر
    const productId = String(item.productId || item.id || "").trim();

    if (!productId || productId.startsWith("custom-")) {
      throw new Error("معرّف المنتج غير صالح");
    }

    const productSnapshot = await db
      .collection("products")
      .doc(productId)
      .get();

    if (!productSnapshot.exists) {
      throw new Error(`المنتج غير موجود: ${productId}`);
    }

    const product = productSnapshot.data();

    const name = String(
      product.name || product.title || item.name || "",
    ).trim();

    // يسمح للمدير بتحديد سعر خاص لهذا الطلب
    const price =
      item.price !== undefined && item.price !== null
        ? Number(item.price)
        : Number(product.price);

    if (!name) {
      throw new Error("اسم المنتج غير صالح");
    }

    if (!Number.isFinite(price) || price < 0 || price > 10000000) {
      throw new Error(`سعر المنتج غير صالح: ${name}`);
    }

    normalizedItems.push({
      id: productId,
      name,
      image: getProductImage(product),
      price,
      quantity,
      total: price * quantity,
      isCustom: false,
    });
  }

  return normalizedItems;
}

export default async function handler(req, res) {
  try {
    const app = getAdminApp();
    const db = getAdminDb();

    await verifyAdmin(req, app);

    // جلب جميع الطلبات
    if (req.method === "GET") {
      const snapshot = await db
        .collection("orders")
        .orderBy("createdAt", "desc")
        .get();

      return res.status(200).json({
        success: true,
        orders: snapshot.docs.map(serializeOrder),
      });
    }

    // تحديث طلب موجود
    if (req.method === "PUT") {
      const orderId = String(req.query.id || "").trim();

      if (!orderId) {
        return sendError(res, 400, "رقم الطلب غير صالح");
      }

      const orderRef = db.collection("orders").doc(orderId);
      const orderSnapshot = await orderRef.get();

      if (!orderSnapshot.exists) {
        return sendError(res, 404, "الطلب غير موجود");
      }

      const oldOrder = orderSnapshot.data();
      const body = req.body || {};
      const updates = {};

      // تحديث الحالة وحفظ سجل التغييرات
      if (body.status !== undefined) {
        if (!ALLOWED_STATUSES.includes(body.status)) {
          return sendError(res, 400, "حالة الطلب غير صالحة");
        }

        const oldStatus = oldOrder.status || "pending";
        const newStatus = body.status;

        updates.status = newStatus;

        // لا نضيف سجلًا إذا لم تتغير الحالة
        if (oldStatus !== newStatus) {
          const existingHistory = Array.isArray(oldOrder.statusHistory)
            ? [...oldOrder.statusHistory]
            : [];

          // إضافة الحالة القديمة للطلبات التي لم يكن لها سجل سابق
          if (existingHistory.length === 0 && oldOrder.status) {
            existingHistory.push({
              status: oldStatus,
              changedAt: oldOrder.createdAt || Timestamp.now(),
              initial: true,
            });
          }

          existingHistory.push({
            status: newStatus,
            previousStatus: oldStatus,
            changedAt: Timestamp.now(),
          });

          updates.statusHistory = existingHistory;
        }
      }

      // تحديث المنتجات والمجموع الفرعي
      if (body.items !== undefined) {
        const normalizedItems = await normalizeOrderItems(db, body.items);

        updates.items = normalizedItems;

        updates.subtotal = normalizedItems.reduce(
          (sum, item) => sum + item.total,
          0,
        );

        updates.cartCount = normalizedItems.reduce(
          (sum, item) => sum + item.quantity,
          0,
        );
      }

      // تحديث تكلفة الشحن
      if (body.shippingCost !== undefined) {
        const shippingCost = Number(body.shippingCost);

        if (
          !Number.isFinite(shippingCost) ||
          shippingCost < 0 ||
          shippingCost > 1000000
        ) {
          return sendError(res, 400, "تكلفة الشحن غير صالحة");
        }

        updates.shippingCost = shippingCost;
        updates.totalPendingShipping = false;
      }

      // إعادة حساب الإجمالي عند تغيير المنتجات أو الشحن
      if (body.items !== undefined || body.shippingCost !== undefined) {
        const subtotal =
          updates.subtotal !== undefined
            ? updates.subtotal
            : Number(oldOrder.subtotal || 0);

        const shippingCost =
          updates.shippingCost !== undefined
            ? updates.shippingCost
            : oldOrder.shippingCost;

        if (shippingCost === null || shippingCost === undefined) {
          updates.total = subtotal;
          updates.totalPendingShipping = true;
        } else {
          updates.total = subtotal + Number(shippingCost);
          updates.totalPendingShipping = false;
        }
      }

      if (body.paymentMethod !== undefined) {
        const paymentMethod = String(body.paymentMethod).trim();

        if (!paymentMethod || paymentMethod.length > 100) {
          return sendError(res, 400, "طريقة الدفع غير صالحة");
        }

        updates.paymentMethod = paymentMethod;
      }

      if (body.shippingCompany !== undefined) {
        updates.shippingCompany = String(body.shippingCompany).trim();
      }

      if (body.customer !== undefined) {
        if (
          !body.customer ||
          typeof body.customer !== "object" ||
          Array.isArray(body.customer)
        ) {
          return sendError(res, 400, "بيانات العميل غير صالحة");
        }

        updates.customer = {
          ...(oldOrder.customer || {}),
          ...body.customer,
        };
      }

      if (Object.keys(updates).length === 0) {
        return sendError(res, 400, "لم يتم إرسال أي تعديلات");
      }

      updates.updatedAt = FieldValue.serverTimestamp();

      await orderRef.update(updates);

      const updatedSnapshot = await orderRef.get();

      return res.status(200).json({
        success: true,
        message: "تم تحديث الطلب بنجاح",
        order: serializeOrder(updatedSnapshot),
      });
    }

    // حذف طلب موجود
    if (req.method === "DELETE") {
      const orderId = String(req.query.id || "").trim();

      if (!orderId) {
        return sendError(res, 400, "رقم الطلب غير صالح");
      }

      const orderRef = db.collection("orders").doc(orderId);
      const orderSnapshot = await orderRef.get();

      if (!orderSnapshot.exists) {
        return sendError(res, 404, "الطلب غير موجود");
      }

      await orderRef.delete();

      return res.status(200).json({
        success: true,
        message: "تم حذف الطلب بنجاح",
        orderId,
      });
    }

    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  } catch (error) {
    console.error("Admin orders error:", error);

    if (error.status === 401 || error.status === 403) {
      return sendError(res, error.status, error.message);
    }

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    if (
      error.message === "يجب إضافة منتج واحد على الأقل" ||
      error.message === "عدد المنتجات في الطلب أكبر من المسموح" ||
      error.message === "بيانات أحد المنتجات غير صالحة" ||
      error.message === "كمية أحد المنتجات غير صالحة" ||
      error.message === "اسم المنتج المخصص غير صالح" ||
      error.message === "سعر المنتج المخصص غير صالح" ||
      error.message === "معرّف المنتج غير صالح" ||
      error.message === "اسم المنتج غير صالح" ||
      error.message.startsWith("المنتج غير موجود:") ||
      error.message.startsWith("سعر المنتج غير صالح:")
    ) {
      return sendError(res, 400, error.message);
    }

    return sendError(res, 500, "تعذر تنفيذ العملية حاليًا");
  }
}
