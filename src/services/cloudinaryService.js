import { auth } from "../lib/firebase";

const SIGNATURE_ENDPOINT = "/api/sign-cloudinary-upload";

export async function uploadProductImage(file) {
  if (!(file instanceof File)) {
    throw new Error("ملف الصورة غير صالح.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("يجب اختيار ملف صورة.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
  }

  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("يجب تسجيل الدخول إلى لوحة الإدارة أولًا.");
  }

  const token = await currentUser.getIdToken();

  const signatureResponse = await fetch(SIGNATURE_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const signatureData = await signatureResponse.json();

  if (!signatureResponse.ok || !signatureData.success) {
    throw new Error(
      signatureData.message || "تعذر تجهيز رفع الصورة.",
    );
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("folder", signatureData.folder);
  formData.append("signature", signatureData.signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  const uploadData = await uploadResponse.json();

  if (!uploadResponse.ok) {
    throw new Error(
      uploadData.error?.message || "فشل رفع الصورة إلى Cloudinary.",
    );
  }

  return {
    url: uploadData.secure_url,
    public_id: uploadData.public_id,
    width: uploadData.width,
    height: uploadData.height,
    format: uploadData.format,
    bytes: uploadData.bytes,
    alt: file.name,
  };
}