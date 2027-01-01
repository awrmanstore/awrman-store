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

function getValidFee(value) {
  const fee = Number(value);

  return Number.isFinite(fee) && fee >= 0 ? fee : null;
}

function getValidThreshold(value) {
  const threshold = Number(value ?? 0);

  return Number.isFinite(threshold) && threshold >= 0 && threshold <= 10000000
    ? threshold
    : 0;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendError(res, 405, "طريقة الطلب غير مسموحة");
  }

  try {
    const db = getAdminDb();

    const settingsSnapshot = await db.collection("settings").doc("store").get();

    if (!settingsSnapshot.exists) {
      return res.status(200).json({
        success: true,
        shipping: {
          companies: [],
          freeShippingThreshold: 0,
          defaultCompanyId: null,
          officialShippingFee: null,
          officialShippingOptionId: null,
        },
      });
    }

    const settings = settingsSnapshot.data();
    const shipping = settings.shipping || {};

    const companies = (
      Array.isArray(shipping.companies) ? shipping.companies : []
    )
      .filter((company) => company && company.active === true)
      .map((company) => {
        const options = (Array.isArray(company.options) ? company.options : [])
          .filter((option) => option && option.active === true)
          .map((option) => ({
            id: String(option.id || ""),
            name: String(option.name || ""),
            fee: getValidFee(option.fee),
            estimatedDelivery: String(option.estimatedDelivery || ""),
            description: String(option.description || ""),
          }))
          .filter((option) => option.id && option.fee !== null);

        return {
          id: String(company.id || ""),
          name: String(company.name || ""),
          logo:
            typeof company.logo === "string" &&
            company.logo.startsWith("https://")
              ? company.logo
              : "",
          isDefault: company.isDefault === true,
          options,
        };
      })
      .filter((company) => company.id && company.options.length > 0);

    const defaultCompany = companies.find((company) => company.isDefault);

    const officialOption = defaultCompany?.options?.[0] || null;

    return res.status(200).json({
      success: true,
      shipping: {
        companies,
        freeShippingThreshold: getValidThreshold(
          shipping.freeShippingThreshold,
        ),
        defaultCompanyId: defaultCompany?.id || null,
        officialShippingFee: officialOption?.fee ?? null,
        officialShippingOptionId: officialOption?.id || null,
      },
    });
  } catch (error) {
    console.error("Public shipping options error:", error);

    return sendError(res, 500, "تعذر تحميل خيارات الشحن حاليًا");
  }
}
