import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FaShoppingBag,
  FaStar,
  FaMinus,
  FaPlus,
  FaLeaf,
  FaArrowRight,
  FaCheck,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { useCart } from "../../context/useCart";
import { getProducts } from "../../services/productService";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const products = await getProducts();

        const foundProduct = products.find((item) => item.id === id);

        if (isMounted) {
          setProduct(foundProduct || null);
        }
      } catch (error) {
        console.error("تعذر تحميل تفاصيل المنتج:", error);

        if (isMounted) {
          setError("تعذر تحميل بيانات المنتج حاليًا.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  function handleAddToCart() {
    if (!product) return;

    addToCart(product, quantity);
    setIsAdded(true);

    window.setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  }

  function getProductImage() {
    return (
      product?.image ||
      product?.images?.[0] ||
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1000&q=85"
    );
  }

  // Loading
  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
        <StoreHeader />

        <div className="flex min-h-[50vh] flex-col items-center justify-center px-5">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E8D9D6] border-t-[#C5A45E]" />

          <p className="mt-5 text-sm text-[#777D73]">
            جارٍ تحميل تفاصيل المنتج...
          </p>
        </div>

        <StoreFooter />
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
        <StoreHeader />

        <div className="flex min-h-[50vh] flex-col items-center justify-center px-5 text-center">
          <h1 className="font-[Amiri] text-3xl font-bold text-[#10251C]">
            حدث خطأ
          </h1>

          <p className="mt-4 text-sm text-[#777D73]">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 bg-[#10251C] px-7 py-3 text-sm text-[#D7BC82]"
          >
            إعادة المحاولة
          </button>
        </div>

        <StoreFooter />
      </div>
    );
  }

  // Product Not Found
  if (!product) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
        <StoreHeader />

        <div className="flex min-h-[50vh] flex-col items-center justify-center px-5 text-center">
          <h1 className="font-[Amiri] text-4xl font-bold text-[#10251C]">
            المنتج غير موجود
          </h1>

          <p className="mt-4 text-sm text-[#777D73]">
            عذرًا، لم نتمكن من العثور على هذا المنتج.
          </p>

          <Link
            to="/products"
            className="mt-6 bg-[#10251C] px-7 py-3 text-sm text-[#D7BC82]"
          >
            العودة إلى المنتجات
          </Link>
        </div>

        <StoreFooter />
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
      <StoreHeader />

      <main className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        {/* Breadcrumb */}
        <div className="mb-10 flex flex-wrap items-center gap-3 text-sm text-[#777D73]">
          <Link to="/" className="hover:text-[#A98A49]">
            الرئيسية
          </Link>

          <FaArrowRight className="text-xs" />

          <Link to="/products" className="hover:text-[#A98A49]">
            المنتجات
          </Link>

          <FaArrowRight className="text-xs" />

          <span className="text-[#A98A49]">{product.name}</span>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Product Image */}
          <div className="relative overflow-hidden border border-[#E8D9D6] bg-white p-3">
            <img
              src={getProductImage()}
              alt={product.name}
              className="h-[400px] w-full object-cover md:h-[550px]"
            />

            <div className="absolute bottom-8 right-8 flex items-center gap-2 bg-[#10251C]/90 px-5 py-3 text-sm text-[#D7BC82]">
              <FaLeaf />
              مختارات اورمان الطبيعية
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <span className="mb-4 text-sm text-[#A98A49]">
              {product.category}
            </span>

            <h1 className="mb-5 font-[Amiri] text-4xl font-bold text-[#10251C] md:text-5xl">
              {product.name}
            </h1>

            <div className="mb-7 flex items-center gap-2 text-sm text-[#C5A45E]">
              {Array.from({
                length: Math.max(0, Math.min(5, Number(product.rating) || 0)),
              }).map((_, index) => (
                <FaStar key={index} />
              ))}
            </div>

            <div className="mb-8 flex items-center gap-4 border-b border-[#E8D9D6] pb-8">
              <span className="text-3xl font-bold text-[#10251C]">
                {Number(product.price || 0)} ر.س
              </span>

              {product.oldPrice && (
                <span className="text-lg text-[#999] line-through">
                  {product.oldPrice} ر.س
                </span>
              )}
            </div>

            <h2 className="mb-4 font-[Amiri] text-2xl font-bold text-[#10251C]">
              وصف المنتج
            </h2>

            <p className="mb-9 text-base leading-9 text-[#777D73]">
              {product.description ||
                "منتج مختار بعناية ضمن مجموعة اورمان الطبيعية، نقدم لك خيرات الطبيعة باهتمام بالتفاصيل."}
            </p>

            {/* Quantity */}
            <div className="mb-8">
              <label className="mb-4 block text-sm font-semibold text-[#10251C]">
                الكمية
              </label>

              <div className="flex w-fit items-center border border-[#C5A45E]/40 bg-white">
                <button
                  type="button"
                  aria-label="زيادة الكمية"
                  onClick={() => setQuantity((value) => value + 1)}
                  className="p-4 text-[#10251C] hover:bg-[#F5F0E7]"
                >
                  <FaPlus size={12} />
                </button>

                <span className="min-w-12 text-center font-semibold text-[#10251C]">
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="تقليل الكمية"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="p-4 text-[#10251C] hover:bg-[#F5F0E7] disabled:opacity-30"
                >
                  <FaMinus size={12} />
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              className={`flex w-full items-center justify-center gap-4 px-8 py-5 font-semibold transition ${
                isAdded
                  ? "bg-[#1B382A] text-white"
                  : "bg-[#10251C] text-[#D7BC82] hover:bg-[#1B382A]"
              }`}
            >
              {isAdded ? <FaCheck /> : <FaShoppingBag />}

              {isAdded ? "تمت الإضافة إلى السلة" : "إضافة إلى السلة"}
            </button>

            <div className="mt-8 border-t border-[#E8D9D6] pt-6">
              <p className="text-sm leading-8 text-[#777D73]">
                اورمان ستور — اختيارات طبيعية نقدمها لك بعناية واهتمام.
              </p>
            </div>
          </div>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}

export default ProductDetails;
