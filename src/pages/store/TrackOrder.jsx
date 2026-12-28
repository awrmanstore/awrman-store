import { useState } from "react";
import { Link } from "react-router-dom";
import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { FaBox, FaSearch, FaTruck } from "react-icons/fa";

function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();

    if (!orderNumber.trim() || !phone.trim()) return;

    setSubmitted(true);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main className="px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#10251C] text-3xl text-[#C5A45E]">
              <FaTruck />
            </div>

            <span className="mb-3 block text-sm font-semibold tracking-widest text-[#A98A49]">
              AWRMAN STORE
            </span>

            <h1 className="mb-4 font-[Amiri] text-4xl font-bold text-[#10251C] sm:text-5xl">
              تتبع طلبك
            </h1>

            <p className="mx-auto max-w-xl leading-8 text-[#777D73]">
              أدخل رقم طلبك ورقم الهاتف المسجل عند الشراء للاستعلام عن حالة طلبك
              ومتابعة رحلته إليك.
            </p>
          </div>

          <div className="rounded-2xl border border-[#C5A45E]/20 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-8 flex items-center gap-3 border-b border-[#EDE5D8] pb-5">
              <FaBox className="text-xl text-[#A98A49]" />
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                معلومات الطلب
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  رقم الطلب
                </label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => {
                    setOrderNumber(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="مثال: AWR-1001"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FBF9F5] px-4 py-4 outline-none transition focus:border-[#A98A49]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="أدخل رقم الهاتف المستخدم في الطلب"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FBF9F5] px-4 py-4 text-left outline-none transition focus:border-[#A98A49]"
                  dir="ltr"
                  required
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#10251C] px-6 py-4 font-semibold text-white transition hover:bg-[#1B382A]"
              >
                <FaSearch />
                الاستعلام عن الطلب
              </button>
            </form>

            {submitted && (
              <div className="mt-6 rounded-xl border border-[#C5A45E]/30 bg-[#F5F0E7] p-5 text-center">
                <p className="font-semibold text-[#10251C]">
                  خدمة تتبع الطلبات قيد التجهيز
                </p>
                <p className="mt-2 text-sm leading-7 text-[#777D73]">
                  سيتم تفعيل الاستعلام عن حالة الطلب بعد ربط المتجر بنظام إدارة
                  الطلبات.
                </p>
              </div>
            )}
          </div>

          <p className="mt-8 text-center text-sm text-[#777D73]">
            ليس لديك رقم طلب؟
            <Link
              to="/products"
              className="mr-2 font-bold text-[#A98A49] hover:text-[#10251C]"
            >
              تصفح منتجات اورمان
            </Link>
          </p>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}

export default TrackOrder;
