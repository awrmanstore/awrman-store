import { useEffect, useMemo, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  FaShoppingBag,
  FaStar,
  FaMinus,
  FaPlus,
  FaLeaf,
  FaArrowRight,
  FaCheck,
  FaBoxOpen,
  FaBarcode,
  FaTruck,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { useCart } from "../../context/useCart";
import { getProducts } from "../../services/productService";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1000&q=85";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [isAdded, setIsAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  // تحميل المنتج باستخدام SEO Slug أو ID
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const products = await getProducts();
        const requestedPath = String(id || "");

        const foundProduct = products.find((item) => {
          if (item.active === false) return false;

          const productSlug = String(item.seoSlug || "").trim();
          const productId = String(item.id || "");

          return productSlug === requestedPath || productId === requestedPath;
        });

        if (isMounted) {
          setProduct(foundProduct || null);
          setQuantity(1);
          setSelectedImage("");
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

  // تجهيز الصور
  const productImages = useMemo(() => {
    if (!product) return [];

    const images = Array.isArray(product.images) ? product.images : [];

    const normalizedImages = images
      .map((image) => {
        if (typeof image === "string") return image;

        if (image && typeof image === "object") {
          return image.url || image.secure_url || "";
        }

        return "";
      })
      .filter(Boolean);

    const allImages = [product.image, ...normalizedImages].filter(Boolean);

    return [...new Set(allImages)];
  }, [product]);

  const mainImage = selectedImage || productImages[0] || FALLBACK_IMAGE;

  const stock = Number(product?.stock);

  const hasStock =
    product?.stock === undefined ||
    product?.stock === null ||
    (Number.isFinite(stock) && stock > 0);

  const maxQuantity =
    product?.stock === undefined || product?.stock === null
      ? Infinity
      : Math.max(0, Number.isFinite(stock) ? stock : 0);

  const rating = Math.max(0, Math.min(5, Number(product?.rating) || 0));

  const price = Number(product?.price) || 0;
  const oldPrice = Number(product?.oldPrice) || 0;

  const hasDiscount = oldPrice > price && oldPrice > 0;

  const discountPercentage = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  const pageTitle = product
    ? product.seoTitle || product.name
    : "تفاصيل المنتج";

  const pageDescription = product
    ? product.seoDescription ||
      product.name ||
      "اكتشف منتجات اورمان المختارة بعناية."
    : "اكتشف منتجات اورمان المختارة بعناية.";

  // تجهيز الرابط الأساسي للمنتج
  const productSlug = String(product?.seoSlug || "").trim();
  const canonicalIdentifier = productSlug || String(product?.id || "");

  const canonicalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/products/${encodeURIComponent(
          canonicalIdentifier,
        )}`
      : "";

  // إضافة للسلة
  function handleAddToCart() {
    if (!product || !hasStock) return;

    if (Number.isFinite(maxQuantity) && quantity > maxQuantity) {
      return;
    }

    addToCart(product, quantity);
    setIsAdded(true);

    window.setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  }

  function increaseQuantity() {
    setQuantity((current) => Math.min(current + 1, maxQuantity));
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  // حالة التحميل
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

  // حالة الخطأ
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

  // المنتج غير موجود
  if (!product) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
        <StoreHeader />

        <div className="flex min-h-[50vh] flex-col items-center justify-center px-5 text-center">
          <FaBoxOpen className="mb-5 text-5xl text-[#C5A45E]" />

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

  // تحويل الروابط القديمة التي تستخدم ID إلى رابط SEO
  if (productSlug && String(id) !== productSlug) {
    return (
      <Navigate to={`/products/${encodeURIComponent(productSlug)}`} replace />
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7]">
      <Helmet>
        <title>{pageTitle} | اورمان ستور</title>

        <meta name="description" content={pageDescription} />

        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

        <meta property="og:title" content={pageTitle} />

        <meta property="og:description" content={pageDescription} />

        <meta property="og:image" content={mainImage} />

        <meta property="og:type" content="product" />

        {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <StoreHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-14">
        {/* مسار التنقل */}
        <div className="mb-8 flex flex-wrap items-center gap-3 text-xs text-[#777D73] md:text-sm">
          <Link to="/" className="transition hover:text-[#A98A49]">
            الرئيسية
          </Link>

          <FaArrowRight className="text-[10px]" />

          <Link to="/products" className="transition hover:text-[#A98A49]">
            المنتجات
          </Link>

          <FaArrowRight className="text-[10px]" />

          <span className="max-w-[180px] truncate text-[#A98A49]">
            {product.name}
          </span>
        </div>

        <div className="grid gap-9 lg:grid-cols-2 lg:gap-14">
          {/* معرض الصور */}
          <section className="min-w-0">
            <div className="relative overflow-hidden border border-[#E8D9D6] bg-white p-2 md:p-3">
              <div className="relative overflow-hidden bg-[#F5F0E7]">
                <img
                  src={mainImage}
                  alt={product.name}
                  onError={(event) => {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="h-[330px] w-full object-contain md:h-[540px]"
                />

                {product.badge && (
                  <span className="absolute right-4 top-4 bg-[#10251C] px-4 py-2 text-xs font-semibold text-[#D7BC82]">
                    {product.badge}
                  </span>
                )}

                {discountPercentage > 0 && (
                  <span className="absolute left-4 top-4 bg-[#A98A49] px-3 py-2 text-xs font-bold text-white">
                    خصم {discountPercentage}%
                  </span>
                )}
              </div>

              <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-[#10251C]/90 px-4 py-3 text-xs text-[#D7BC82]">
                <FaLeaf />
                مختارات اورمان الطبيعية
              </div>
            </div>

            {/* الصور المصغرة */}
            {productImages.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`عرض الصورة ${index + 1}`}
                    aria-pressed={mainImage === image}
                    className={`h-20 w-20 overflow-hidden border-2 bg-white p-1 transition md:h-24 md:w-24 ${
                      mainImage === image
                        ? "border-[#C5A45E]"
                        : "border-[#E8D9D6] hover:border-[#A98A49]"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} - صورة ${index + 1}`}
                      onError={(event) => {
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* معلومات المنتج */}
          <section className="flex min-w-0 flex-col justify-center">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {product.category && (
                <span className="text-sm font-medium text-[#A98A49]">
                  {product.category}
                </span>
              )}

              {product.badge && (
                <span className="bg-[#EDE5D8] px-3 py-1 text-xs text-[#10251C]">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="mb-5 font-[Amiri] text-3xl font-bold leading-relaxed text-[#10251C] md:text-5xl">
              {product.name}
            </h1>

            {/* التقييم */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-1 text-[#C5A45E]"
                aria-label={`التقييم ${rating} من 5`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <FaStar
                    key={index}
                    className={
                      index < Math.round(rating)
                        ? "text-[#C5A45E]"
                        : "text-[#D9D2C5]"
                    }
                  />
                ))}
              </div>

              <span className="text-sm text-[#777D73]">
                {rating > 0 ? `${rating} من 5` : "لم يقيّم بعد"}
              </span>
            </div>

            {/* السعر */}
            <div className="mb-7 flex flex-wrap items-center gap-4 border-b border-[#E8D9D6] pb-7">
              <span className="text-3xl font-bold text-[#10251C] md:text-4xl">
                {price.toLocaleString("en-US")} ر.س
              </span>

              {hasDiscount && (
                <>
                  <span className="text-lg text-[#999] line-through">
                    {oldPrice.toLocaleString("en-US")} ر.س
                  </span>

                  <span className="bg-[#EDE5D8] px-3 py-1 text-xs font-bold text-[#8A6B31]">
                    وفّر {(oldPrice - price).toLocaleString("en-US")} ر.س
                  </span>
                </>
              )}
            </div>

            {/* المخزون */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
              {hasStock ? (
                <span className="flex items-center gap-2 text-sm text-[#1B382A]">
                  <FaCheck />
                  متوفر للطلب
                </span>
              ) : (
                <span className="text-sm font-semibold text-red-700">
                  نفدت الكمية
                </span>
              )}

              {hasStock &&
                product.stock !== undefined &&
                product.stock !== null && (
                  <span className="text-xs text-[#777D73]">
                    الكمية المتاحة: {stock}
                  </span>
                )}
            </div>

            {/* معلومات إضافية */}
            {(product.sku || product.freeShipping) && (
              <div className="mb-7 flex flex-wrap gap-5 text-sm text-[#777D73]">
                {product.sku && (
                  <div className="flex items-center gap-2">
                    <FaBarcode className="text-[#A98A49]" />
                    <span>رمز المنتج: {product.sku}</span>
                  </div>
                )}

                {product.freeShipping && (
                  <div className="flex items-center gap-2 text-[#1B382A]">
                    <FaTruck />
                    <span>شحن مجاني</span>
                  </div>
                )}
              </div>
            )}

            {/* وصف المنتج */}
            <section className="mb-9">
              <h2 className="mb-4 font-[Amiri] text-2xl font-bold text-[#10251C]">
                وصف المنتج
              </h2>

              {product.description ? (
                <div
                  className="product-rich-description text-base leading-9 text-[#626B60] [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-[Amiri] [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#10251C] [&_h3]:mb-3 [&_h3]:mt-5 [&_h3]:font-[Amiri] [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#10251C] [&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-bold [&_h4]:text-[#10251C] [&_p]:mb-3 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pr-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pr-6 [&_li]:mb-2 [&_a]:text-[#A98A49] [&_strong]:font-bold [&_blockquote]:my-4 [&_blockquote]:border-r-4 [&_blockquote]:border-[#C5A45E] [&_blockquote]:pr-4"
                  dangerouslySetInnerHTML={{
                    __html: product.description,
                  }}
                />
              ) : (
                <p className="text-base leading-9 text-[#777D73]">
                  منتج مختار بعناية ضمن مجموعة اورمان الطبيعية، نقدم لك خيرات
                  الطبيعة باهتمام بالتفاصيل.
                </p>
              )}
            </section>

            {/* الكمية */}
            <div className="mb-7">
              <label className="mb-4 block text-sm font-semibold text-[#10251C]">
                الكمية
              </label>

              <div className="flex w-fit items-center border border-[#C5A45E]/40 bg-white">
                <button
                  type="button"
                  aria-label="زيادة الكمية"
                  disabled={!hasStock || quantity >= maxQuantity}
                  onClick={increaseQuantity}
                  className="p-4 text-[#10251C] transition hover:bg-[#F5F0E7] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaPlus size={12} />
                </button>

                <span className="min-w-14 text-center font-semibold text-[#10251C]">
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="تقليل الكمية"
                  disabled={quantity <= 1}
                  onClick={decreaseQuantity}
                  className="p-4 text-[#10251C] transition hover:bg-[#F5F0E7] disabled:opacity-30"
                >
                  <FaMinus size={12} />
                </button>
              </div>
            </div>

            {/* الإجمالي */}
            <div className="mb-7 flex items-center justify-between border-t border-[#E8D9D6] pt-5">
              <span className="text-sm text-[#777D73]">إجمالي المنتجات</span>

              <span className="text-xl font-bold text-[#10251C]">
                {(price * quantity).toLocaleString("en-US")} ر.س
              </span>
            </div>

            {/* إضافة للسلة */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!hasStock}
              className={`flex w-full items-center justify-center gap-4 px-8 py-5 font-semibold transition ${
                !hasStock
                  ? "cursor-not-allowed bg-[#D9D2C5] text-[#777D73]"
                  : isAdded
                    ? "bg-[#1B382A] text-white"
                    : "bg-[#10251C] text-[#D7BC82] hover:bg-[#1B382A]"
              }`}
            >
              {!hasStock ? (
                <>
                  <FaBoxOpen />
                  غير متوفر حاليًا
                </>
              ) : isAdded ? (
                <>
                  <FaCheck />
                  تمت الإضافة إلى السلة
                </>
              ) : (
                <>
                  <FaShoppingBag />
                  إضافة إلى السلة
                </>
              )}
            </button>

            {/* رسالة إضافية */}
            <div className="mt-8 border-t border-[#E8D9D6] pt-6">
              <p className="text-sm leading-8 text-[#777D73]">
                اورمان ستور — اختيارات طبيعية نقدمها لك بعناية واهتمام.
              </p>
            </div>
          </section>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}

export default ProductDetails;
