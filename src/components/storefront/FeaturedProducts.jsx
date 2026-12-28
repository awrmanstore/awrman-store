import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingBag, FaArrowLeft, FaStar } from "react-icons/fa";

import { useCart } from "../../context/useCart";
import { getProducts } from "../../services/productService";

function FeaturedProducts() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        if (isMounted) {
          const activeProducts = data.filter(
            (product) => product.active === true,
          );

          setProducts(activeProducts.slice(0, 4));
        }
      } catch (error) {
        console.error("تعذر تحميل المنتجات المميزة:", error);

        if (isMounted) {
          setError("تعذر تحميل المنتجات حاليًا.");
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

  function getProductImage(product) {
    return (
      product.image ||
      product.images?.[0] ||
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=85"
    );
  }

  return (
    <section
      id="featured-products"
      dir="rtl"
      className="bg-white px-5 py-24 md:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="mb-4 block text-xs font-semibold tracking-[4px] text-[#A98A49]">
              OUR BEST SELECTION
            </span>

            <h2 className="font-[Amiri] text-4xl font-bold text-[#10251C] md:text-5xl">
              منتجات اخترناها لك
            </h2>

            <div className="mt-5 h-px w-20 bg-[#C5A45E]" />

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#777D73]">
              اكتشف مجموعة من منتجات اورمان المختارة بعناية، واجعل خيرات الطبيعة
              جزءًا من يومك.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-3 self-start border-b border-[#C5A45E] pb-2 text-sm font-semibold text-[#10251C] transition hover:text-[#A98A49] md:self-auto"
          >
            جميع المنتجات
            <FaArrowLeft />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#EDE5D8] border-t-[#C5A45E]" />

            <p className="mt-4 text-sm text-[#777D73]">
              جارٍ تحميل المنتجات...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="border border-[#EDE5D8] bg-[#F5F0E7]/40 px-5 py-12 text-center">
            <p className="text-sm text-[#777D73]">{error}</p>
          </div>
        )}

        {/* Products */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden border border-[#EDE5D8] bg-[#F5F0E7]/40 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Product Image */}
                <div className="relative h-[300px] overflow-hidden bg-[#EDE5D8]">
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

                  <button
                    type="button"
                    aria-label={`إضافة ${product.name} إلى السلة`}
                    onClick={() => addToCart(product)}
                    className="absolute bottom-4 left-4 flex h-12 w-12 translate-y-0 items-center justify-center bg-[#C5A45E] text-[#10251C] opacity-100 transition duration-300 hover:bg-[#D7BC82] sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                  >
                    <FaShoppingBag />
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-5">
                  <p className="mb-2 text-xs text-[#A98A49]">
                    {product.category}
                  </p>

                  <h3 className="mb-3 font-[Amiri] text-2xl font-bold text-[#10251C]">
                    {product.name}
                  </h3>

                  <div className="mb-4 flex items-center gap-1 text-xs text-[#C5A45E]">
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
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#10251C]">
                        {Number(product.price || 0)} ر.س
                      </span>

                      {product.oldPrice && (
                        <span className="text-xs text-[#999] line-through">
                          {product.oldPrice} ر.س
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/products/${product.id}`}
                      aria-label={`عرض ${product.name}`}
                      className="text-sm text-[#A98A49] transition hover:text-[#10251C]"
                    >
                      التفاصيل
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="border border-[#EDE5D8] bg-[#F5F0E7]/40 px-5 py-16 text-center">
            <FaShoppingBag className="mx-auto mb-5 text-3xl text-[#C5A45E]" />

            <h3 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
              منتجاتنا قيد التجهيز
            </h3>

            <p className="mt-3 text-sm text-[#777D73]">
              نعمل على تجهيز مجموعة مختارة من منتجات اورمان.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-3 bg-[#10251C] px-6 py-3 text-sm text-[#D7BC82] transition hover:bg-[#1B382A]"
            >
              تصفح المنتجات
              <FaArrowLeft />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
