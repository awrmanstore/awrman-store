import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaSearch,
  FaShoppingBag,
  FaSlidersH,
  FaStar,
  FaCheck,
  FaExclamationCircle,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { useCart } from "../../context/useCart";
import { getProducts } from "../../services/productService";

const categories = ["الكل", "العسل الطبيعي", "منتجات النحل", "منتجات طبيعية"];

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [sort, setSort] = useState("default");
  const [addedProduct, setAddedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        if (isMounted) {
          setProducts(data);
        }
      } catch (error) {
        console.error("تعذر تحميل المنتجات:", error);

        if (isMounted) {
          setError("تعذر تحميل المنتجات حاليًا. يرجى المحاولة مرة أخرى.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const productName = String(product.name || "").toLowerCase();
      const productCategory = product.category || "";

      const matchesSearch = productName.includes(search.trim().toLowerCase());

      const matchesCategory =
        selectedCategory === "الكل" || productCategory === selectedCategory;

      return product.active !== false && matchesSearch && matchesCategory;
    });

    if (sort === "price-low") {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0),
      );
    } else if (sort === "price-high") {
      result = [...result].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0),
      );
    } else if (sort === "name") {
      result = [...result].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "ar"),
      );
    }

    return result;
  }, [products, search, selectedCategory, sort]);

  function handleAddToCart(product) {
    if (
      product.stock !== undefined &&
      product.stock !== null &&
      Number(product.stock) <= 0
    ) {
      return;
    }

    addToCart(product);
    setAddedProduct(product.id);

    window.setTimeout(() => {
      setAddedProduct((current) => (current === product.id ? null : current));
    }, 1500);
  }

  function getProductImage(product) {
    return (
      product.image ||
      product.images?.[0] ||
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=85"
    );
  }

  // رابط المنتج: SEO Slug أولًا، ثم ID كحل احتياطي
  function getProductPath(product) {
    const slug = String(product.seoSlug || "").trim();

    return `/products/${encodeURIComponent(slug || product.id)}`;
  }

  function hasStock(product) {
    return (
      product.stock === undefined ||
      product.stock === null ||
      Number(product.stock) > 0
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      {/* Page Hero */}
      <section className="bg-[#10251C] px-5 py-20 text-center text-[#F5F0E7]">
        <span className="mb-4 block text-xs tracking-[5px] text-[#D7BC82]">
          EXPLORE AWRMAN
        </span>

        <h1 className="font-[Amiri] text-5xl font-bold md:text-6xl">
          منتجات اورمان
        </h1>

        <div className="mx-auto mt-6 h-px w-20 bg-[#C5A45E]" />

        <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/65">
          اكتشف مجموعتنا المختارة من العسل الطبيعي ومنتجات النحل ومختارات
          الطبيعة.
        </p>
      </section>

      {/* Products Content */}
      <main className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        {/* Search and Filter */}
        <div className="mb-10 rounded-sm border border-[#E8D9D6] bg-white p-5 md:p-7">
          <div className="mb-6 flex items-center gap-3">
            <FaSlidersH className="text-[#A98A49]" />

            <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
              اكتشف منتجاتنا
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="relative">
              <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A98A49]" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث عن منتج..."
                className="w-full border border-[#E8D9D6] bg-[#F5F0E7]/50 py-4 pr-12 pl-4 text-sm outline-none transition focus:border-[#C5A45E]"
              />
            </div>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="w-full border border-[#E8D9D6] bg-[#F5F0E7]/50 px-4 py-4 text-sm outline-none focus:border-[#C5A45E]"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="price-low">السعر: من الأقل للأعلى</option>
              <option value="price-high">السعر: من الأعلى للأقل</option>
              <option value="name">الاسم</option>
            </select>
          </div>

          {/* Categories */}
          <div className="mt-7 flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-3 text-sm transition ${
                  selectedCategory === category
                    ? "bg-[#10251C] text-[#D7BC82]"
                    : "border border-[#E8D9D6] bg-white text-[#596459] hover:border-[#C5A45E]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-24 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#E8D9D6] border-t-[#A98A49]" />

            <p className="mt-5 text-sm text-[#777D73]">
              جارٍ تحميل منتجات اورمان...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="border border-red-200 bg-white px-5 py-16 text-center">
            <FaExclamationCircle className="mx-auto mb-5 text-3xl text-red-500" />

            <h3 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
              حدث خطأ
            </h3>

            <p className="mt-3 text-sm text-[#777D73]">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#10251C] px-6 py-3 text-sm text-[#D7BC82] transition hover:bg-[#1B382A]"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <>
            <div className="mb-7 flex items-center justify-between">
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                جميع المنتجات
              </h2>

              <span className="text-sm text-[#777D73]">
                {filteredProducts.length} منتجات
              </span>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group overflow-hidden border border-[#EDE5D8] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Link
                      to={getProductPath(product)}
                      className="relative block h-[290px] overflow-hidden bg-[#EDE5D8]"
                    >
                      <img
                        src={getProductImage(product)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />

                      {product.badge && (
                        <span className="absolute right-4 top-4 bg-[#10251C] px-3 py-2 text-xs text-[#D7BC82]">
                          {product.badge}
                        </span>
                      )}

                      {Number(product.oldPrice) > Number(product.price) && (
                        <span className="absolute left-4 top-4 bg-[#A98A49] px-3 py-2 text-xs font-bold text-white">
                          خصم
                        </span>
                      )}
                    </Link>

                    <div className="p-5">
                      <p className="mb-2 text-xs text-[#A98A49]">
                        {product.category}
                      </p>

                      <Link
                        to={getProductPath(product)}
                        className="mb-3 block font-[Amiri] text-2xl font-bold text-[#10251C] transition hover:text-[#A98A49]"
                      >
                        {product.name}
                      </Link>

                      <div className="mb-4 flex gap-1 text-xs text-[#C5A45E]">
                        {Array.from({
                          length: Math.max(
                            0,
                            Math.min(5, Number(product.rating) || 0),
                          ),
                        }).map((_, index) => (
                          <FaStar key={index} />
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E8D9D6] pt-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#10251C]">
                              {Number(product.price || 0)} ر.س
                            </span>

                            {Number(product.oldPrice) >
                              Number(product.price) && (
                              <span className="text-xs text-[#999] line-through">
                                {Number(product.oldPrice)} ر.س
                              </span>
                            )}
                          </div>

                          {!hasStock(product) && (
                            <span className="text-xs text-red-600">
                              نفدت الكمية
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              !hasStock(product) || addedProduct === product.id
                            }
                            aria-label={`إضافة ${product.name} إلى السلة`}
                            onClick={() => handleAddToCart(product)}
                            className="flex h-10 w-10 items-center justify-center bg-[#C5A45E] text-[#10251C] transition hover:bg-[#D7BC82] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {addedProduct === product.id ? (
                              <FaCheck />
                            ) : (
                              <FaShoppingBag />
                            )}
                          </button>

                          <Link
                            to={getProductPath(product)}
                            className="text-sm text-[#A98A49] transition hover:text-[#10251C]"
                          >
                            التفاصيل
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border border-[#E8D9D6] bg-white px-5 py-20 text-center">
                <FaSearch className="mx-auto mb-5 text-3xl text-[#C5A45E]" />

                <h3 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                  لم نعثر على منتجات
                </h3>

                <p className="mt-3 text-sm text-[#777D73]">
                  جرّب البحث بكلمات أخرى أو اختر قسمًا مختلفًا.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("الكل");
                  }}
                  className="mt-6 bg-[#10251C] px-6 py-3 text-sm text-[#D7BC82] transition hover:bg-[#1B382A]"
                >
                  عرض جميع المنتجات
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}

export default Products;
