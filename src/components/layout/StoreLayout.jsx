import { Outlet } from "react-router-dom";

function StoreLayout() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <Outlet />
    </div>
  );
}

export default StoreLayout;
