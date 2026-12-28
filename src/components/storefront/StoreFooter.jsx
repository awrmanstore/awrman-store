import {
  FaSeedling,
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaEnvelope,
  FaMapMarkerAlt,
  FaArrowLeft,
} from "react-icons/fa";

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
      className="bg-[#0B1A13] px-5 pt-20 text-[#F5F0E7] md:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Main Footer */}
        <div className="grid gap-14 border-b border-[#C5A45E]/20 pb-16 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <a href="/" className="mb-7 inline-flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C5A45E] text-2xl text-[#C5A45E]">
                <FaSeedling />
              </div>

              <div>
                <h2 className="font-[Amiri] text-3xl font-bold">اورمان</h2>

                <p
                  dir="ltr"
                  className="text-center font-[Cormorant_Garamond] text-[10px] tracking-[4px] text-[#C5A45E]"
                >
                  AWRMAN STORE
                </p>
              </div>
            </a>

            <p className="max-w-xs text-sm leading-8 text-[#F5F0E7]/65">
              وجهتك لاكتشاف العسل الطبيعي ومنتجات النحل ومختارات من خيرات
              الطبيعة، نقدمها لك بعناية واهتمام.
            </p>

            <div className="mt-7 flex items-center gap-3">
              <a
                href="#"
                aria-label="إنستغرام"
                className="flex h-10 w-10 items-center justify-center border border-[#C5A45E]/30 text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#0B1A13]"
              >
                <FaInstagram />
              </a>

              <a
                href="#"
                aria-label="فيسبوك"
                className="flex h-10 w-10 items-center justify-center border border-[#C5A45E]/30 text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#0B1A13]"
              >
                <FaFacebookF />
              </a>

              <a
                href="#"
                aria-label="واتساب"
                className="flex h-10 w-10 items-center justify-center border border-[#C5A45E]/30 text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#0B1A13]"
              >
                <FaWhatsapp />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-7 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              روابط سريعة
            </h3>

            <ul className="space-y-5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-3 text-sm text-[#F5F0E7]/65 transition hover:text-[#D7BC82]"
                  >
                    <FaArrowLeft className="text-[10px] opacity-0 transition group-hover:opacity-100" />
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="mb-7 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              معلومات مهمة
            </h3>

            <ul className="space-y-5">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-3 text-sm text-[#F5F0E7]/65 transition hover:text-[#D7BC82]"
                  >
                    <FaArrowLeft className="text-[10px] opacity-0 transition group-hover:opacity-100" />
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-7 font-[Amiri] text-2xl font-bold text-[#D7BC82]">
              تواصل معنا
            </h3>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <FaEnvelope className="mt-1 text-lg text-[#C5A45E]" />
                <div>
                  <p className="mb-1 text-xs text-[#F5F0E7]/45">
                    البريد الإلكتروني
                  </p>
                  <a
                    href="mailto:info@awrman.com"
                    className="text-sm text-[#F5F0E7]/80 transition hover:text-[#D7BC82]"
                  >
                    info@awrman.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FaWhatsapp className="mt-1 text-lg text-[#C5A45E]" />
                <div>
                  <p className="mb-1 text-xs text-[#F5F0E7]/45">واتساب</p>
                  <span className="text-sm text-[#F5F0E7]/80">
                    سيتم إضافة الرقم لاحقًا
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FaMapMarkerAlt className="mt-1 text-lg text-[#C5A45E]" />
                <div>
                  <p className="mb-1 text-xs text-[#F5F0E7]/45">موقعنا</p>
                  <span className="text-sm text-[#F5F0E7]/80">
                    متجر إلكتروني
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 py-7 text-center md:flex-row md:text-right">
          <p className="text-xs text-[#F5F0E7]/50">
            © {new Date().getFullYear()} اورمان ستور. جميع الحقوق محفوظة.
          </p>

          <p
            dir="ltr"
            className="font-[Cormorant_Garamond] text-xs tracking-[3px] text-[#C5A45E]"
          >
            NATURE IN EVERY DETAIL
          </p>
        </div>
      </div>
    </footer>
  );
}

export default StoreFooter;
