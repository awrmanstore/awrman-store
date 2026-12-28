import { Link } from "react-router-dom";
import { FaLeaf, FaHeart, FaShieldAlt, FaArrowLeft } from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const values = [
  {
    icon: <FaLeaf />,
    title: "الطبيعة أولًا",
    description:
      "نؤمن بقيمة المنتجات الطبيعية ونسعى لاختيار منتجات تعكس جمال الطبيعة.",
  },
  {
    icon: <FaHeart />,
    title: "عناية بالتفاصيل",
    description:
      "نهتم بتفاصيل تجربة التسوق، من اختيار المنتج حتى وصوله إلى العميل.",
  },
  {
    icon: <FaShieldAlt />,
    title: "الجودة والثقة",
    description: "نسعى لبناء علاقة قائمة على الوضوح والاهتمام وجودة المنتجات.",
  },
];

function About() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#10251C] px-5 py-24 text-center text-white md:py-32">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#C5A45E]/20" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#C5A45E]/20" />

          <div className="relative mx-auto max-w-3xl">
            <span className="text-xs font-semibold tracking-[0.35em] text-[#D7BC82]">
              OUR STORY
            </span>

            <h1 className="mt-5 font-[Amiri] text-5xl font-bold md:text-7xl">
              حكاية اورمان
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-sm leading-9 text-[#EDE5D8]/80 md:text-base">
              اورمان مساحة تجمع المنتجات الطبيعية والاختيارات المميزة، لنقدم
              تجربة تسوق تهتم بالجودة والبساطة والتفاصيل.
            </p>
          </div>
        </section>

        {/* Story */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
          <div className="relative">
            <div className="absolute -bottom-4 -left-4 h-full w-full border border-[#C5A45E]/50" />

            <img
              src="https://images.unsplash.com/photo-1471943311424-646960669fbc?w=1000"
              alt="منتجات طبيعية"
              className="relative h-[350px] w-full object-cover md:h-[470px]"
            />
          </div>

          <div>
            <span className="text-xs font-semibold tracking-[0.3em] text-[#A98A49]">
              ABOUT AWRMAN
            </span>

            <h2 className="mt-4 font-[Amiri] text-4xl font-bold leading-relaxed text-[#10251C] md:text-5xl">
              نقترب من الطبيعة
              <br />
              لنقدم لك الأفضل
            </h2>

            <p className="mt-6 text-sm leading-9 text-[#777D73]">
              بدأت فكرة اورمان من تقديرنا للمنتجات الطبيعية وما تحمله من بساطة
              وقيمة. نعمل على تقديم مجموعة من المنتجات المختارة بعناية، مع
              الاهتمام بتجربة تسوق واضحة ومريحة.
            </p>

            <p className="mt-4 text-sm leading-9 text-[#777D73]">
              هدفنا أن تكون اورمان وجهتك لاكتشاف منتجات تستحق أن تكون جزءًا من
              تفاصيل يومك.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-3 bg-[#10251C] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#1B382A]"
            >
              اكتشف منتجاتنا
              <FaArrowLeft />
            </Link>
          </div>
        </section>

        {/* Values */}
        <section className="bg-white px-5 py-20">
          <div className="mx-auto max-w-7xl lg:px-8">
            <div className="mb-14 text-center">
              <span className="text-xs font-semibold tracking-[0.3em] text-[#A98A49]">
                OUR VALUES
              </span>

              <h2 className="mt-3 font-[Amiri] text-4xl font-bold text-[#10251C]">
                ما نؤمن به
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {values.map((value, index) => (
                <div
                  key={value.title}
                  className="border border-[#C5A45E]/20 bg-[#FBF9F5] px-7 py-10 text-center transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#10251C] text-2xl text-[#D7BC82]">
                    {value.icon}
                  </span>

                  <span className="mb-3 block text-xs tracking-widest text-[#A98A49]">
                    0{index + 1}
                  </span>

                  <h3 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                    {value.title}
                  </h3>

                  <p className="mt-4 text-sm leading-8 text-[#777D73]">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <h2 className="font-[Amiri] text-3xl font-bold md:text-4xl">
            اكتشف عالم اورمان
          </h2>

          <p className="mt-4 text-sm text-[#EDE5D8]/70">
            اختيارات طبيعية وتجربة تسوق نهتم بكل تفاصيلها.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex border border-[#C5A45E] px-8 py-4 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#10251C]"
          >
            تسوق الآن
          </Link>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default About;
