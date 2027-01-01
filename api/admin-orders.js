import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";

const ALLOWED_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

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

function formatDate(timestamp) {
  if (!timestamp) return null;

  if (typeof timestamp.toDate === "function") {
    return timestamp.toDate().toISOString();
  }

  return timestamp instanceof Date ? timestamp.toISOString() : null;
}

function serializeOrder(doc) {
  const order = doc.data();

  return {
    id: doc.id,
    ...order,
    createdAt: formatDate(order.createdAt),
    updatedAt: formatDate(order.updatedAt),
  };
}

async function verifyAdmin(req) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    const error = new Error("يجب تسجيل الدخول أولًا");
    error.status = 401;
    throw error;
  }

  const token = authorization.slice(7);
  const decodedToken = await getAuth().verifyIdToken(token);

  if (decodedToken.uid !== ADMIN_UID) {
    const error = new Error("ليس لديك صلاحية الوصول");
    error.status = 403;
    throw error;
  }
}

export default async function handler(req, res) {
  try {
    const db = getAdminDb();

    await verifyAdmin(req);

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

      const body = req.body || {};
      const updates = {};

      if (body.status !== undefined) {
        if (!ALLOWED_STATUSES.includes(body.status)) {
          return sendError(res, 400, "حالة الطلب غير صالحة");
        }

        updates.status = body.status;
      }

      if (body.shippingCost !== undefined) {
        const shippingCost = Number(body.shippingCost);

        if (!Number.isFinite(shippingCost) || shippingCost < 0) {
          return sendError(res, 400, "تكلفة الشحن غير صالحة");
        }

        updates.shippingCost = shippingCost;
        updates.total =
          Number(orderSnapshot.data().subtotal || 0) + shippingCost;
        updates.totalPendingShipping = false;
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

        const oldCustomer = orderSnapshot.data().customer || {};

        updates.customer = {
          ...oldCustomer,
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

    return sendError(res, 500, "تعذر تنفيذ العملية حاليًا");
  }
}
