import { Link } from "react-router-dom";
import { FaArrowLeft, FaLeaf, FaSeedling } from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const categories = [
  {
    id: "honey",
    number: "01",
    title: "العسل الطبيعي",
    english: "NATURAL HONEY",
    description:
      "اكتشف تشكيلة مختارة من أجود أنواع العسل الطبيعي، بنكهاته الأصيلة وجودته المميزة.",
    image:
      "https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=1000&q=85",
    count: "عسل طبيعي",
  },
  {
    id: "bee-products",
    number: "02",
    title: "منتجات النحل",
    english: "BEE PRODUCTS",
    description:
      "منتجات مستخلصة من عالم النحل، تجمع بين أصالة الطبيعة وتنوع الاستخدامات.",
    image:
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1000&q=85",
    count: "منتجات متنوعة",
  },
  {
    id: "natural",
    number: "03",
    title: "المنتجات الطبيعية",
    english: "NATURAL PRODUCTS",
    description:
      "مجموعة من المنتجات الطبيعية المختارة بعناية لتكون أقرب إلى بساطة الطبيعة.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=85",
    count: "منتجات طبيعية",
  },
];

function Categories() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#10251C] px-4 py-12 text-center sm:py-16 md:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-[#C5A45E]/15 sm:h-80 sm:w-80" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-[#C5A45E]/15 sm:h-96 sm:w-96" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="text-[9px] font-semibold tracking-[5px] text-[#D7BC82] sm:text-[10px]">
            EXPLORE OUR COLLECTION
          </span>

          <div className="mx-auto my-4 h-px w-12 bg-[#C5A45E] sm:my-5 sm:w-16" />

          <h1
            style={{ color: "#FFFFFF" }}
            className="font-[Amiri] text-3xl font-bold sm:text-4xl md:text-5xl"
          >
            أقسام اورمان
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-xs leading-7 text-[#EDE5D8] sm:mt-5 sm:text-sm sm:leading-8">
            عالم من المنتجات الطبيعية المختارة بعناية، تصفّح أقسامنا واكتشف ما
            يناسب ذوقك.
          </p>
        </div>
      </section>

      {/* Categories */}
      <main className="mx-auto max-w-7xl px-3 py-10 sm:px-5 sm:py-14 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-3 sm:mb-10">
          <div>
            <span className="text-[9px] font-bold tracking-[3px] text-[#A98A49] sm:text-[10px]">
              OUR COLLECTIONS
            </span>

            <h2 className="mt-1 font-[Amiri] text-2xl font-bold text-[#10251C] sm:mt-2 sm:text-3xl">
              تسوّق حسب القسم
            </h2>
          </div>

          <span className="pb-1 text-[10px] text-[#777D73] sm:text-xs">
            {categories.length} أقسام
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {categories.map((category) => (
            <article
              key={category.id}
              className="group overflow-hidden rounded-2xl border border-[#E5DED1] bg-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl sm:rounded-3xl"
            >
              {/* Image */}
              <Link
                to={`/products?category=${category.id}`}
                className="relative block aspect-[5/4] overflow-hidden bg-[#EDE5D8]"
              >
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A13]/80 via-[#0B1A13]/10 to-transparent" />

                <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#10251C]/50 text-[10px] font-semibold text-white backdrop-blur-sm">
                  {category.number}
                </span>

                <div className="absolute bottom-4 right-4 left-4">
                  <span className="text-[8px] font-semibold tracking-[3px] text-[#D7BC82] sm:text-[9px]">
                    {category.english}
                  </span>

                  <h3
                    style={{ color: "#FFFFFF" }}
                    className="mt-1 font-[Amiri] text-2xl font-bold sm:text-3xl"
                  >
                    {category.title}
                  </h3>
                </div>
              </Link>

              {/* Content */}
              <div className="p-4 sm:p-5">
                <p className="min-h-[52px] text-xs leading-7 text-[#777D73] sm:text-sm">
                  {category.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#EDE5D8] pt-4">
                  <span className="flex items-center gap-2 text-[10px] font-medium text-[#A98A49] sm:text-xs">
                    <FaLeaf />
                    {category.count}
                  </span>

                  <Link
                    to={`/products?category=${category.id}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#10251C]"
                    aria-label={`تصفح ${category.title}`}
                  >
                    <FaArrowLeft size={12} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Banner */}
        <section className="relative mt-10 overflow-hidden rounded-2xl bg-[#10251C] px-5 py-8 text-center sm:mt-16 sm:rounded-3xl sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -left-12 -top-20 h-48 w-48 rounded-full border border-[#C5A45E]/15" />

          <div className="relative z-10">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A45E]/40 text-[#D7BC82]">
              <FaSeedling size={17} />
            </div>

            <h2
              style={{ color: "#FFFFFF" }}
              className="font-[Amiri] text-2xl font-bold sm:text-3xl"
            >
              الطبيعة أقرب إليك
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-xs leading-7 text-[#EDE5D8] sm:text-sm">
              تصفّح منتجات اورمان واختر ما يناسبك من مجموعتنا الطبيعية.
            </p>

            <Link
              to="/products"
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-[#C5A45E] px-7 py-3 text-xs font-bold text-[#10251C] transition hover:bg-[#D7BC82] sm:text-sm"
            >
              جميع المنتجات
              <FaArrowLeft />
            </Link>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default Categories;
