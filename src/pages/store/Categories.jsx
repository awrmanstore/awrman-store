import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { FaArrowLeft, FaLeaf, FaSeedling } from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { getCategories } from "../../services/categoryService";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      try {
        const result = await getCategories();

        if (!cancelled) {
          setCategories(result.filter((category) => category.active !== false));
        }
      } catch (err) {
        console.error("Store categories error:", err);

        if (!cancelled) {
          setError("تعذر تحميل الأقسام حاليًا. يرجى المحاولة مرة أخرى.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(fetchCategories, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  function getCategoryLink(category) {
    const identifier = category.slug || category.id;
    return `/products?category=${encodeURIComponent(identifier)}`;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <Helmet>
        <title>تصنيفات المنتجات الطبيعية | اورمان ستور</title>
        <meta
          name="description"
          content="اكتشف تصنيفات اورمان ستور من العسل الطبيعي ومنتجات النحل والمنتجات الطبيعية المختارة بعناية."
        />
        <meta
          name="keywords"
          content="تصنيفات اورمان، العسل الطبيعي، منتجات النحل، المنتجات الطبيعية"
        />
      </Helmet>

      <StoreHeader />

      <main className="mx-auto max-w-7xl px-3 pb-12 pt-6 sm:px-8 sm:pb-24 sm:pt-12 lg:px-12">
        {/* Heading */}
        <header className="mb-7 sm:mb-12">
          <div className="mb-2 flex items-center gap-3 sm:mb-3">
            <span className="h-px w-8 bg-[#C5A45E]" />
            <span className="text-[9px] font-semibold tracking-[2px] text-[#A98A49] sm:text-[10px] sm:tracking-[3px]">
              THE AWRMAN COLLECTION
            </span>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div>
              <h1 className="font-[Amiri] text-3xl font-bold leading-tight text-[#10251C] sm:text-5xl">
                مجموعات اورمان
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-7 text-[#777D73] sm:mt-3 sm:text-base sm:leading-8">
                اكتشف عالماً من الاختيارات الطبيعية، واختر مجموعتك المفضلة.
              </p>
            </div>

            <div className="hidden shrink-0 items-center gap-3 border-r border-[#D8CDBB] pr-5 sm:flex">
              <FaLeaf className="text-xl text-[#A98A49]" />

              <div>
                <span className="block font-[Cormorant_Garamond] text-3xl text-[#10251C]">
                  {String(categories.length).padStart(2, "0")}
                </span>

                <span className="text-[10px] text-[#777D73]">
                  مجموعة مختارة
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 h-px bg-gradient-to-l from-[#C5A45E]/70 via-[#DCD3C4] to-transparent sm:mt-7" />
        </header>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-2 lg:gap-10">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-[#E5DED1] bg-white sm:rounded-[24px]"
              >
                <div className="aspect-[3/4] animate-pulse bg-[#E8E0D3] sm:aspect-[16/10]" />

                <div className="space-y-3 p-3 sm:p-6">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-[#E8E0D3]" />
                  <div className="h-3 w-full animate-pulse rounded bg-[#E8E0D3]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white px-5 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DED1] bg-white px-5 py-16 text-center">
            <FaSeedling className="mx-auto mb-5 text-4xl text-[#C5A45E]" />

            <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
              لا توجد أقسام متاحة حاليًا
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#777D73]">
              ستظهر الأقسام هنا بعد إضافتها وتفعيلها.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between sm:mb-6">
              <span className="text-[11px] font-medium text-[#777D73] sm:text-xs">
                اكتشف مجموعاتنا
              </span>

              <span className="text-[11px] text-[#A98A49] sm:text-xs">
                {categories.length} أقسام
              </span>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-2 lg:gap-10">
              {categories.map((category, index) => {
                const title = category.name || category.title || "قسم جديد";
                const image = category.image || "";
                const description =
                  category.description ||
                  "اكتشف منتجات هذا القسم من مجموعة اورمان.";
                const english = category.english || "AWRMAN COLLECTION";

                return (
                  <article
                    key={category.id}
                    className="group min-w-0 overflow-hidden rounded-2xl border border-[#E4DCCF] bg-[#FBF8F2] shadow-[0_5px_20px_rgba(16,37,28,0.05)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(16,37,28,0.12)] sm:rounded-[28px]"
                  >
                    {/* Category Image */}
                    <Link
                      to={getCategoryLink(category)}
                      aria-label={`تصفح ${title}`}
                      className="relative block aspect-[3/4] overflow-hidden bg-[#E8E0D3] sm:aspect-[16/10]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <FaSeedling className="text-5xl text-[#A98A49]/40 sm:text-7xl" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-[#09170F]/90 via-[#09170F]/15 to-[#09170F]/5" />

                      {/* Number */}
                      <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-[#10251C]/40 font-[Cormorant_Garamond] text-base text-white backdrop-blur-sm sm:right-7 sm:top-7 sm:h-14 sm:w-14 sm:text-2xl">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      {/* Image Text */}
                      <div className="absolute bottom-3 right-3 left-3 sm:bottom-8 sm:right-8 sm:left-8">
                        <span className="block truncate text-[7px] font-semibold tracking-[1px] text-[#E3C98F] sm:text-xs sm:tracking-[3px]">
                          {english}
                        </span>

                        <h2 className="mt-1 font-[Amiri] text-xl font-bold leading-tight text-white sm:mt-3 sm:text-5xl lg:text-6xl">
                          {title}
                        </h2>

                        <div className="mt-2 h-px w-8 bg-[#D7BC82] transition-all duration-500 group-hover:w-16 sm:mt-4 sm:w-14 sm:group-hover:w-24" />
                      </div>
                    </Link>

                    {/* Category Details */}
                    <div className="px-3 py-3 sm:px-8 sm:py-8">
                      <p className="min-h-0 text-[10px] leading-6 text-[#72776D] sm:min-h-[56px] sm:text-[15px] sm:leading-8">
                        {description}
                      </p>

                      <div className="mt-3 border-t border-[#E6DED1] pt-3 sm:mt-6 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
                        <span className="mb-3 flex items-center gap-2 text-[9px] text-[#A98A49] sm:mb-0 sm:gap-3 sm:text-sm">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C5A45E]/40 sm:h-9 sm:w-9">
                            <FaLeaf />
                          </span>

                          <span className="line-clamp-1">
                            {category.count || "من مجموعة اورمان"}
                          </span>
                        </span>

                        {/* Gold Button */}
                        <Link
                          to={getCategoryLink(category)}
                          className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-full bg-[#C5A45E] px-2 text-[10px] font-bold text-[#10251C] shadow-[0_3px_10px_rgba(197,164,94,0.25)] transition-all duration-300 hover:bg-[#10251C] hover:text-[#F5F0E7] hover:shadow-lg sm:min-h-12 sm:w-auto sm:min-w-[180px] sm:gap-4 sm:px-6 sm:text-sm"
                        >
                          اكتشف القسم
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82] transition-colors duration-300 group-hover:bg-[#C5A45E] group-hover:text-[#10251C] sm:h-7 sm:w-7">
                            <FaArrowLeft size={10} />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Closing Banner */}
        <section className="relative mt-10 overflow-hidden rounded-2xl border border-[#C5A45E]/20 bg-[#10251C] px-4 py-8 text-center sm:mt-20 sm:rounded-[30px] sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#C5A45E]/15" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full border border-[#C5A45E]/15" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A45E]/50 text-[#D7BC82] sm:mb-5 sm:h-12 sm:w-12">
              <FaSeedling size={19} />
            </div>

            <span className="text-[9px] font-semibold tracking-[3px] text-[#D7BC82] sm:text-[10px] sm:tracking-[4px]">
              DISCOVER AWRMAN
            </span>

            <h2 className="mt-3 font-[Amiri] text-2xl font-bold text-[#F5F0E7] sm:mt-4 sm:text-4xl">
              الطبيعة في أجمل اختياراتها
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-xs leading-7 text-[#EDE5D8]/75 sm:mt-4 sm:text-sm sm:leading-8">
              تصفح جميع منتجات اورمان واكتشف اختياراتنا المستوحاة من الطبيعة.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-[#C5A45E] px-7 text-xs font-bold text-[#10251C] transition hover:bg-[#D7BC82] sm:mt-7 sm:min-h-12 sm:gap-4 sm:px-8 sm:text-sm"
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
