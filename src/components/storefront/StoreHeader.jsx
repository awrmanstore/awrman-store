import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaSearch,
  FaShoppingBag,
  FaUser,
  FaSeedling,
} from "react-icons/fa";

import { useCart } from "../../context/useCart";

const navigation = [
  { title: "الرئيسية", href: "/" },
  { title: "منتجاتنا", href: "/products" },
  { title: "أقسام المتجر", href: "/categories" },
  { title: "من نحن", href: "/about" },
  { title: "تواصل معنا", href: "/contact" },
];

function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-50 border-b border-[#C5A45E]/20 bg-[#F5F0E7]/95 shadow-sm backdrop-blur-md"
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A45E] bg-[#10251C] text-[#C5A45E]">
            <FaSeedling size={23} />
          </div>

          <div>
            <h1 className="font-[Amiri] text-3xl font-bold leading-none text-[#10251C]">
              اورمان
            </h1>

            <p
              dir="ltr"
              className="mt-1 text-center font-[Cormorant_Garamond] text-[10px] tracking-[3px] text-[#A98A49]"
            >
              AWRMAN STORE
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="text-sm font-medium text-[#263329] transition hover:text-[#A98A49]"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-5">
          <button
            type="button"
            aria-label="البحث"
            className="hidden text-lg text-[#10251C] transition hover:text-[#C5A45E] sm:block"
          >
            <FaSearch />
          </button>

          <button
            type="button"
            aria-label="حسابي"
            className="hidden text-lg text-[#10251C] transition hover:text-[#C5A45E] sm:block"
          >
            <FaUser />
          </button>

          <Link
            to="/cart"
            aria-label={`سلة التسوق، ${cartCount} منتجات`}
            className="relative text-xl text-[#10251C] transition hover:text-[#C5A45E]"
          >
            <FaShoppingBag />

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5A45E] px-1 text-[10px] font-bold text-[#10251C]">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-xl text-[#10251C] lg:hidden"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="border-t border-[#C5A45E]/20 bg-[#F5F0E7] px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-5">
            {navigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-[#263329] transition hover:text-[#A98A49]"
              >
                {item.title}
              </Link>
            ))}

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 border-t border-[#C5A45E]/20 pt-4 text-sm font-semibold text-[#10251C]"
            >
              <FaShoppingBag />
              سلة المشتريات ({cartCount})
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export default StoreHeader;
