import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaSearch,
  FaShoppingBag,
  FaUser,
  FaArrowLeft,
  FaTimesCircle,
} from "react-icons/fa";

import { useCart } from "../../context/useCart";
import { getProducts } from "../../services/productService";
import logo from "../../assets/awrman-logo.png";

const navigation = [
  { title: "الرئيسية", href: "/" },
  { title: "منتجاتنا", href: "/products" },
  { title: "أقسام المتجر", href: "/categories" },
  { title: "من نحن", href: "/about" },
  { title: "تواصل معنا", href: "/contact" },
];

function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // البحث
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [productsLoaded, setProductsLoaded] = useState(false);

  const searchInputRef = useRef(null);

  const { cartCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // تحميل المنتجات عند فتح نافذة البحث
  useEffect(() => {
    if (!searchOpen || productsLoaded) return;

    let isMounted = true;

    async function loadProducts() {
      try {
        setLoadingProducts(true);
        setProductsError("");

        const data = await getProducts();

        if (isMounted) {
          setProducts(Array.isArray(data) ? data : []);
          setProductsLoaded(true);
        }
      } catch (error) {
        console.error("Search products error:", error);

        if (isMounted) {
          setProductsError("تعذر تحميل المنتجات. حاول مرة أخرى.");
        }
      } finally {
        if (isMounted) {
          setLoadingProducts(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [searchOpen, productsLoaded]);

  // التركيز على حقل البحث ومنع تمرير الصفحة
  useEffect(() => {
    if (!searchOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 150);

    function handleEscape(event) {
      if (event.key === "Escape") {
        closeSearch();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [searchOpen]);

  const filteredProducts = useMemo(() => {
    const query = searchValue.trim().toLowerCase();

    if (!query) return [];

    return products
      .filter((product) => {
        if (product.active === false) return false;

        return String(product.name || "")
          .toLowerCase()
          .includes(query);
      })
      .slice(0, 8);
  }, [products, searchValue]);

  function openSearch() {
    setMenuOpen(false);
    setSearchValue("");
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchValue("");
  }

  function openProduct(product) {
    const productSlug = product.seoSlug || product.slug || product.id;

    closeSearch();
    navigate(`/products/${productSlug}`);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (filteredProducts.length > 0) {
      openProduct(filteredProducts[0]);
    }
  }

  function getProductImage(product) {
    return product.image || product.images?.[0] || "";
  }

  const linkClass = ({ isActive }) =>
    `relative whitespace-nowrap py-2 text-[15px] font-bold transition-colors duration-300 ${
      isActive ? "!text-[#D7BC82]" : "!text-white hover:!text-[#D7BC82]"
    }`;

  const actionButtonClass =
    "hidden h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-sm transition-all duration-300 hover:border-[#D7BC82] hover:bg-[#C5A45E] hover:text-[#10251C] sm:flex";

  return (
    <>
      <header
        dir="rtl"
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          scrolled
            ? "border-[#C5A45E]/25 bg-[#10251C]/85 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl"
            : "border-[#C5A45E]/30 bg-[#10251C] shadow-sm"
        }`}
      >
        {/* الشريط العلوي */}
        <div className="hidden bg-[#0B1A13] py-2 text-center sm:block">
          <p className="text-[11px] tracking-wide text-[#E8D9B9]">
            <span className="mx-2 text-[#C5A45E]">✦</span>
            مرحبًا بكم في اورمان
            <span className="mx-2 text-[#C5A45E]">✦</span>
          </p>
        </div>

        {/* الهيدر الرئيسي */}
        <div className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-4 sm:h-[96px] sm:px-8 lg:px-12">
          {/* الشعار */}
          <Link
            to="/"
            aria-label="الصفحة الرئيسية - اورمان"
            className="flex shrink-0 items-center transition-opacity duration-300 hover:opacity-85"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={logo}
              alt="شعار اورمان"
              className="h-[68px] w-[150px] object-contain sm:h-[82px] sm:w-[185px]"
            />
          </Link>

          {/* روابط الكمبيوتر */}
          <nav className="hidden items-center gap-7 xl:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/"}
                className={linkClass}
              >
                {({ isActive }) => (
                  <span className="group relative block py-2">
                    {item.title}

                    <span
                      className={`absolute bottom-0 right-0 h-[2px] rounded-full bg-[#D7BC82] transition-all duration-300 ${
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* أدوات الهيدر */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">
            {/* زر البحث */}
            <button
              type="button"
              aria-label="البحث عن منتج"
              onClick={openSearch}
              className={actionButtonClass}
            >
              <FaSearch size={18} />
            </button>

            {/* الحساب */}
            <button
              type="button"
              aria-label="حسابي"
              className={actionButtonClass}
            >
              <FaUser size={18} />
            </button>

            {/* سلة التسوق */}
            <Link
              to="/cart"
              aria-label={`سلة التسوق، ${cartCount} منتجات`}
              className="group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D7BC82] bg-[#D7BC82] text-[#10251C] shadow-[0_3px_12px_rgba(197,164,94,0.25)] transition-all duration-300 hover:scale-105 hover:bg-[#F5F0E7]"
            >
              <FaShoppingBag size={20} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#10251C] bg-white px-1 text-[10px] font-bold text-[#10251C]">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* قائمة الجوال */}
            <button
              type="button"
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((current) => !current)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-all duration-300 hover:border-[#D7BC82] hover:bg-[#C5A45E] hover:text-[#10251C] xl:hidden"
            >
              {menuOpen ? <FaTimes size={19} /> : <FaBars size={19} />}
            </button>
          </div>
        </div>

        {/* قائمة الجوال */}
        <div
          className={`overflow-hidden border-t border-[#C5A45E]/20 bg-[#10251C]/95 backdrop-blur-xl transition-all duration-300 ease-in-out xl:hidden ${
            menuOpen
              ? "max-h-[520px] opacity-100"
              : "max-h-0 border-t-transparent opacity-0"
          }`}
        >
          <nav className="mx-auto max-w-[600px] px-5 pb-5 pt-3">
            <div className="flex flex-col">
              {navigation.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-white/10 py-4 text-[15px] transition-colors duration-200 ${
                      isActive
                        ? "font-bold !text-[#D7BC82]"
                        : "font-medium !text-white hover:!text-[#D7BC82]"
                    }`
                  }
                >
                  <span>{item.title}</span>

                  <FaArrowLeft size={12} className="text-[#D7BC82]" />
                </NavLink>
              ))}
            </div>

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="mt-5 flex items-center justify-between rounded-xl border border-[#D7BC82] bg-[#D7BC82] px-5 py-4 text-sm font-bold text-[#10251C] shadow-md transition-all duration-300 hover:bg-[#F5F0E7]"
            >
              <span className="flex items-center gap-3">
                <FaShoppingBag size={18} />
                سلة المشتريات
              </span>

              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#10251C] px-2 text-xs font-bold text-white">
                {cartCount}
              </span>
            </Link>
          </nav>
        </div>
      </header>

      {/* نافذة البحث المنبثقة */}
      {searchOpen && (
        <div
          dir="rtl"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSearch();
            }
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-modal-title"
            className="relative w-full max-w-[620px] overflow-hidden rounded-3xl border border-[#C5A45E]/30 bg-[#F9F7F2] shadow-[0_25px_80px_rgba(0,0,0,0.35)] animate-[modalIn_0.25s_ease-out]"
          >
            {/* رأس النافذة */}
            <div className="relative bg-[#10251C] px-6 py-7 text-center sm:px-9">
              <button
                type="button"
                onClick={closeSearch}
                aria-label="إغلاق البحث"
                className="absolute left-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-[#D7BC82] hover:bg-[#D7BC82] hover:text-[#10251C]"
              >
                <FaTimes size={15} />
              </button>

              <div className="mb-3 text-[#D7BC82]">
                <FaSearch className="mx-auto text-2xl" />
              </div>

              <h2
                id="search-modal-title"
                className="font-[Amiri] text-2xl font-bold text-white sm:text-3xl"
              >
                ابحث عن منتجك
              </h2>

              <p className="mt-2 text-sm text-[#E8D9B9]/80">
                اكتشف منتجات اورمان واختر ما يناسبك
              </p>
            </div>

            {/* محتوى البحث */}
            <div className="p-5 sm:p-8">
              <form onSubmit={handleSearchSubmit}>
                <div className="relative flex items-center">
                  <FaSearch className="absolute right-4 text-[#A98A49]" />

                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchValue}
                    onChange={(event) => setSearchValue(event.target.value)}
                    placeholder="اكتب اسم المنتج الذي تبحث عنه..."
                    autoComplete="off"
                    className="h-14 w-full rounded-2xl border border-[#D8D0C2] bg-white pr-12 pl-12 text-sm text-[#263329] outline-none transition focus:border-[#C5A45E] focus:ring-4 focus:ring-[#C5A45E]/10"
                  />

                  {searchValue && (
                    <button
                      type="button"
                      aria-label="مسح البحث"
                      onClick={() => setSearchValue("")}
                      className="absolute left-4 text-[#92958D] transition hover:text-[#10251C]"
                    >
                      <FaTimesCircle size={18} />
                    </button>
                  )}
                </div>
              </form>

              {/* نتائج البحث */}
              <div className="mt-5 max-h-[340px] space-y-2 overflow-y-auto">
                {!searchValue.trim() && (
                  <div className="py-8 text-center">
                    <FaSearch className="mx-auto mb-3 text-3xl text-[#C5A45E]/50" />

                    <p className="text-sm font-medium text-[#777D73]">
                      اكتب اسم المنتج لعرض النتائج
                    </p>
                  </div>
                )}

                {loadingProducts && (
                  <div className="py-8 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#C5A45E]/30 border-t-[#10251C]" />

                    <p className="mt-3 text-sm text-[#777D73]">
                      جارٍ تحميل المنتجات...
                    </p>
                  </div>
                )}

                {productsError && (
                  <div className="py-6 text-center">
                    <p className="text-sm text-red-600">{productsError}</p>

                    <button
                      type="button"
                      onClick={() => {
                        setProductsLoaded(false);
                        setProductsError("");
                      }}
                      className="mt-3 text-sm font-bold text-[#A98A49] hover:underline"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                )}

                {!loadingProducts &&
                  !productsError &&
                  searchValue.trim() &&
                  filteredProducts.length === 0 && (
                    <div className="py-8 text-center">
                      <p className="font-[Amiri] text-xl font-bold text-[#10251C]">
                        لم نجد المنتج المطلوب
                      </p>

                      <p className="mt-2 text-sm text-[#777D73]">
                        جرّب كتابة اسم آخر أو تأكد من الإملاء.
                      </p>
                    </div>
                  )}

                {!loadingProducts &&
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => openProduct(product)}
                      className="flex w-full items-center gap-4 rounded-2xl border border-[#E8E0D3] bg-white p-3 text-right transition-all duration-200 hover:border-[#C5A45E] hover:bg-[#F5F0E7]"
                    >
                      <div className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-[#F5F0E7]">
                        {getProductImage(product) ? (
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#C5A45E]">
                            <FaShoppingBag size={23} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[#10251C]">
                          {product.name}
                        </h3>

                        {product.category && (
                          <p className="mt-1 truncate text-xs text-[#92958D]">
                            {product.category}
                          </p>
                        )}

                        <p className="mt-2 text-sm font-bold text-[#A98A49]">
                          {product.price} ر.س
                        </p>
                      </div>

                      <FaArrowLeft
                        size={13}
                        className="shrink-0 text-[#C5A45E]"
                      />
                    </button>
                  ))}
              </div>

              <p className="mt-5 border-t border-[#E8E0D3] pt-4 text-center text-[11px] text-[#92958D]">
                اورمان | AWRMAN STORE
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default StoreHeader;
