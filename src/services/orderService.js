import { db } from "../lib/firebase";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";

export async function createOrder(orderData) {
  if (!orderData?.customer || !orderData?.items?.length) {
    throw new Error("بيانات الطلب غير مكتملة");
  }

  const orderRef = doc(collection(db, "orders"));

  const orderNumber = `ORD-${orderRef.id.slice(0, 8).toUpperCase()}`;

  const order = {
    orderNumber,

    customer: {
      name: orderData.customer.name || "",
      phone: orderData.customer.phone || "",
      country: orderData.customer.country || "",
      countryName: orderData.customer.countryName || "",
      city: orderData.customer.city || "",
      neighborhood: orderData.customer.neighborhood || "",
      address: orderData.customer.address || "",
      notes: orderData.customer.notes || "",
    },

    items: orderData.items.map((item) => ({
      id: item.id,
      name: item.name || "",
      image: item.image || "",
      price: Number(item.price || 0),
      quantity: Number(item.quantity || 1),
    })),

    cartCount: Number(orderData.cartCount || 0),
    subtotal: Number(orderData.subtotal || 0),
    shippingCost: Number(orderData.shippingCost || 0),
    total: Number(orderData.total || 0),

    paymentMethod: orderData.paymentMethod || "الدفع عند الاستلام",
    status: "pending",
    createdAt: serverTimestamp(),
  };

  await setDoc(orderRef, order);

  return {
    id: orderRef.id,
    orderNumber,
  };
}
