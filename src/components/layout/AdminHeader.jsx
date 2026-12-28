import { FaBell, FaUserCircle } from "react-icons/fa";

function AdminHeader() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-[#E8E0D3] bg-white px-6 md:px-8">
      <div>
        <h1 className="font-serif text-xl font-bold text-[#10251C]">
          لوحة التحكم
        </h1>
        <p className="mt-1 text-xs text-gray-500">إدارة متجر اورمان</p>
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-label="الإشعارات"
          className="relative text-xl text-[#526257] transition hover:text-[#C5A45E]"
        >
          <FaBell />
        </button>

        <div className="flex items-center gap-3 border-r border-gray-200 pr-5">
          <FaUserCircle className="text-3xl text-[#C5A45E]" />

          <div>
            <p className="text-sm font-bold text-[#10251C]">مدير المتجر</p>
            <p className="text-xs text-gray-500">المسؤول</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
