import { FaBell, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { logoutAdmin } from "../../services/authService";

function AdminHeader() {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logoutAdmin();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  return (
    <header className="flex h-20 items-center justify-between border-b border-[#E8E0D3] bg-white px-4 md:px-8">
      <div>
        <h1 className="font-serif text-xl font-bold text-[#10251C]">
          لوحة التحكم
        </h1>
        <p className="mt-1 text-xs text-gray-500">إدارة متجر اورمان</p>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <button
          type="button"
          aria-label="الإشعارات"
          className="relative text-xl text-[#526257] transition hover:text-[#C5A45E]"
        >
          <FaBell />
        </button>

        <div className="flex items-center gap-2 border-r border-gray-200 pr-3 md:gap-3 md:pr-5">
          <FaUserCircle className="text-3xl text-[#C5A45E]" />

          <div>
            <p className="text-sm font-bold text-[#10251C]">مدير المتجر</p>
            <p className="text-xs text-gray-500">المسؤول</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-[#E8E0D3] px-3 py-2 text-sm font-bold text-[#10251C] transition hover:border-[#C5A45E] hover:bg-[#F5F0E7]"
        >
          <FaSignOutAlt />
          <span className="hidden sm:inline">خروج</span>
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
