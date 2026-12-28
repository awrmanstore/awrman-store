import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBox,
  FaSearch,
  FaTruck,
  FaCheck,
  
  FaMapMarkerAlt,
  FaClipboardCheck,
  FaShoppingBag,
  FaArrowLeft,
  FaShieldAlt,
  FaExclamationCircle,
  FaLeaf,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const STATUS_INFO = {
  pending: {
    label: "بانتظار التأكيد",
    description: "تم استلام طلبك بنجاح، وسيتم مراجعته قريبًا.",
    step: 1,
  },
  processing: {
    label: "قيد التجهيز",
    description: "طلبك الآن قيد التجهيز بعناية.",
    step: 2,
  },
  shipped: {
    label: "تم شحن الطلب",
    description: "طلبك في الطريق إليك.",
    step: 3,
  },
  completed: {
    label: "تم إكمال الطلب",
    description: "تم إكمال طلبك بنجاح. شكرًا لاختيارك اورمان.",
    step: 3,
  },
  cancelled: {
    label: "تم إلغاء الطلب",
    description: "تم إلغاء هذا الطلب. يرجى التواصل معنا للاستفسار.",
    step: 0,
  },
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString("ar-SA")} ر.س`;
}

function formatDate(value) {
  if (!value) return "غير متوفر";

  return new Date(value).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!orderNumber.trim() || !phone.trim()) {
      setError("يرجى إدخال رقم الطلب ورقم الهاتف.");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch("/api/track-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          phone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message || "تعذر العثور على الطلب.");
      }

      setOrder(result.order);
    } catch (err) {
      setError(
        err.message || "حدث خطأ أثناء الاستعلام. يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  }

  const status = order
    ? STATUS_INFO[order.status] || STATUS_INFO.pending
    : null;

  const steps = [
    {
      title: "استلام الطلب",
      description: "تم تسجيل طلبك",
      icon: FaClipboardCheck,
      step: 1,
    },
    {
      title: "تجهيز الطلب",
      description: "تحضير المنتجات",
      icon: FaBox,
      step: 2,
    },
    {
      title: "التوصيل",
      description: "وصول الطلب إليك",
      icon: FaTruck,
      step: 3,
    },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main className="px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {/* مقدمة الصفحة */}
          <section className="mb-9 text-center sm:mb-12">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10251C] text-2xl text-[#C5A45E] shadow-lg shadow-[#10251C]/10 sm:h-20 sm:w-20 sm:text-3xl">
              <FaTruck />
            </div>

            <span className="mb-2 block text-xs font-semibold tracking-[0.25em] text-[#A98A49] sm:text-sm">
              AWRMAN STORE
            </span>

            <h1 className="font-[Amiri] text-3xl font-bold text-[#10251C] sm:text-5xl">
              تتبع طلبك
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#777D73] sm:text-base">
              رحلتك مع اورمان تبدأ من هنا. أدخل بيانات طلبك لمعرفة آخر تحديث
              لحالته.
            </p>
          </section>

          {/* نموذج البحث */}
          <section className="rounded-2xl border border-[#E8DCC8] bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F0E7] text-lg text-[#A98A49]">
                <FaSearch />
              </div>

              <div>
                <h2 className="font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                  ابحث عن طلبك
                </h2>
                <p className="mt-1 text-xs text-[#8A8D83] sm:text-sm">
                  أدخل البيانات المستخدمة عند الشراء
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="orderNumber"
                  className="mb-2 block text-sm font-semibold text-[#263329]"
                >
                  رقم الطلب
                </label>

                <input
                  id="orderNumber"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => {
                    setOrderNumber(e.target.value.toUpperCase());
                    setError("");
                    setOrder(null);
                  }}
                  placeholder="ORD-XXXXXXXX"
                  dir="ltr"
                  autoComplete="off"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3.5 text-left text-sm tracking-wider outline-none transition placeholder:text-[#B5B1A8] focus:border-[#A98A49] focus:bg-white focus:ring-4 focus:ring-[#C5A45E]/10"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-[#263329]"
                >
                  رقم الهاتف
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError("");
                    setOrder(null);
                  }}
                  placeholder="+966 5XXXXXXXX"
                  dir="ltr"
                  autoComplete="tel"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3.5 text-left text-sm outline-none transition placeholder:text-[#B5B1A8] focus:border-[#A98A49] focus:bg-white focus:ring-4 focus:ring-[#C5A45E]/10"
                  required
                />

                <p className="mt-2 text-xs leading-6 text-[#96978F]">
                  أدخل رقم الهاتف مع مفتاح الدولة، مثل +966.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#10251C] px-5 py-4 text-sm font-bold text-white shadow-md shadow-[#10251C]/10 transition hover:bg-[#1B382A] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    جارٍ البحث عن طلبك...
                  </>
                ) : (
                  <>
                    <FaSearch />
                    الاستعلام عن الطلب
                  </>
                )}
              </button>
            </form>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <FaExclamationCircle className="mt-0.5 shrink-0" />
                <p className="leading-6">{error}</p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#96978F]">
              <FaShieldAlt className="text-[#A98A49]" />
              بيانات طلبك محمية ولا تظهر إلا عند تطابق بيانات التحقق.
            </div>
          </section>

          {/* نتيجة البحث */}
          {order && (
            <section className="mt-7 space-y-5">
              {/* بطاقة حالة الطلب */}
              <div className="overflow-hidden rounded-2xl border border-[#E8DCC8] bg-white shadow-sm sm:rounded-3xl">
                <div className="bg-[#10251C] px-5 py-6 text-white sm:px-8 sm:py-8">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#D7BC82] sm:text-sm">
                        رقم الطلب
                      </p>
                      <h2
                        dir="ltr"
                        className="mt-2 text-xl font-bold tracking-wider sm:text-2xl"
                      >
                        {order.orderNumber}
                      </h2>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C5A45E]/30 bg-white/5 text-xl text-[#D7BC82]">
                      <FaBox />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="mb-2 text-xs text-white/60">
                      حالة الطلب الحالية
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-[#C5A45E]/15 px-4 py-2 text-sm font-bold text-[#E6CC96]">
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-white/75">
                      {status.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-6 sm:px-8">
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <h3 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                      مراحل طلبك
                    </h3>

                    <span className="text-xs text-[#96978F]">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  {order.status === "cancelled" ? (
                    <div className="rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700">
                      تم إلغاء هذا الطلب.
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {steps.map((item) => {
                        const Icon = item.icon;
                        const isDone = status.step >= item.step;
                        const isCurrent =
                          status.step === item.step &&
                          order.status !== "completed";

                        return (
                          <div
                            key={item.step}
                            className="flex items-center gap-4"
                          >
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base transition ${
                                isDone
                                  ? "bg-[#10251C] text-[#D7BC82]"
                                  : "bg-[#F5F0E7] text-[#AAA99F]"
                              }`}
                            >
                              {isDone && !isCurrent ? <FaCheck /> : <Icon />}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-bold ${
                                  isDone ? "text-[#10251C]" : "text-[#A5A59D]"
                                }`}
                              >
                                {item.title}
                              </p>

                              <p className="mt-1 text-xs text-[#96978F]">
                                {isCurrent
                                  ? status.description
                                  : isDone
                                    ? item.description
                                    : "بانتظار الوصول لهذه المرحلة"}
                              </p>
                            </div>

                            {isDone && (
                              <FaCheck className="shrink-0 text-sm text-[#A98A49]" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* المنتجات */}
              <div className="rounded-2xl border border-[#E8DCC8] bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <FaShoppingBag className="text-lg text-[#A98A49]" />
                  <h3 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                    المنتجات المطلوبة
                  </h3>
                </div>

                <div className="space-y-4">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={`${item.id}-${index}`}
                      className="flex items-center gap-3 border-b border-[#F0EBE2] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5F0E7] sm:h-20 sm:w-20">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xl text-[#A98A49]">
                            <FaLeaf />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold leading-6 text-[#10251C]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-[#8A8D83]">
                          الكمية: {item.quantity}
                        </p>
                        <p className="mt-1 text-xs text-[#8A8D83]">
                          {formatPrice(item.price)} للقطعة
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-bold text-[#10251C]">
                        {formatPrice(
                          item.total ??
                            Number(item.price || 0) *
                              Number(item.quantity || 0),
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ملخص المبلغ */}
              <div className="rounded-2xl border border-[#E8DCC8] bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7">
                <h3 className="mb-5 font-[Amiri] text-xl font-bold text-[#10251C]">
                  ملخص المبلغ
                </h3>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between gap-3 text-[#777D73]">
                    <span>عدد القطع</span>
                    <span className="font-semibold text-[#263329]">
                      {order.cartCount ||
                        (order.items || []).reduce(
                          (sum, item) => sum + Number(item.quantity || 0),
                          0,
                        )}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-[#777D73]">
                    <span>المجموع الفرعي</span>
                    <span className="font-semibold text-[#263329]">
                      {formatPrice(order.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-[#777D73]">
                    <span>رسوم التوصيل</span>
                    <span className="font-semibold text-[#263329]">
                      {order.shippingCost == null
                        ? "تحدد لاحقًا"
                        : formatPrice(order.shippingCost)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-[#E5DED2] pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-[#10251C]">الإجمالي</span>

                      <span className="text-xl font-bold text-[#A98A49]">
                        {formatPrice(order.total)}
                      </span>
                    </div>

                    {order.totalPendingShipping && (
                      <p className="mt-2 text-xs text-[#96978F]">
                        الإجمالي قبل إضافة رسوم التوصيل.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F5F0E7] p-4">
                  <div>
                    <p className="text-xs text-[#8A8D83]">طريقة الدفع</p>
                    <p className="mt-1 text-sm font-bold text-[#10251C]">
                      {order.paymentMethod || "غير محددة"}
                    </p>
                  </div>

                  <FaShieldAlt className="text-xl text-[#A98A49]" />
                </div>
              </div>

              <div className="rounded-2xl border border-[#C5A45E]/30 bg-[#F5F0E7] p-5 text-center">
                <FaCheck className="mx-auto mb-3 text-2xl text-[#A98A49]" />

                <h3 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                  بيانات طلبك محدثة
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#777D73]">
                  يمكنك العودة إلى هذه الصفحة في أي وقت للاستعلام عن آخر حالة
                  لطلبك.
                </p>
              </div>
            </section>
          )}

          {/* روابط أسفل الصفحة */}
          <div className="mt-8 flex flex-col items-center justify-center gap-4 text-sm sm:flex-row">
            <Link
              to="/products"
              className="flex items-center gap-2 font-bold text-[#A98A49] transition hover:text-[#10251C]"
            >
              تصفح منتجات اورمان
              <FaArrowLeft className="text-xs" />
            </Link>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#96978F]">
            <FaMapMarkerAlt className="text-[#A98A49]" />
            اورمان — جودة تختارها بثقة
          </div>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}

export default TrackOrder;
