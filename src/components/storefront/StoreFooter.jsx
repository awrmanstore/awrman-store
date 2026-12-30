import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaEnvelope,
  FaMapMarkerAlt,
  FaArrowLeft,
  FaArrowUp,
} from "react-icons/fa";

import logo from "../../assets/awrman-logo.png";

const quickLinks = [
  { title: "الرئيسية", href: "/" },
  { title: "منتجاتنا", href: "/products" },
  { title: "أقسام المتجر", href: "/categories" },
  { title: "من نحن", href: "/about" },
  { title: "تواصل معنا", href: "/contact" },
];

const policyLinks = [
  { title: "سياسة الخصوصية", href: "/privacy" },
  { title: "الشروط والأحكام", href: "/terms" },
  { title: "سياسة الاستبدال والاسترجاع", href: "/returns" },
  { title: "تتبع الطلب", href: "/track-order" },
];

function StoreFooter() {
  return (
    <footer
      dir="rtl"
      className="relative overflow-hidden bg-[#0B1A13] text-[#F5F0E7]"
    >
      {/* لمسات زخرفية */}
      <div className="pointer-events-none absolute -right-40 top-0 h-80 w-80 rounded-full bg-[#C5A45E]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-[#1B382A]/40 blur-3xl" />

      {/* الخط العلوي */}
      <div className="h-[3px] w-full bg-gradient-to-l from-transparent via-[#C5A45E] to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 sm:pt-20 lg:px-12">
        {/* القسم الرئيسي */}
        <div className="grid gap-12 border-b border-[#C5A45E]/20 pb-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 lg:pb-16">
          {/* هوية المتجر */}
          <div className="lg:col-span-1">
            <Link
              to="/"
              aria-label="الصفحة الرئيسية - اورمان"
              className="mb-6 inline-flex items-center rounded-2xl border border-[#C5A45E]/20 bg-[#10251C]/70 px-5 py-3 transition-all duration-300 hover:border-[#C5A45E]/50 hover:bg-[#1B382A]/60"
            >
              <img
                src={logo}
                alt="شعار اورمان"
                className="h-[90px] w-[190px] object-contain sm:h-[100px] sm:w-[210px]"
              />
            </Link>

            <p className="max-w-sm text-[13px] leading-8 text-[#F5F0E7]/65">
              وجهتك لاكتشاف العسل الطبيعي ومنتجات النحل ومختارات من خيرات
              الطبيعة، نقدمها لك بعناية واهتمام.
            </p>

            {/* حسابات التواصل */}
            <div className="mt-7">
              <h4 className="mb-4 text-xs font-bold tracking-wide text-[#D7BC82]">
                تابعنا على منصات التواصل
              </h4>

              <div className="flex items-center gap-3">
                <a
                  href="#"
                  aria-label="إنستغرام"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A45E]/25 bg-[#10251C] text-[#D7BC82] transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A45E] hover:bg-[#C5A45E] hover:text-[#0B1A13]"
                >
                  <FaInstagram size={17} />
                </a>

                <a
                  href="#"
                  aria-label="فيسبوك"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A45E]/25 bg-[#10251C] text-[#D7BC82] transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A45E] hover:bg-[#C5A45E] hover:text-[#0B1A13]"
                >
                  <FaFacebookF size={16} />
                </a>

                <a
                  href="#"
                  aria-label="واتساب"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A45E]/25 bg-[#10251C] text-[#D7BC82] transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A45E] hover:bg-[#C5A45E] hover:text-[#0B1A13]"
                >
                  <FaWhatsapp size={18} />
                </a>
              </div>
            </div>
          </div>

          {/* روابط المتجر */}
          <div>
            <h3 className="mb-7 flex items-center gap-3 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              <span className="h-7 w-[3px] rounded-full bg-[#C5A45E]" />
              روابط المتجر
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="group flex w-fit items-center gap-3 text-[13px] text-[#F5F0E7]/65 transition-all duration-300 hover:translate-x-[-4px] hover:text-[#D7BC82]"
                  >
                    <FaArrowLeft className="text-[9px] text-[#C5A45E] opacity-0 transition-all duration-300 group-hover:opacity-100" />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* السياسات */}
          <div>
            <h3 className="mb-7 flex items-center gap-3 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              <span className="h-7 w-[3px] rounded-full bg-[#C5A45E]" />
              خدمة العملاء
            </h3>

            <ul className="space-y-4">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="group flex w-fit items-center gap-3 text-[13px] text-[#F5F0E7]/65 transition-all duration-300 hover:translate-x-[-4px] hover:text-[#D7BC82]"
                  >
                    <FaArrowLeft className="text-[9px] text-[#C5A45E] opacity-0 transition-all duration-300 group-hover:opacity-100" />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* تواصل معنا */}
          <div>
            <h3 className="mb-7 flex items-center gap-3 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              <span className="h-7 w-[3px] rounded-full bg-[#C5A45E]" />
              تواصل معنا
            </h3>

            <div className="space-y-5">
              {/* البريد */}
              <a
                href="mailto:info@awrman.com"
                className="group flex items-start gap-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C5A45E]/20 bg-[#10251C] text-[#D7BC82] transition-colors duration-300 group-hover:bg-[#C5A45E] group-hover:text-[#0B1A13]">
                  <FaEnvelope size={15} />
                </span>

                <span className="pt-1">
                  <span className="mb-1 block text-[11px] text-[#F5F0E7]/40">
                    البريد الإلكتروني
                  </span>
                  <span className="text-[13px] text-[#F5F0E7]/80 transition-colors group-hover:text-[#D7BC82]">
                    info@awrman.com
                  </span>
                </span>
              </a>

              {/* واتساب */}
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C5A45E]/20 bg-[#10251C] text-[#D7BC82]">
                  <FaWhatsapp size={17} />
                </span>

                <span className="pt-1">
                  <span className="mb-1 block text-[11px] text-[#F5F0E7]/40">
                    واتساب
                  </span>
                  <span className="text-[13px] text-[#F5F0E7]/80">
                    سيتم إضافة الرقم لاحقًا
                  </span>
                </span>
              </div>

              {/* الموقع */}
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C5A45E]/20 bg-[#10251C] text-[#D7BC82]">
                  <FaMapMarkerAlt size={16} />
                </span>

                <span className="pt-1">
                  <span className="mb-1 block text-[11px] text-[#F5F0E7]/40">
                    موقعنا
                  </span>
                  <span className="text-[13px] text-[#F5F0E7]/80">
                    متجر إلكتروني
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="flex flex-col items-center justify-between gap-5 py-7 text-center sm:flex-row sm:text-right">
          <p className="text-[11px] leading-6 text-[#F5F0E7]/45">
            © {new Date().getFullYear()} اورمان ستور. جميع الحقوق محفوظة.
          </p>

          <p
            dir="ltr"
            className="font-[Cormorant_Garamond] text-[13px] font-semibold tracking-[3px] text-[#D7BC82]"
          >
            NATURE IN EVERY DETAIL
          </p>

          <button
            type="button"
            aria-label="العودة إلى أعلى الصفحة"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A45E]/30 text-[#D7BC82] transition-all duration-300 hover:-translate-y-1 hover:bg-[#C5A45E] hover:text-[#0B1A13]"
          >
            <FaArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default StoreFooter;
