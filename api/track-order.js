import { cert, getApps, initializeApp } from "firebase-admin/app";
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

function normalizePhone(phone) {
  return String(phone || "")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[^\d]/g, "");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const { orderNumber, phone } = req.body || {};

    const cleanOrderNumber = String(orderNumber || "")
      .trim()
      .toUpperCase();

    const cleanPhone = normalizePhone(phone);

    if (!cleanOrderNumber || !cleanPhone) {
      return sendError(res, 400, "يرجى إدخال رقم الطلب ورقم الهاتف");
    }

    if (
      cleanOrderNumber.length > 30 ||
      cleanPhone.length < 8 ||
      cleanPhone.length > 15
    ) {
      return sendError(res, 400, "بيانات الاستعلام غير صحيحة");
    }

    const db = getAdminDb();

    const snapshot = await db
      .collection("orders")
      .where("orderNumber", "==", cleanOrderNumber)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return sendError(
        res,
        404,
        "لم يتم العثور على طلب مطابق، تحقق من البيانات",
      );
    }

    const orderDoc = snapshot.docs[0];
    const order = orderDoc.data();

    const savedPhone = normalizePhone(
      order.customer?.fullPhone ||
        `${order.customer?.phoneCountryCode || "+966"}${order.customer?.phone || ""}`,
    );

    if (!savedPhone || savedPhone !== cleanPhone) {
      return sendError(
        res,
        404,
        "لم يتم العثور على طلب مطابق، تحقق من البيانات",
      );
    }

    return res.status(200).json({
      success: true,
      message: "تم العثور على الطلب",
      order: {
        id: orderDoc.id,
        orderNumber: order.orderNumber,
        status: order.status || "pending",
        items: order.items || [],
        cartCount: order.cartCount || 0,
        subtotal: order.subtotal || 0,
        shippingCost: order.shippingCost ?? null,
        total: order.total || 0,
        totalPendingShipping: order.totalPendingShipping === true,
        paymentMethod: order.paymentMethod || "",
        createdAt: order.createdAt?.toDate
          ? order.createdAt.toDate().toISOString()
          : null,
      },
    });
  } catch (error) {
    console.error("Track order error:", error);

    return sendError(res, 500, "تعذر الاستعلام عن الطلب حاليًا، حاول مرة أخرى");
  }
}
