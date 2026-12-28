import { FaArrowLeft } from "react-icons/fa";

const categories = [
  {
    id: 1,
    title: "العسل الطبيعي",
    subtitle: "PURE NATURAL HONEY",
    description: "تشكيلة من أجود أنواع العسل الطبيعي.",
    image:
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=85",
    link: "/products?category=honey",
  },
  {
    id: 2,
    title: "منتجات النحل",
    subtitle: "BEE PRODUCTS",
    description: "اكتشف منتجات مستوحاة من عالم النحل.",
    image:
      "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=900&q=85",
    link: "/products?category=bee-products",
  },
  {
    id: 3,
    title: "منتجات طبيعية",
    subtitle: "NATURAL COLLECTION",
    description: "اختيارات طبيعية بعناية واهتمام.",
    image:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85",
    link: "/products?category=natural",
  },
];

function CategorySection() {
  return (
    <section
      id="categories"
      dir="rtl"
      className="bg-[#F5F0E7] px-5 py-24 md:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="mb-4 block text-xs font-semibold tracking-[4px] text-[#A98A49]">
            EXPLORE OUR COLLECTION
          </span>

          <h2 className="font-[Amiri] text-4xl font-bold text-[#10251C] md:text-5xl">
            اكتشف عالم اورمان
          </h2>

          <div className="mx-auto mt-6 h-px w-20 bg-[#C5A45E]" />

          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-[#777D73] md:text-base">
            اختر من مجموعتنا المتنوعة من المنتجات الطبيعية، واكتشف ما أعددناه لك
            من خيرات الطبيعة.
          </p>
        </div>

        {/* Category Cards */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <a
              key={category.id}
              href={category.link}
              className="group relative block overflow-hidden bg-[#10251C]"
            >
              {/* Image */}
              <div className="relative h-[380px] overflow-hidden md:h-[430px]">
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#10251C] via-[#10251C]/20 to-transparent" />

                {/* Image Content */}
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <span className="mb-3 block text-[10px] tracking-[3px] text-[#D7BC82]">
                    {category.subtitle}
                  </span>

                  <h3 className="mb-3 font-[Amiri] text-3xl font-bold">
                    {category.title}
                  </h3>

                  <p className="mb-6 text-sm text-white/75">
                    {category.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-[#C5A45E]/40 pt-5">
                    <span className="text-sm font-medium text-[#D7BC82]">
                      استكشف القسم
                    </span>

                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A45E]/60 text-[#D7BC82] transition duration-300 group-hover:bg-[#C5A45E] group-hover:text-[#10251C]">
                      <FaArrowLeft />
                    </span>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
