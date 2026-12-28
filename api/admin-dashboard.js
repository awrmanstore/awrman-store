import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";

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

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return sendError(res, 401, "يجب تسجيل الدخول أولًا");
    }

    const token = authorization.slice(7);

    const db = getAdminDb();
    const decodedToken = await getAuth().verifyIdToken(token);

    if (decodedToken.uid !== ADMIN_UID) {
      return sendError(res, 403, "ليس لديك صلاحية الوصول");
    }

    const [ordersSnapshot, productsSnapshot] = await Promise.all([
      db.collection("orders").get(),
      db.collection("products").get(),
    ]);

    const orders = ordersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const customers = new Set();

    for (const order of orders) {
      const customer = order.customer || {};

      const customerKey =
        customer.fullPhone ||
        `${customer.phoneCountryCode || ""}${customer.phone || ""}` ||
        customer.name;

      if (customerKey) {
        customers.add(String(customerKey).trim());
      }
    }

    const pendingOrders = orders.filter(
      (order) => order.status === "pending",
    ).length;

    const activeProducts = productsSnapshot.docs.filter(
      (doc) => doc.data().active === true,
    ).length;

    const recentOrders = [...orders]
      .sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      })
      .slice(0, 5)
      .map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber || "",
        customerName: order.customer?.name || "عميل",
        total: Number(order.total || order.subtotal || 0),
        status: order.status || "pending",
        itemsCount: Array.isArray(order.items)
          ? order.items.reduce(
              (total, item) => total + Number(item.quantity || 0),
              0,
            )
          : 0,
        createdAt: formatDate(order.createdAt),
      }));

    return res.status(200).json({
      success: true,
      statistics: {
        totalOrders: orders.length,
        pendingOrders,
        totalProducts: activeProducts,
        totalCustomers: customers.size,
      },
      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    return sendError(res, 500, "تعذر تحميل إحصائيات المتجر");
  }
}
