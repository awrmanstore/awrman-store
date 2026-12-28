import { FaArrowLeft, FaLeaf } from "react-icons/fa";

function HeroSection() {
  return (
    <section
      dir="rtl"
      className="relative isolate overflow-hidden bg-[#10251C]"
    >
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full border border-[#C5A45E]/10" />
      <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full border border-[#C5A45E]/10" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-[#C5A45E]/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:py-28 lg:grid-cols-2 lg:px-8">
        {/* Text Content */}
        <div className="max-w-xl">
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#C5A45E]/40 px-5 py-2.5 text-sm text-[#D7BC82]">
            <FaLeaf />
            <span>من خيرات الطبيعة إليك</span>
          </div>

          <h1 className="mb-7 font-[Amiri] text-5xl font-bold leading-[1.5] text-[#F5F0E7] md:text-6xl lg:text-7xl">
            مذاق الطبيعة
            <br />
            <span className="text-[#C5A45E]">يبدأ من اورمان</span>
          </h1>

          <p className="mb-10 max-w-lg text-base leading-9 text-[#F5F0E7]/70 md:text-lg">
            اكتشف مختاراتنا من العسل الطبيعي ومنتجات النحل، تجربة تجمع بين أصالة
            الطبيعة وجودة الاختيار، لتصل إليك بكل عناية.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#featured-products"
              className="inline-flex items-center gap-4 bg-[#C5A45E] px-8 py-4 font-bold text-[#10251C] transition hover:bg-[#D7BC82]"
            >
              اكتشف منتجاتنا
              <FaArrowLeft />
            </a>

            <a
              href="#about"
              className="border-b border-[#C5A45E]/50 pb-2 text-sm text-[#F5F0E7] transition hover:text-[#C5A45E]"
            >
              تعرف على اورمان
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-5 rounded-[45%] border border-[#C5A45E]/20" />

          <div className="relative aspect-[4/5] overflow-hidden rounded-[45%_45%_8px_8px] border border-[#C5A45E]/30">
            <img
              src="https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1000&q=85"
              alt="عسل طبيعي ذهبي"
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#10251C]/60 via-transparent to-transparent" />

            <div className="absolute bottom-8 right-0 left-0 text-center">
              <p className="font-[Amiri] text-3xl font-bold text-white">
                خيرات الطبيعة
              </p>
              <p
                dir="ltr"
                className="mt-2 font-[Cormorant_Garamond] text-xs tracking-[5px] text-[#D7BC82]"
              >
                PURE NATURAL PRODUCTS
              </p>
            </div>
          </div>

          {/* Gold Decoration */}
          <div className="absolute -bottom-6 -left-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#C5A45E]/50 bg-[#10251C] text-3xl text-[#C5A45E] shadow-xl">
            <FaLeaf />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
