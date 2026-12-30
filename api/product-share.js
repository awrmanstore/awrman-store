import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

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

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanDescription(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function validImageUrl(value) {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") {
      return "";
    }

    return url.toString();
  } catch {
    return "";
  }
}

function createHtml({ title, description, image, url }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeImage = escapeHtml(image);
  const safeUrl = escapeHtml(url);

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>${safeTitle} | اورمان ستور</title>

  <meta name="description" content="${safeDescription}">

  <link rel="canonical" href="${safeUrl}">

  <meta property="og:type" content="product">
  <meta property="og:locale" content="ar_AR">
  <meta property="og:site_name" content="اورمان ستور">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDescription}">
  <meta property="og:image" content="${safeImage}">
  <meta property="og:image:secure_url" content="${safeImage}">
  <meta property="og:image:alt" content="${safeTitle}">
  <meta property="og:url" content="${safeUrl}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDescription}">
  <meta name="twitter:image" content="${safeImage}">
</head>

<body>
  <main>
    <h1>${safeTitle}</h1>
    <p>${safeDescription}</p>
    <img src="${safeImage}" alt="${safeTitle}">
    <a href="${safeUrl}">عرض المنتج في اورمان ستور</a>
  </main>
</body>
</html>`;
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    initializeFirebaseAdmin();

    const slug = String(req.query.slug || "").trim();

    if (!slug || slug.length > 200) {
      return res.status(400).send("Invalid product URL");
    }

    const db = getFirestore();
    const productsRef = db.collection("products");

    let product = null;

    const slugSnapshot = await productsRef
      .where("seoSlug", "==", slug)
      .limit(1)
      .get();

    if (!slugSnapshot.empty) {
      product = {
        id: slugSnapshot.docs[0].id,
        ...slugSnapshot.docs[0].data(),
      };
    } else {
      const productDoc = await productsRef.doc(slug).get();

      if (productDoc.exists) {
        product = {
          id: productDoc.id,
          ...productDoc.data(),
        };
      }
    }

    if (!product || product.active === false) {
      return res.status(404).send("Product Not Found");
    }

    const host = req.headers["x-forwarded-host"] || req.headers.host;

    if (!host || /[\s/\\]/.test(host)) {
      return res.status(400).send("Invalid host");
    }

    const baseUrl = `https://${host}`;

    const productSlug = String(product.seoSlug || product.id);

    const productUrl = `${baseUrl}/products/${encodeURIComponent(productSlug)}`;

    const title = String(
      product.seoTitle || product.name || "منتج من اورمان",
    ).slice(0, 200);

    const description = cleanDescription(
      product.seoDescription || product.description || product.name,
    );

    const image = validImageUrl(
      product.image || (Array.isArray(product.images) ? product.images[0] : ""),
    );

    if (!image) {
      return res.status(404).send("Product Image Not Found");
    }

    const html = createHtml({
      title,
      description,
      image,
      url: productUrl,
    });

    res.setHeader("Content-Type", "text/html; charset=utf-8");

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600",
    );

    if (req.method === "HEAD") {
      return res.status(200).end();
    }

    return res.status(200).send(html);
  } catch (error) {
    console.error("Product share preview error:", error);

    return res.status(500).send("Unable to load product preview");
  }
}
