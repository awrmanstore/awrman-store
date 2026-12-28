import { db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export async function getCategories() {
  try {
    const categoriesRef = collection(db, "categories");
    const snapshot = await getDocs(categoriesRef);

    return snapshot.docs.map((categoryDoc) => ({
      ...categoryDoc.data(),
      id: categoryDoc.id,
    }));
  } catch (error) {
    console.error("خطأ في جلب التصنيفات:", error);

    throw new Error("تعذر تحميل التصنيفات حاليًا", {
      cause: error,
    });
  }
}
