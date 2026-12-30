import { createHash } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";
const CLOUDINARY_FOLDER = "awrman/products";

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

function createSignature(params, secret) {
  const sortedParams = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(sortedParams + secret)
    .digest("hex");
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
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return sendError(res, 401, "يجب تسجيل الدخول أولًا");
    }

    initializeFirebaseAdmin();

    const token = authorization.slice(7);
    const decodedToken = await getAuth().verifyIdToken(token);

    if (decodedToken.uid !== ADMIN_UID) {
      return sendError(res, 403, "ليس لديك صلاحية رفع الصور");
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return sendError(res, 500, "إعدادات Cloudinary غير مكتملة في الخادم");
    }

    const timestamp = Math.floor(Date.now() / 1000);

    const params = {
      folder: CLOUDINARY_FOLDER,
      timestamp,
    };

    const signature = createSignature(params, apiSecret);

    return res.status(200).json({
      success: true,
      cloudName,
      apiKey,
      timestamp,
      folder: CLOUDINARY_FOLDER,
      signature,
    });
  } catch (error) {
    console.error("Cloudinary signing error:", error);

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    return sendError(res, 500, "تعذر تجهيز رفع الصور");
  }
}
