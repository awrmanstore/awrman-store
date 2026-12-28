import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaBoxOpen,
  FaTags,
  FaShoppingBag,
  FaUsers,
  FaTruck,
  FaImages,
  FaCog,
  FaStore,
} from "react-icons/fa";

const menuItems = [
  { title: "الرئيسية", path: "/admin", icon: FaHome, end: true },
  { title: "المنتجات", path: "/admin/products", icon: FaBoxOpen },
  { title: "التصنيفات", path: "/admin/categories", icon: FaTags },
  { title: "الطلبات", path: "/admin/orders", icon: FaShoppingBag },
  { title: "العملاء", path: "/admin/customers", icon: FaUsers },
  { title: "الشحن", path: "/admin/shipping", icon: FaTruck },
  { title: "البنرات", path: "/admin/banners", icon: FaImages },
  { title: "الإعدادات", path: "/admin/settings", icon: FaCog },
];

function AdminSidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#10251C] p-5 text-white">
      <div className="mb-10 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <FaStore className="text-2xl text-[#C5A45E]" />

          <div>
            <h2 className="font-serif text-xl font-bold tracking-wider">
              AWRMAN
            </h2>
            <p className="text-xs tracking-[3px] text-[#C5A45E]">ADMIN PANEL</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-[#C5A45E] font-bold text-[#10251C]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="text-lg" />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 pt-5">
        <p className="text-center text-xs text-white/40">AWRMAN STORE © 2026</p>
      </div>
    </aside>
  );
}

export default AdminSidebar;
