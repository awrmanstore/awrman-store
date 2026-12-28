import { db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getStoreSettings() {
  try {
    const settingsRef = doc(db, "settings", "store");
    const settingsSnapshot = await getDoc(settingsRef);

    if (!settingsSnapshot.exists()) {
      return null;
    }

    return {
      id: settingsSnapshot.id,
      ...settingsSnapshot.data(),
    };
  } catch (error) {
    console.error("خطأ في جلب إعدادات المتجر:", error);

    throw new Error("تعذر تحميل إعدادات المتجر حاليًا", {
      cause: error,
    });
  }
}
