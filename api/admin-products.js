import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import sanitizeHtml from "sanitize-html";

const ADMIN_UID = "HEgz9QSMiBYvdja5kC7IqvTZs043";
const MAX_IMAGES = 8;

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

function parseNumber(value, fieldName, options = {}) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`قيمة ${fieldName} غير صحيحة`);
  }

  if (number < (options.min ?? 0)) {
    throw new Error(`قيمة ${fieldName} لا يمكن أن تكون سالبة`);
  }

  if (options.integer && !Number.isInteger(number)) {
    throw new Error(`قيمة ${fieldName} يجب أن تكون رقمًا صحيحًا`);
  }

  if (options.max !== undefined && number > options.max) {
    throw new Error(`قيمة ${fieldName} أكبر من الحد المسموح`);
  }

  return number;
}

function sanitizeDescription(value) {
  return sanitizeHtml(value, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "span",
      "div",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
      h4: ["style"],
      span: ["style"],
      div: ["style"],
    },
    allowedStyles: {
      "*": {
        color: [
          /^#[0-9a-fA-F]{3,8}$/,
          /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/,
        ],
        "background-color": [
          /^#[0-9a-fA-F]{3,8}$/,
          /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/,
        ],
        "text-align": [/^(right|left|center|justify)$/],
        "font-weight": [/^(normal|bold|[1-9]00)$/],
        "font-style": [/^(normal|italic)$/],
        "text-decoration": [/^(none|underline|line-through)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
      }),
    },
    disallowedTagsMode: "discard",
  });
}

function normalizeImages(images) {
  if (!Array.isArray(images)) return [];

  return images
    .slice(0, MAX_IMAGES)
    .map((image) => {
      const url =
        typeof image === "string"
          ? image
          : typeof image?.url === "string"
            ? image.url
            : "";

      if (!url) return null;

      try {
        const parsedUrl = new URL(url);

        if (
          parsedUrl.protocol !== "https:" ||
          parsedUrl.hostname !== "res.cloudinary.com"
        ) {
          return null;
        }

        return {
          url: parsedUrl.toString(),
          public_id:
            typeof image === "object" ? cleanText(image.public_id, 300) : "",
          width:
            typeof image === "object" && Number.isFinite(Number(image.width))
              ? Number(image.width)
              : null,
          height:
            typeof image === "object" && Number.isFinite(Number(image.height))
              ? Number(image.height)
              : null,
          format: typeof image === "object" ? cleanText(image.format, 20) : "",
          bytes:
            typeof image === "object" && Number.isFinite(Number(image.bytes))
              ? Number(image.bytes)
              : null,
          alt: typeof image === "object" ? cleanText(image.alt, 200) : "",
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function createSlug(value) {
  return cleanText(value, 150)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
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
      return sendError(res, 403, "ليس لديك صلاحية إضافة المنتجات");
    }

    const body = req.body || {};

    const name = cleanText(body.name, 200);
    const categoryId = cleanText(body.categoryId, 150);
    const description = sanitizeDescription(body.description || "");

    if (!name) {
      return sendError(res, 400, "اسم المنتج مطلوب");
    }

    if (!categoryId) {
      return sendError(res, 400, "يرجى اختيار تصنيف المنتج");
    }

    if (!description.trim()) {
      return sendError(res, 400, "وصف المنتج مطلوب");
    }

    const db = getFirestore();

    // التحقق من التصنيف مباشرة من Firestore
    const categoryRef = db.collection("categories").doc(categoryId);
    const categorySnapshot = await categoryRef.get();

    if (!categorySnapshot.exists) {
      return sendError(res, 400, "التصنيف المحدد غير موجود");
    }

    const categoryData = categorySnapshot.data();

    if (categoryData.active === false) {
      return sendError(res, 400, "هذا التصنيف غير نشط");
    }

    const categoryName = cleanText(
      categoryData.name || categoryData.title,
      100,
    );

    if (!categoryName) {
      return sendError(res, 400, "اسم التصنيف غير صالح");
    }

    const categorySlug = cleanText(categoryData.slug, 150);

    const price = parseNumber(body.price, "السعر");

    const oldPrice =
      body.oldPrice === "" ||
      body.oldPrice === null ||
      body.oldPrice === undefined
        ? null
        : parseNumber(body.oldPrice, "السعر السابق");

    const stock = parseNumber(body.stock ?? 0, "المخزون", {
      integer: true,
    });

    const rating = parseNumber(body.rating ?? 0, "التقييم", {
      max: 5,
    });

    const images = normalizeImages(body.images);

    if (!images.length) {
      return sendError(res, 400, "يجب رفع صورة واحدة على الأقل");
    }

    const imageUrls = images.map((item) => item.url);
    const primaryImage = imageUrls[0];

    const seoTitle = cleanText(body.seoTitle || name, 200);
    const seoDescription = cleanText(
      body.seoDescription || description.replace(/<[^>]*>/g, " "),
      300,
    );

    const seoSlug = createSlug(body.seoSlug || name);

    if (!seoSlug) {
      return sendError(res, 400, "رابط SEO غير صالح");
    }

    const productsRef = db.collection("products");

    const duplicateSlug = await productsRef
      .where("seoSlug", "==", seoSlug)
      .limit(1)
      .get();

    if (!duplicateSlug.empty) {
      return sendError(res, 409, "رابط SEO مستخدم بالفعل، اختر رابطًا آخر");
    }

    const productData = {
      name,

      // بيانات التصنيف المعتمدة من Firestore
      categoryId,
      category: categoryName,
      categorySlug,

      description,
      price,
      oldPrice,
      stock,

      sku: cleanText(body.sku, 100),
      badge: cleanText(body.badge, 100),
      rating,

      active: body.active !== false,

      image: primaryImage,
      images: imageUrls,
      imageDetails: images,

      seoTitle,
      seoSlug,
      seoDescription,

      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const productRef = productsRef.doc();

    await productRef.set(productData);

    return res.status(201).json({
      success: true,
      message: "تمت إضافة المنتج بنجاح",
      productId: productRef.id,
    });
  } catch (error) {
    console.error("Admin create product error:", error);

    if (
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired"
    ) {
      return sendError(res, 401, "انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
    }

    if (error.message?.startsWith("قيمة ")) {
      return sendError(res, 400, error.message);
    }

    return sendError(res, 500, "تعذر حفظ المنتج، حاول مرة أخرى");
  }
}
