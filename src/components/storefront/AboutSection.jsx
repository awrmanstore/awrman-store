import {
  FaLeaf,
  FaAward,
  FaHeart,
  FaSeedling,
  FaArrowLeft,
} from "react-icons/fa";

const values = [
  {
    icon: FaLeaf,
    title: "مصادر طبيعية",
    description: "نهتم باختيار منتجات مستوحاة من خيرات الطبيعة.",
  },
  {
    icon: FaAward,
    title: "جودة الاختيار",
    description: "نحرص على تقديم منتجات نختارها بعناية واهتمام.",
  },
  {
    icon: FaHeart,
    title: "عناية بالتفاصيل",
    description: "نهتم بتجربة متكاملة من اختيار المنتج حتى وصوله إليك.",
  },
];

function AboutSection() {
  return (
    <section
      id="about"
      dir="rtl"
      className="overflow-hidden bg-[#10251C] px-5 py-24 text-[#F5F0E7] md:px-8"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        {/* Image */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -right-5 -top-5 h-full w-full border border-[#C5A45E]/40" />

          <div className="relative h-[420px] overflow-hidden md:h-[520px]">
            <img
              src="https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1100&q=85"
              alt="منتجات طبيعية من اورمان"
              loading="lazy"
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-[#10251C]/15" />

            <div className="absolute bottom-6 right-6 left-6 border border-[#D7BC82]/50 bg-[#10251C]/85 p-6 text-center backdrop-blur-sm">
              <FaSeedling className="mx-auto mb-3 text-2xl text-[#C5A45E]" />

              <p className="font-[Amiri] text-2xl font-bold">
                من الطبيعة بكل عناية
              </p>

              <p
                dir="ltr"
                className="mt-2 font-[Cormorant_Garamond] text-xs tracking-[4px] text-[#D7BC82]"
              >
                INSPIRED BY NATURE
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div>
          <span className="mb-5 block text-xs font-semibold tracking-[4px] text-[#D7BC82]">
            THE STORY OF AWRMAN
          </span>

          <h2 className="mb-7 font-[Amiri] text-4xl font-bold leading-[1.6] md:text-5xl">
            اورمان...
            <br />
            <span className="text-[#C5A45E]">حكاية تبدأ من الطبيعة</span>
          </h2>

          <p className="mb-6 text-base leading-9 text-[#F5F0E7]/75">
            في اورمان، نؤمن أن أجمل الخيارات هي تلك التي تستلهم جمالها من
            الطبيعة. لذلك نسعى إلى تقديم مجموعة مختارة من العسل الطبيعي ومنتجات
            النحل والمنتجات الطبيعية، بعناية واهتمام بكل تفصيل.
          </p>

          <p className="mb-10 text-base leading-9 text-[#F5F0E7]/75">
            هدفنا أن نقدم لك تجربة تسوق تجمع بين سهولة الاختيار، وجمال التفاصيل،
            والاهتمام بجودة المنتجات التي نقدمها.
          </p>

          {/* Values */}
          <div className="mb-10 space-y-6">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div key={value.title} className="flex items-start gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#C5A45E]/50 text-xl text-[#C5A45E]">
                    <Icon />
                  </div>

                  <div>
                    <h3 className="mb-2 font-[Amiri] text-xl font-bold text-[#D7BC82]">
                      {value.title}
                    </h3>

                    <p className="text-sm leading-7 text-[#F5F0E7]/65">
                      {value.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <a
            href="/about"
            className="inline-flex items-center gap-4 bg-[#C5A45E] px-8 py-4 font-semibold text-[#10251C] transition hover:bg-[#D7BC82]"
          >
            اكتشف قصتنا
            <FaArrowLeft />
          </a>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
