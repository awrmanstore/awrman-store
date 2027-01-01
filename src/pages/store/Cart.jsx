import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaShoppingBag,
  FaArrowLeft,
  FaLeaf,
  FaShieldAlt,
  FaTrash,
  FaPlus,
  FaMinus,
  FaCheck,
  FaLock,
  FaBoxOpen,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { useCart } from "../../context/useCart";

function Cart() {
  const { cartItems, cartCount, cartTotal, removeFromCart, updateQuantity } =
    useCart();

  const [shippingSettings, setShippingSettings] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(true);
  const [shippingError, setShippingError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadShippingSettings() {
      try {
        setShippingLoading(true);
        setShippingError(false);

        const response = await fetch("/api/shipping-options", {
          method: "GET",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("تعذر تحميل إعدادات الشحن");
        }

        const data = await response.json();

        if (!data.success || !data.shipping) {
          throw new Error("بيانات الشحن غير متاحة");
        }

        setShippingSettings(data.shipping);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Cart shipping settings error:", error);
          setShippingError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setShippingLoading(false);
        }
      }
    }

    loadShippingSettings();

    return () => controller.abort();
  }, []);

  const formatPrice = (price) => `${Number(price).toLocaleString("ar-SA")} ر.س`;

  const freeShippingThreshold = Number(
    shippingSettings?.freeShippingThreshold || 0,
  );

  const officialShippingFee =
    shippingSettings?.officialShippingFee !== null &&
    shippingSettings?.officialShippingFee !== undefined
      ? Number(shippingSettings.officialShippingFee)
      : null;

  const hasFreeShipping =
    freeShippingThreshold > 0 && cartTotal >= freeShippingThreshold;

  const shippingCost = hasFreeShipping
    ? 0
    : officialShippingFee !== null && Number.isFinite(officialShippingFee)
      ? officialShippingFee
      : null;

  const totalWithShipping =
    shippingCost !== null ? cartTotal + shippingCost : null;

  const primaryButtonStyle = {
    backgroundColor: "#10251C",
    color: "#FFFFFF",
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#10251C] px-4 py-10 text-center sm:py-14 md:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full border border-[#C5A45E]/15 sm:h-72 sm:w-72" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-[#C5A45E]/15 sm:h-80 sm:w-80" />

        <div className="relative z-10">
          <span className="mb-3 block text-[9px] tracking-[5px] text-[#D7BC82] sm:text-[10px]">
            AWRMAN STORE
          </span>

          <div className="mx-auto mb-3 h-px w-10 bg-[#C5A45E] sm:mb-5 sm:w-14" />

          <h1
            style={{ color: "#FFFFFF" }}
            className="font-[Amiri] text-3xl font-bold sm:text-4xl md:text-6xl"
          >
            سلة المشتريات
          </h1>

          <p className="mt-2 text-xs text-[#EDE5D8] sm:mt-4 sm:text-sm">
            كل اختياراتك الطبيعية في مكان واحد
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-3 py-7 sm:px-5 sm:py-10 md:py-14 lg:px-8">
        {/* Checkout Steps */}
        <div className="mx-auto mb-8 flex max-w-xl items-center justify-center sm:mb-12">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82] sm:h-9 sm:w-9">
              <FaShoppingBag size={12} />
            </span>
            <span className="text-[11px] font-bold text-[#10251C] sm:text-sm">
              السلة
            </span>
          </div>

          <div className="mx-2 h-px flex-1 bg-[#D8CBB7] sm:mx-5" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8CBB7] bg-white text-[10px] text-[#A98A49] sm:h-9 sm:w-9 sm:text-xs">
              02
            </span>
            <span className="text-[10px] text-[#777D73] sm:text-sm">
              التوصيل
            </span>
          </div>

          <div className="mx-2 h-px flex-1 bg-[#D8CBB7] sm:mx-5" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8CBB7] bg-white text-[10px] text-[#A98A49] sm:h-9 sm:w-9 sm:text-xs">
              03
            </span>
            <span className="text-[10px] text-[#777D73] sm:text-sm">
              التأكيد
            </span>
          </div>
        </div>

        {cartItems.length === 0 ? (
          /* Empty Cart */
          <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#E5DED1] bg-white shadow-sm sm:rounded-3xl">
            <div className="px-5 py-11 text-center sm:px-12 sm:py-16 md:py-20">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#E5DED1] bg-[#F5F0E7] sm:mb-8 sm:h-28 sm:w-28">
                <FaBoxOpen className="text-3xl text-[#A98A49] sm:text-4xl" />
              </div>

              <span className="mb-2 block text-[9px] font-semibold tracking-[3px] text-[#A98A49] sm:mb-3 sm:text-[10px] sm:tracking-[4px]">
                YOUR CART IS EMPTY
              </span>

              <h2
                style={{ color: "#10251C" }}
                className="font-[Amiri] text-2xl font-bold sm:text-3xl md:text-4xl"
              >
                سلتك تنتظر اختياراتك
              </h2>

              <p className="mx-auto mt-3 max-w-md text-xs leading-7 text-[#626B62] sm:mt-5 sm:text-sm sm:leading-8">
                لم تضف أي منتجات إلى سلتك حتى الآن. اكتشف تشكيلتنا المختارة من
                العسل الطبيعي ومنتجات النحل وخيرات الطبيعة.
              </p>

              <Link
                to="/products"
                style={primaryButtonStyle}
                className="mx-auto mt-6 inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-3 rounded-full px-6 py-3 text-xs font-bold shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:mt-9 sm:min-h-14 sm:gap-4 sm:px-9 sm:text-sm"
              >
                اكتشف المنتجات
                <FaArrowLeft className="text-[#D7BC82]" />
              </Link>
            </div>

            {/* Benefits */}
            <div className="grid border-t border-[#EDE5D8] bg-[#FBF9F5] sm:grid-cols-2">
              <div className="flex items-center justify-center gap-2 border-b border-[#EDE5D8] px-3 py-4 sm:gap-3 sm:border-b-0 sm:border-l sm:py-6">
                <FaLeaf className="text-base text-[#A98A49] sm:text-xl" />
                <span className="text-xs font-medium text-[#526054] sm:text-sm">
                  مختارات طبيعية بعناية
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 px-3 py-4 sm:gap-3 sm:py-6">
                <FaShieldAlt className="text-base text-[#A98A49] sm:text-xl" />
                <span className="text-xs font-medium text-[#526054] sm:text-sm">
                  تجربة تسوق مريحة
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-5 sm:gap-8 lg:grid-cols-3">
            {/* Cart Products */}
            <section className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between border-b border-[#DCCFBC] pb-3 sm:mb-6 sm:pb-5">
                <div>
                  <h2 className="font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                    منتجاتك المختارة
                  </h2>
                  <p className="mt-1 text-[10px] text-[#626B62] sm:text-xs">
                    راجع اختياراتك قبل إتمام الطلب
                  </p>
                </div>

                <span className="rounded-full border border-[#E5DED1] bg-white px-3 py-1.5 text-[10px] font-bold text-[#526054] sm:px-4 sm:py-2 sm:text-xs">
                  {cartCount} قطعة
                </span>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {cartItems.map((item) => (
                  <article
                    key={item.id}
                    className="group rounded-xl border border-[#E5DED1] bg-white p-3 shadow-sm transition duration-300 hover:border-[#C5A45E]/70 hover:shadow-md sm:flex sm:items-center sm:gap-5 sm:rounded-2xl sm:p-5"
                  >
                    {/* Product Information */}
                    <div className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-4">
                      <Link
                        to={`/products/${item.id}`}
                        className="block h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F5F0E7] sm:h-28 sm:w-28 sm:rounded-xl"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <span className="mb-1 text-[8px] font-semibold tracking-wider text-[#A98A49] sm:mb-2 sm:text-[10px]">
                          AWRMAN COLLECTION
                        </span>

                        <Link
                          to={`/products/${item.id}`}
                          className="line-clamp-2 font-[Amiri] text-base font-bold leading-6 text-[#10251C] transition hover:text-[#A98A49] sm:text-xl"
                        >
                          {item.name}
                        </Link>

                        <p className="mt-1 text-[10px] text-[#626B62] sm:mt-2 sm:text-sm">
                          {formatPrice(item.price)} للقطعة
                        </p>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="mt-2 flex w-fit items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium text-[#A17A70] transition hover:bg-red-50 hover:text-red-700 sm:mt-3 sm:gap-2 sm:px-3 sm:py-2 sm:text-xs"
                        >
                          <FaTrash size={9} />
                          إزالة المنتج
                        </button>
                      </div>
                    </div>

                    {/* Quantity and Price */}
                    <div className="mt-3 flex items-center justify-between border-t border-[#EDE5D8] pt-3 sm:mt-0 sm:flex-col sm:items-end sm:justify-center sm:gap-4 sm:border-0 sm:pt-0">
                      <div className="flex items-center gap-1 rounded-full border border-[#E5DED1] bg-[#FBF9F5] p-0.5 sm:p-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label="زيادة الكمية"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#10251C] text-white transition hover:bg-[#1B382A] sm:h-9 sm:w-9"
                        >
                          <FaPlus size={9} />
                        </button>

                        <span className="min-w-7 text-center text-xs font-bold text-[#10251C] sm:min-w-9 sm:text-sm">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label="تقليل الكمية"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DED1] bg-white text-[#10251C] transition hover:bg-[#EDE5D8] disabled:cursor-not-allowed disabled:opacity-30 sm:h-9 sm:w-9"
                        >
                          <FaMinus size={9} />
                        </button>
                      </div>

                      <div className="text-left">
                        <span className="block text-[9px] text-[#777D73] sm:text-[10px]">
                          الإجمالي
                        </span>
                        <span className="mt-0.5 block text-xs font-bold text-[#10251C] sm:mt-1 sm:text-sm">
                          {formatPrice(Number(item.price || 0) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Continue Shopping */}
              <Link
                to="/products"
                className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#A98A49] transition hover:bg-white hover:text-[#10251C] sm:mt-7 sm:gap-3 sm:px-4 sm:py-3 sm:text-sm"
              >
                <FaArrowLeft size={11} />
                متابعة التسوق
              </Link>
            </section>

            {/* Order Summary */}
            <aside className="overflow-hidden rounded-xl border border-[#E5DED1] bg-white shadow-sm sm:rounded-2xl sm:shadow-md">
              <div className="bg-[#10251C] px-4 py-4 sm:px-6 sm:py-7">
                <span className="text-[9px] font-semibold tracking-[3px] text-[#D7BC82] sm:text-[10px] sm:tracking-[4px]">
                  ORDER SUMMARY
                </span>

                <h2
                  style={{ color: "#FFFFFF" }}
                  className="mt-1 font-[Amiri] text-xl font-bold sm:mt-3 sm:text-2xl"
                >
                  ملخص طلبك
                </h2>

                <p className="mt-1 text-[10px] text-[#EDE5D8] sm:mt-2 sm:text-xs">
                  تفاصيل مشترياتك من اورمان
                </p>
              </div>

              <div className="p-4 sm:p-6">
                <div className="flex justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[#626B62]">عدد القطع</span>
                  <span className="font-bold text-[#10251C]">{cartCount}</span>
                </div>

                <div className="mt-4 flex justify-between gap-3 text-xs sm:mt-6 sm:text-sm">
                  <span className="text-[#626B62]">إجمالي المنتجات</span>
                  <span className="font-bold text-[#10251C]">
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                {/* Shipping */}
                <div className="mt-4 flex justify-between gap-3 text-xs sm:mt-6 sm:text-sm">
                  <span className="text-[#626B62]">الشحن الرسمي</span>

                  {shippingLoading ? (
                    <span className="text-[10px] font-semibold text-[#A98A49] sm:text-xs">
                      جارٍ التحميل...
                    </span>
                  ) : hasFreeShipping ? (
                    <span className="text-[10px] font-bold text-green-700 sm:text-xs">
                      مجاني
                    </span>
                  ) : shippingCost !== null ? (
                    <span className="text-[10px] font-bold text-[#10251C] sm:text-xs">
                      {formatPrice(shippingCost)}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-[#A98A49] sm:text-xs">
                      يُحدد لاحقًا
                    </span>
                  )}
                </div>

                {/* Free Shipping Message */}
                {!shippingLoading &&
                  !shippingError &&
                  freeShippingThreshold > 0 &&
                  !hasFreeShipping && (
                    <div className="mt-4 rounded-lg border border-[#E5DED1] bg-[#FBF9F5] px-3 py-3">
                      <p className="text-[10px] leading-6 text-[#526054] sm:text-xs">
                        أضف منتجات بقيمة{" "}
                        <strong className="text-[#10251C]">
                          {formatPrice(freeShippingThreshold - cartTotal)}
                        </strong>{" "}
                        إضافية لتحصل على شحن مجاني.
                      </p>
                    </div>
                  )}

                {hasFreeShipping && (
                  <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-3">
                    <p className="text-[10px] font-semibold leading-6 text-green-800 sm:text-xs">
                      تهانينا! حصلت على الشحن المجاني لجميع خيارات التوصيل.
                    </p>
                  </div>
                )}

                {shippingError && (
                  <p className="mt-3 text-[10px] leading-5 text-[#A17A70]">
                    تعذر تحميل سعر الشحن. سيتم تحديده في صفحة إتمام الطلب.
                  </p>
                )}

                <div className="my-5 border-t border-dashed border-[#DCCFBC] sm:my-7" />

                <div className="flex items-center justify-between gap-3">
                  <span className="font-[Amiri] text-lg font-bold text-[#10251C] sm:text-xl">
                    الإجمالي
                  </span>

                  <div className="text-left">
                    <span className="block text-xl font-bold text-[#A98A49] sm:text-2xl">
                      {totalWithShipping !== null
                        ? formatPrice(totalWithShipping)
                        : formatPrice(cartTotal)}
                    </span>

                    <span className="text-[9px] text-[#777D73] sm:text-[10px]">
                      {totalWithShipping !== null
                        ? "شامل رسوم الشحن"
                        : "قبل إضافة الشحن"}
                    </span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  style={primaryButtonStyle}
                  className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:mt-8 sm:min-h-14 sm:gap-3 sm:px-5 sm:py-4 sm:text-sm"
                >
                  الانتقال لإتمام الطلب
                  <FaArrowLeft className="text-[#D7BC82]" />
                </Link>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#626B62] sm:mt-6 sm:gap-2 sm:text-xs">
                  <FaLock className="text-[#A98A49]" />
                  بياناتك محفوظة أثناء التسوق
                </div>

                <div className="mt-4 border-t border-[#EDE5D8] pt-4 sm:mt-6 sm:pt-6">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] sm:h-11 sm:w-11">
                      <FaCheck className="text-xs text-[#A98A49] sm:text-sm" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#10251C] sm:text-sm">
                        الدفع عند الاستلام
                      </p>
                      <p className="mt-0.5 text-[9px] text-[#626B62] sm:mt-1 sm:text-[11px]">
                        ادفع عند استلام طلبك
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}

export default Cart;
