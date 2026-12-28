import { readFile } from "node:fs/promises";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import path from "node:path";

async function main() {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const email = process.argv[2];

  if (!serviceAccountPath) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_PATH غير محدد");
  }

  if (!email) {
    throw new Error("يرجى تحديد بريد حساب المسؤول");
  }

  const filePath = path.resolve(serviceAccountPath);
  const serviceAccount = JSON.parse(
    await readFile(filePath, "utf8")
  );

  serviceAccount.private_key = serviceAccount.private_key.replace(
    /\\n/g,
    "\n"
  );

  initializeApp({
    credential: cert(serviceAccount),
  });

  const auth = getAuth();
  const user = await auth.getUserByEmail(email);

  await auth.setCustomUserClaims(user.uid, {
    ...user.customClaims,
    admin: true,
  });

  console.log("تم منح صلاحية المسؤول بنجاح.");
  console.log("البريد:", user.email);
}

main().catch((error) => {
  console.error("تعذر منح الصلاحية:", error.message);
  process.exitCode = 1;
});
