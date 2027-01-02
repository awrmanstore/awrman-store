import { Link, useLocation } from "react-router-dom";
import {
  FaCheck,
  FaBoxOpen,
  FaShoppingBag,
  FaHome,
  FaClipboardList,
  FaClock,
  FaTruck,
  FaShieldAlt,
  FaArrowLeft,
  FaUser,
  FaMapMarkerAlt,
  FaCreditCard,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const STATUS_LABELS = {
  pending: "بانتظار التأكيد",
  processing: "قيد التجهيز",
  shipped: "تم شحن الطلب",
  completed: "تم إكمال الطلب",
  cancelled: "تم إلغاء الطلب",
};

function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("ar-SA")} ر.س`;

  if (!order) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
        <StoreHeader />

        <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-12">
          <div className="w-full rounded-3xl border border-[#E5DED1] bg-white px-5 py-12 text-center shadow-sm sm:px-10">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F0E7] text-3xl text-[#A98A49]">
              <FaBoxOpen />
            </div>

            <h1 className="font-[Amiri] text-2xl font-bold text-[#10251C] sm:text-3xl">
              لا توجد بيانات طلب
            </h1>

            <p className="mt-3 text-xs leading-7 text-[#777D73] sm:text-sm">
              لم يتم العثور على بيانات تأكيد لهذا الطلب. يمكنك العودة إلى
              المنتجات والبدء بالتسوق.
            </p>

            <Link
              to="/products"
              className="mx-auto mt-6 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#10251C] px-7 py-3 text-xs font-bold text-white transition hover:bg-[#1B382A] sm:text-sm"
            >
              اكتشف المنتجات
              <FaArrowLeft className="text-[#D7BC82]" />
            </Link>
          </div>
        </main>

        <StoreFooter />
      </div>
    );
  }

  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];

  const phoneCode = customer.phoneCountryCode || customer.phoneCode || "";
  const phone = customer.phone || "";

  const fullPhone =
    customer.fullPhone ||
    (phoneCode && phone ? `${phoneCode} ${phone}` : phone || "غير محدد");

  const shippingCost =
    order.shippingCost ?? order.shippingFee ?? order.deliveryFee;

  const hasShippingCost =
    shippingCost !== undefined &&
    shippingCost !== null &&
    Number.isFinite(Number(shippingCost));

  const shippingCompany = order.shippingCompany || {};
  const shippingOption = order.shippingOption || {};

  const isFreeShipping =
    order.freeShipping === true ||
    (hasShippingCost && Number(shippingCost) === 0);

  const deliveryAddress =
    customer.address || customer.shortAddress || "غير محدد";

  const deliveryNotes = customer.notes || customer.deliveryNotes || "";

  const orderNumber = order.orderNumber || order.id || "غير متوفر";

  const status = order.status || "pending";
  const statusLabel = STATUS_LABELS[status] || status;

  const subtotal =
    order.subtotal ??
    items.reduce(
      (total, item) =>
        total + Number(item.price || 0) * Number(item.quantity || 0),
      0,
    );

  const total = Number(order.total ?? subtotal);

  const isPendingShipping = order.totalPendingShipping === true;

  const cartCount =
    order.cartCount ??
    items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#10251C] px-4 pb-12 pt-12 text-center sm:pb-16 sm:pt-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-[#C5A45E]/15 sm:h-80 sm:w-80" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-[#C5A45E]/15 sm:h-96 sm:w-96" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-[#C5A45E]/40 bg-white/5 sm:h-28 sm:w-28">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#C5A45E] text-3xl text-[#10251C] sm:h-20 sm:w-20 sm:text-4xl">
              <FaCheck />
            </div>
          </div>

          <span className="text-[9px] font-semibold tracking-[5px] text-[#D7BC82] sm:text-[10px]">
            AWRMAN STORE
          </span>

          <div className="mx-auto my-4 h-px w-12 bg-[#C5A45E]" />

          <h1
            style={{ color: "#FFFFFF" }}
            className="font-[Amiri] text-3xl font-bold sm:text-4xl md:text-5xl"
          >
            شكرًا لاختيارك اورمان
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-xs leading-7 text-[#EDE5D8] sm:text-sm sm:leading-8">
            تم تسجيل طلبك بنجاح. يسعدنا اختيارك لمنتجات اورمان الطبيعية.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 lg:px-8">
        <section className="overflow-hidden rounded-2xl border border-[#E5DED1] bg-white shadow-sm sm:rounded-3xl">
          <div className="border-b border-[#EDE5D8] px-4 py-5 text-center sm:px-8 sm:py-7">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F0E7] text-xl text-[#A98A49] sm:h-14 sm:w-14 sm:text-2xl">
              <FaClipboardList />
            </div>

            <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C] sm:text-3xl">
              تفاصيل طلبك
            </h2>

            <p className="mt-2 text-[10px] text-[#777D73] sm:text-xs">
              تم حفظ بيانات الطلب في نظام اورمان
            </p>
          </div>

          <div className="p-4 sm:p-8">
            {/* Order Number */}
            <div className="rounded-xl border border-[#C5A45E]/30 bg-[#FBF9F5] px-4 py-5 text-center sm:px-6 sm:py-7">
              <span className="text-[10px] font-semibold tracking-wider text-[#A98A49] sm:text-xs">
                ORDER NUMBER
              </span>

              <p
                dir="ltr"
                className="mt-2 break-all font-[Amiri] text-2xl font-bold text-[#10251C] sm:text-3xl"
              >
                {orderNumber}
              </p>

              <p className="mt-2 text-[10px] text-[#777D73] sm:text-xs">
                احتفظ برقم الطلب لمتابعة طلبك
              </p>
            </div>

            {/* Status */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#E5DED1] p-4 sm:mt-6 sm:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-lg text-[#A98A49] sm:h-12 sm:w-12">
                <FaClock />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-[#10251C] sm:text-sm">
                  حالة الطلب
                </p>

                <p className="mt-1 text-[10px] text-[#777D73] sm:text-xs">
                  {statusLabel}
                </p>
              </div>

              <span className="mr-auto shrink-0 rounded-full bg-[#F5F0E7] px-3 py-1.5 text-[9px] font-semibold text-[#A98A49] sm:text-[10px]">
                مسجل
              </span>
            </div>

            {/* Customer Details */}
            <div className="mt-8">
              <h3 className="mb-4 flex items-center gap-2 font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                <FaUser className="text-sm text-[#A98A49]" />
                معلومات العميل
              </h3>

              <div className="grid gap-3 rounded-xl border border-[#E5DED1] bg-[#FBF9F5] p-4 sm:grid-cols-2 sm:p-5">
                <div>
                  <p className="text-[10px] text-[#99968D]">الاسم الكامل</p>

                  <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                    {customer.name || "غير محدد"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-[#99968D]">رقم الهاتف</p>

                  <p
                    dir="ltr"
                    className="mt-1 text-right text-xs font-bold text-[#10251C] sm:text-sm"
                  >
                    {fullPhone}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="mt-7">
              <h3 className="mb-4 flex items-center gap-2 font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                <FaMapMarkerAlt className="text-sm text-[#A98A49]" />
                عنوان التوصيل
              </h3>

              <div className="space-y-3 rounded-xl border border-[#E5DED1] bg-[#FBF9F5] p-4 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-[#99968D]">الدولة</p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {customer.countryName || customer.country || "غير محدد"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#99968D]">المدينة</p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {customer.city || "غير محدد"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#99968D]">الحي</p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {customer.neighborhood || "غير محدد"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#99968D]">
                      العنوان المختصر
                    </p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {deliveryAddress}
                    </p>
                  </div>
                </div>

                {deliveryNotes && (
                  <div className="border-t border-[#E5DED1] pt-3">
                    <p className="text-[10px] text-[#99968D]">
                      ملاحظات التوصيل
                    </p>

                    <p className="mt-1 text-xs leading-6 text-[#263329]">
                      {deliveryNotes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Shipping Details */}
            <div className="mt-7">
              <h3 className="mb-4 flex items-center gap-2 font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                <FaTruck className="text-sm text-[#A98A49]" />
                معلومات الشحن
              </h3>

              <div className="overflow-hidden rounded-xl border border-[#E5DED1] bg-[#FBF9F5]">
                <div className="flex items-center gap-4 p-4 sm:p-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5DED1] bg-white">
                    {shippingCompany.logo ? (
                      <img
                        src={shippingCompany.logo}
                        alt={shippingCompany.name || "شركة الشحن"}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <FaTruck className="text-xl text-[#A98A49]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] text-[#99968D]">شركة الشحن</p>

                    <p className="mt-1 text-sm font-bold text-[#10251C]">
                      {shippingCompany.name ||
                        order.shippingCompanyName ||
                        "غير محددة"}
                    </p>
                  </div>

                  {isFreeShipping && (
                    <span className="shrink-0 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[9px] font-bold text-green-700 sm:text-[10px]">
                      شحن مجاني
                    </span>
                  )}
                </div>

                <div className="grid gap-4 border-t border-[#E5DED1] p-4 sm:grid-cols-2 sm:p-5">
                  <div>
                    <p className="text-[10px] text-[#99968D]">خيار التوصيل</p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {shippingOption.name || "غير محدد"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#99968D]">
                      المدة المتوقعة للتوصيل
                    </p>

                    <p className="mt-1 text-xs font-bold text-[#10251C] sm:text-sm">
                      {shippingOption.estimatedDelivery ||
                        "سيتم تحديدها لاحقًا"}
                    </p>
                  </div>

                  {shippingOption.description && (
                    <div className="sm:col-span-2">
                      <p className="text-[10px] text-[#99968D]">
                        تفاصيل الخدمة
                      </p>

                      <p className="mt-1 text-xs leading-6 text-[#626B62]">
                        {shippingOption.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="mt-7">
              <h3 className="mb-4 flex items-center gap-2 font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                <FaShoppingBag className="text-sm text-[#A98A49]" />
                المنتجات المطلوبة
              </h3>

              <div className="space-y-3">
                {items.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-3 rounded-xl border border-[#E5DED1] bg-white p-3 sm:gap-4 sm:p-4"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F5F0E7] sm:h-20 sm:w-20">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || "منتج من اورمان"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xl text-[#A98A49]">
                          <FaBoxOpen />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold text-[#10251C] sm:text-sm">
                        {item.name || "منتج"}
                      </p>

                      <p className="mt-1 text-[10px] text-[#777D73]">
                        الكمية: {item.quantity}
                      </p>

                      <p className="mt-1 text-[10px] text-[#A98A49]">
                        {formatPrice(item.price)} للقطعة
                      </p>
                    </div>

                    <p className="shrink-0 text-xs font-bold text-[#10251C] sm:text-sm">
                      {formatPrice(
                        item.total ??
                          Number(item.price || 0) * Number(item.quantity || 0),
                      )}
                    </p>
                  </div>
                ))}

                {items.length === 0 && (
                  <p className="rounded-xl bg-[#FBF9F5] p-5 text-center text-xs text-[#777D73]">
                    لا توجد منتجات مسجلة في هذا الطلب.
                  </p>
                )}
              </div>
            </div>

            {/* Totals */}
            <div className="mt-7 rounded-xl border border-[#E5DED1] bg-[#FBF9F5] p-4 sm:p-5">
              <h3 className="mb-4 font-[Amiri] text-xl font-bold text-[#10251C]">
                ملخص المبلغ
              </h3>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-[#626B62]">عدد القطع</span>

                  <span className="font-bold text-[#10251C]">{cartCount}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#626B62]">المجموع الفرعي</span>

                  <span className="font-bold text-[#10251C]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#626B62]">رسوم التوصيل</span>

                  <span className="font-semibold text-[#A98A49]">
                    {isFreeShipping
                      ? "مجاني"
                      : hasShippingCost
                        ? formatPrice(shippingCost)
                        : "تحدد لاحقًا"}
                  </span>
                </div>

                <div className="border-t border-[#DCCFBC] pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-[Amiri] text-lg font-bold text-[#10251C]">
                      الإجمالي
                    </span>

                    <div className="text-left">
                      <span className="text-xl font-bold text-[#A98A49]">
                        {formatPrice(total)}
                      </span>

                      {isPendingShipping && (
                        <p className="mt-1 text-[9px] text-[#777D73]">
                          قبل إضافة رسوم التوصيل
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#E5DED1] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A98A49]">
                <FaCreditCard />
              </div>

              <div>
                <p className="text-xs font-bold text-[#10251C]">طريقة الدفع</p>

                <p className="mt-1 text-[10px] text-[#777D73]">
                  {order.paymentMethod || "الدفع عند الاستلام"}
                </p>
              </div>
            </div>

            {/* Progress */}
            <div className="mt-8 sm:mt-10">
              <h3 className="mb-6 font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
                مراحل تجهيز طلبك
              </h3>

              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A45E] bg-[#F5F0E7] text-[#A98A49] sm:h-14 sm:w-14">
                    <FaClipboardList size={17} />
                  </div>

                  <p className="mt-3 text-[10px] font-bold text-[#10251C] sm:text-xs">
                    استلام الطلب
                  </p>

                  <p className="mt-1 text-[9px] text-[#99968D]">تم التسجيل</p>
                </div>

                <div className="text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#D8CBB7] bg-[#FBF9F5] text-[#A98A49] sm:h-14 sm:w-14">
                    <FaBoxOpen size={17} />
                  </div>

                  <p className="mt-3 text-[10px] font-bold text-[#10251C] sm:text-xs">
                    تجهيز الطلب
                  </p>

                  <p className="mt-1 text-[9px] text-[#99968D]">
                    {status === "processing" ||
                    status === "shipped" ||
                    status === "completed"
                      ? "تم التجهيز"
                      : "بانتظار التجهيز"}
                  </p>
                </div>

                <div className="text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#D8CBB7] bg-[#FBF9F5] text-[#A98A49] sm:h-14 sm:w-14">
                    <FaTruck size={17} />
                  </div>

                  <p className="mt-3 text-[10px] font-bold text-[#10251C] sm:text-xs">
                    التوصيل
                  </p>

                  <p className="mt-1 text-[9px] text-[#99968D]">
                    {status === "shipped" || status === "completed"
                      ? "تم الشحن"
                      : "لاحقًا"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Important Note */}
        <section className="mt-5 flex items-start gap-3 rounded-2xl border border-[#C5A45E]/30 bg-white p-4 sm:mt-6 sm:gap-4 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-lg text-[#A98A49] sm:h-12 sm:w-12">
            <FaShieldAlt />
          </div>

          <div>
            <h3 className="text-xs font-bold text-[#10251C] sm:text-sm">
              تم تسجيل طلبك بنجاح
            </h3>

            <p className="mt-1 text-[10px] leading-6 text-[#777D73] sm:text-xs">
              تم حفظ بيانات طلبك في النظام. يمكنك الاحتفاظ برقم الطلب للرجوع
              إليه عند متابعة حالة الطلب.
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:justify-center">
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#10251C] px-7 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B382A] hover:shadow-md sm:min-h-14 sm:text-sm"
          >
            <FaShoppingBag className="text-[#D7BC82]" />
            مواصلة التسوق
          </Link>

          <Link
            to="/"
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#C5A45E]/50 bg-white px-7 py-3 text-xs font-bold text-[#10251C] transition hover:bg-[#FBF9F5] sm:min-h-14 sm:text-sm"
          >
            <FaHome className="text-[#A98A49]" />
            العودة للرئيسية
          </Link>
        </div>

        <p className="mt-7 flex items-center justify-center gap-2 text-center text-[10px] text-[#99968D] sm:text-xs">
          <FaArrowLeft className="text-[#A98A49]" />
          نرحب بك دائمًا في متجر اورمان
        </p>
      </main>

      <StoreFooter />
    </div>
  );
}

export default OrderConfirmation;
