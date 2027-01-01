import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";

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

function formatDate(timestamp) {
  if (!timestamp) return null;

  if (typeof timestamp.toDate === "function") {
    return timestamp.toDate().toISOString();
  }

  if (timestamp instanceof Date) {
    return timestamp.toISOString();
  }

  if (typeof timestamp === "string") {
    const date = new Date(timestamp);

    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  return null;
}

function getDateValue(timestamp) {
  if (!timestamp) return 0;

  if (typeof timestamp.toMillis === "function") {
    return timestamp.toMillis();
  }

  const date = new Date(timestamp);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function normalizePhone(customer) {
  const fullPhone = String(customer.fullPhone || "").trim();

  const phone =
    fullPhone ||
    [customer.phoneCountryCode || "", customer.phone || ""].join("");

  return phone.replace(/[^\d]/g, "");
}

function serializeOrder(doc) {
  const order = doc.data();

  return {
    id: doc.id,
    orderNumber: order.orderNumber || order.number || doc.id,
    status: order.status || "pending",
    total: Number(order.total || 0),
    subtotal: Number(order.subtotal || 0),
    shippingCost: Number(order.shippingCost || 0),
    paymentMethod: order.paymentMethod || "",
    shippingCompany: order.shippingCompany || "",
    createdAt: formatDate(order.createdAt),
    updatedAt: formatDate(order.updatedAt),
  };
}

function createCustomerKey(customer, orderId) {
  const phone = normalizePhone(customer);

  if (phone) return phone;

  // الطلب الذي لا يحتوي على رقم هاتف لا يُدمج مع عميل آخر.
  return `no-phone-${orderId}`;
}

function createCustomer(customer, orderId, createdAt, timestamp) {
  const phone = String(customer.phone || "").trim();
  const phoneCountryCode = String(customer.phoneCountryCode || "").trim();

  return {
    id: createCustomerKey(customer, orderId),
    name: customer.name || "عميل بدون اسم",
    phone,
    phoneCountryCode,
    fullPhone: customer.fullPhone || `${phoneCountryCode}${phone}`,
    country: customer.country || "",
    countryName: customer.countryName || "",
    countryCode: customer.countryCode || "",
    city: customer.city || "",
    neighborhood: customer.neighborhood || "",
    address: customer.address || customer.shortAddress || "",
    shortAddress: customer.shortAddress || customer.address || "",
    notes: customer.notes || customer.deliveryNotes || "",
    lastOrderAt: createdAt,
    orderCount: 0,
    completedOrderCount: 0,
    totalSpent: 0,
    orders: [],

    // تاريخ داخلي للمقارنة بين الطلبات، ولن يُرسل للواجهة.
    _lastOrderTimestamp: timestamp,
  };
}

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      return sendError(res, 405, "طريقة الطلب غير مسموحة");
    }

    const app = getAdminApp();
    const db = getAdminDb();

    await verifyAdmin(req, app);

    const snapshot = await db.collection("orders").get();

    const customersMap = new Map();

    snapshot.docs.forEach((doc) => {
      const order = doc.data();
      const customerData = order.customer || {};

      const customerKey = createCustomerKey(customerData, doc.id);
      const createdAt = formatDate(order.createdAt);
      const timestamp = getDateValue(order.createdAt);

      let customer = customersMap.get(customerKey);

      if (!customer) {
        customer = createCustomer(customerData, doc.id, createdAt, timestamp);

        customersMap.set(customerKey, customer);
      }

      // اعتماد بيانات أحدث طلب للعميل.
      if (timestamp >= customer._lastOrderTimestamp) {
        customer.name = customerData.name || customer.name;

        customer.phone = customerData.phone || customer.phone;

        customer.phoneCountryCode =
          customerData.phoneCountryCode || customer.phoneCountryCode;

        customer.fullPhone = customerData.fullPhone || customer.fullPhone;

        customer.country = customerData.country || customer.country;

        customer.countryName = customerData.countryName || customer.countryName;

        customer.countryCode = customerData.countryCode || customer.countryCode;

        customer.city = customerData.city || customer.city;

        customer.neighborhood =
          customerData.neighborhood || customer.neighborhood;

        customer.address =
          customerData.address || customerData.shortAddress || customer.address;

        customer.shortAddress =
          customerData.shortAddress ||
          customerData.address ||
          customer.shortAddress;

        customer.notes =
          customerData.notes || customerData.deliveryNotes || customer.notes;

        customer.lastOrderAt = createdAt;
        customer._lastOrderTimestamp = timestamp;
      }

      const serializedOrder = serializeOrder(doc);

      customer.orderCount += 1;

      if (serializedOrder.status === "completed") {
        customer.completedOrderCount += 1;
      }

      // الطلبات الملغاة لا تدخل في إجمالي المشتريات.
      if (serializedOrder.status !== "cancelled") {
        customer.totalSpent += serializedOrder.total;
      }

      customer.orders.push(serializedOrder);
    });

    const customers = Array.from(customersMap.values())
      .map((customer) => {
        // حذف الخاصية الداخلية دون إنشاء متغير غير مستخدم.
        delete customer._lastOrderTimestamp;

        customer.orders.sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
        );

        return customer;
      })
      .sort(
        (a, b) => new Date(b.lastOrderAt || 0) - new Date(a.lastOrderAt || 0),
      );

    return res.status(200).json({
      success: true,
      totalCustomers: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Admin customers error:", error);

    if (error.status === 401 || error.status === 403) {
      return sendError(res, error.status, error.message);
    }

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    return sendError(res, 500, "تعذر تحميل بيانات العملاء حاليًا");
  }
}
