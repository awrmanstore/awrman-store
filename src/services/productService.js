import { db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export async function getProducts() {
  try {
    const productsRef = collection(db, "products");
    const snapshot = await getDocs(productsRef);

    return snapshot.docs.map((productDoc) => ({
      ...productDoc.data(),
      id: productDoc.id,
    }));
  } catch (error) {
    console.error("خطأ في جلب المنتجات:", error);

    throw new Error("تعذر تحميل المنتجات حاليًا", {
      cause: error,
    });
  }
}
