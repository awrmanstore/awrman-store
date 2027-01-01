import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";

function initializeFirebaseAdmin() {
  if (getApps().length) return;

  const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!serviceAccountText) {
    throw new Error("Firebase service account is not configured");
  }

  const serviceAccount = JSON.parse(serviceAccountText);
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");

  initializeApp({
    credential: cert(serviceAccount),
  });
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

function cleanText(value, maxLength = 300) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function normalizeImage(value) {
  if (!value) return "";

  try {
    const imageUrl = new URL(value);

    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== "res.cloudinary.com"
    ) {
      return "";
    }

    return imageUrl.toString();
  } catch {
    return "";
  }
}

function normalizeId(value) {
  const id = cleanText(value, 100);

  if (!id || id.includes("/")) return "";

  return id;
}

function normalizeShipping(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  if (!Array.isArray(data.companies)) {
    return null;
  }

  if (data.companies.length > 100) {
    return null;
  }

  // حد الشحن المجاني
  const freeShippingThreshold = Number(data.freeShippingThreshold ?? 0);

  if (
    !Number.isFinite(freeShippingThreshold) ||
    freeShippingThreshold < 0 ||
    freeShippingThreshold > 10000000
  ) {
    return null;
  }

  const usedCompanyIds = new Set();
  let defaultCompanyCount = 0;

  const companies = [];

  for (const company of data.companies) {
    if (!company || typeof company !== "object") {
      return null;
    }

    const id = normalizeId(company.id);
    const name = cleanText(company.name, 150);
    const logo = normalizeImage(company.logo);

    if (!id || !name || usedCompanyIds.has(id)) {
      return null;
    }

    if (!logo) {
      return null;
    }

    usedCompanyIds.add(id);

    const isDefault = company.isDefault === true;
    const active = company.active !== false;

    if (isDefault) {
      defaultCompanyCount += 1;

      if (!active) {
        return null;
      }
    }

    if (!Array.isArray(company.options)) {
      return null;
    }

    if (company.options.length > 50) {
      return null;
    }

    const usedOptionIds = new Set();

    const options = [];

    for (const option of company.options) {
      if (!option || typeof option !== "object") {
        return null;
      }

      const optionId = normalizeId(option.id);
      const optionName = cleanText(option.name, 150);
      const fee = Number(option.fee);

      if (
        !optionId ||
        !optionName ||
        usedOptionIds.has(optionId) ||
        !Number.isFinite(fee) ||
        fee < 0 ||
        fee > 100000
      ) {
        return null;
      }

      usedOptionIds.add(optionId);

      options.push({
        id: optionId,
        name: optionName,
        fee,
        estimatedDelivery: cleanText(option.estimatedDelivery, 150),
        description: cleanText(option.description, 500),
        active: option.active !== false,
      });
    }

    companies.push({
      id,
      name,
      logo,
      active,
      isDefault,
      options,
    });
  }

  if (defaultCompanyCount > 1) {
    return null;
  }

  return {
    companies,
    freeShippingThreshold,
  };
}

export default async function handler(req, res) {
  if (!["GET", "PUT"].includes(req.method)) {
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return sendError(res, 401, "يجب تسجيل الدخول أولًا");
    }

    initializeFirebaseAdmin();

    const token = authorization.slice(7);
    const decodedToken = await getAuth().verifyIdToken(token);

    if (decodedToken.uid !== ADMIN_UID) {
      return sendError(res, 403, "ليس لديك صلاحية إدارة الشحن");
    }

    const db = getFirestore();
    const settingsRef = db.collection("settings").doc("store");

    // جلب إعدادات الشحن
    if (req.method === "GET") {
      const snapshot = await settingsRef.get();

      if (!snapshot.exists) {
        return res.status(200).json({
          success: true,
          shipping: {
            companies: [],
            freeShippingThreshold: 0,
          },
        });
      }

      const settings = snapshot.data() || {};
      const shipping = settings.shipping || {};

      return res.status(200).json({
        success: true,
        shipping: {
          ...shipping,
          companies: shipping.companies || [],
          freeShippingThreshold: Number(shipping.freeShippingThreshold ?? 0),
        },
      });
    }

    // حفظ إعدادات الشحن
    const shipping = normalizeShipping(req.body?.shipping);

    if (!shipping) {
      return sendError(
        res,
        400,
        "بيانات الشحن غير صالحة، تحقق من الشركات وخياراتها وحد الشحن المجاني",
      );
    }

    await settingsRef.set(
      {
        shipping,
        updatedAt: FieldValue.serverTimestamp(),
      },
      {
        merge: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "تم حفظ إعدادات الشحن بنجاح",
      shipping,
    });
  } catch (error) {
    console.error("Admin shipping API error:", error);

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    return sendError(500, "تعذر تنفيذ العملية، حاول مرة أخرى");
  }
}
