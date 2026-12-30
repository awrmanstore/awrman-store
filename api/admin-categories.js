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

function createSlug(value) {
  return cleanText(value, 150)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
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

export default async function handler(req, res) {
  if (!["GET", "POST", "PUT", "DELETE"].includes(req.method)) {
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
      return sendError(res, 403, "ليس لديك صلاحية إدارة التصنيفات");
    }

    const db = getFirestore();
    const categoriesRef = db.collection("categories");

    // جلب جميع التصنيفات
    if (req.method === "GET") {
      const snapshot = await categoriesRef.orderBy("createdAt", "desc").get();

      const categories = snapshot.docs.map((categoryDoc) => ({
        id: categoryDoc.id,
        ...categoryDoc.data(),
      }));

      return res.status(200).json({
        success: true,
        categories,
      });
    }

    const body = req.body || {};

    // إضافة تصنيف
    if (req.method === "POST") {
      const name = cleanText(body.name, 150);
      const slug = createSlug(body.slug || name);
      const description = cleanText(body.description, 1000);
      const english = cleanText(body.english, 100);
      const count = cleanText(body.count, 100);
      const image = normalizeImage(body.image);
      const active = body.active !== false;

      if (!name) {
        return sendError(res, 400, "اسم التصنيف مطلوب");
      }

      if (!slug) {
        return sendError(res, 400, "رابط التصنيف غير صالح");
      }

      if (!image) {
        return sendError(
          res,
          400,
          "صورة التصنيف مطلوبة ويجب أن تكون من Cloudinary",
        );
      }

      const duplicate = await categoriesRef
        .where("slug", "==", slug)
        .limit(1)
        .get();

      if (!duplicate.empty) {
        return sendError(res, 409, "رابط التصنيف مستخدم بالفعل");
      }

      const categoryRef = categoriesRef.doc();

      await categoryRef.set({
        name,
        title: name,
        slug,
        description,
        english,
        image,
        count,
        active,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return res.status(201).json({
        success: true,
        message: "تمت إضافة التصنيف بنجاح",
        categoryId: categoryRef.id,
      });
    }

    // تعديل أو حذف يحتاجان إلى معرّف التصنيف
    const categoryId = cleanText(body.id || req.query?.id, 150);

    if (!categoryId || categoryId.includes("/")) {
      return sendError(res, 400, "معرّف التصنيف غير صالح");
    }

    const categoryRef = categoriesRef.doc(categoryId);
    const categorySnapshot = await categoryRef.get();

    if (!categorySnapshot.exists) {
      return sendError(res, 404, "التصنيف غير موجود");
    }

    // تعديل تصنيف
    if (req.method === "PUT") {
      const name = cleanText(body.name, 150);
      const slug = createSlug(body.slug || name);
      const description = cleanText(body.description, 1000);
      const english = cleanText(body.english, 100);
      const count = cleanText(body.count, 100);
      const image = normalizeImage(body.image);

      if (!name) {
        return sendError(res, 400, "اسم التصنيف مطلوب");
      }

      if (!slug) {
        return sendError(res, 400, "رابط التصنيف غير صالح");
      }

      if (!image) {
        return sendError(res, 400, "صورة التصنيف غير صالحة");
      }

      const duplicate = await categoriesRef
        .where("slug", "==", slug)
        .limit(2)
        .get();

      const hasDuplicate = duplicate.docs.some((doc) => doc.id !== categoryId);

      if (hasDuplicate) {
        return sendError(res, 409, "رابط التصنيف مستخدم بالفعل");
      }

      await categoryRef.update({
        name,
        title: name,
        slug,
        description,
        english,
        image,
        count,
        active: body.active !== false,
        updatedAt: FieldValue.serverTimestamp(),
      });

      return res.status(200).json({
        success: true,
        message: "تم تحديث التصنيف بنجاح",
      });
    }

    // حذف تصنيف
    if (req.method === "DELETE") {
      await categoryRef.delete();

      return res.status(200).json({
        success: true,
        message: "تم حذف التصنيف بنجاح",
      });
    }
  } catch (error) {
    console.error("Admin categories API error:", error);

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    return sendError(res, 500, "تعذر تنفيذ العملية، حاول مرة أخرى");
  }
}
