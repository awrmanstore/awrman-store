import {
  FaShoppingBag,
  FaMoneyBillWave,
  FaBoxOpen,
  FaUsers,
  FaChartLine,
} from "react-icons/fa";

const statistics = [
  {
    title: "إجمالي المبيعات",
    value: "0 ر.س",
    change: "لا توجد بيانات بعد",
    icon: FaMoneyBillWave,
  },
  {
    title: "إجمالي الطلبات",
    value: "0",
    change: "لا توجد بيانات بعد",
    icon: FaShoppingBag,
  },
  {
    title: "المنتجات",
    value: "0",
    change: "منتج في المتجر",
    icon: FaBoxOpen,
  },
  {
    title: "العملاء",
    value: "0",
    change: "عميل مسجل",
    icon: FaUsers,
  },
];

const recentOrders = [];

function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div>
        <p className="mb-2 text-sm font-medium text-[#A98A49]">
          مرحبًا بك في اورمان
        </p>

        <h2 className="font-serif text-2xl font-bold text-[#10251C]">
          نظرة عامة على المتجر
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          تابع أداء متجرك وإحصائياته من مكان واحد.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E8E0D3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>

                  <h3 className="mt-3 text-2xl font-bold text-[#10251C]">
                    {item.value}
                  </h3>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F0E7] text-xl text-[#A98A49]">
                  <Icon />
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">{item.change}</p>
            </div>
          );
        })}
      </div>

      {/* Performance section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E0D3] bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#10251C]">أداء المتجر</h3>

              <p className="mt-1 text-xs text-gray-400">ملخص نشاط المتجر</p>
            </div>

            <FaChartLine className="text-2xl text-[#C5A45E]" />
          </div>

          <div className="flex min-h-56 flex-col items-center justify-center rounded-xl bg-[#F9F7F2] p-6 text-center">
            <FaChartLine className="mb-4 text-4xl text-[#C5A45E]" />

            <p className="font-bold text-[#10251C]">
              لا توجد بيانات لعرضها حاليًا
            </p>

            <p className="mt-2 text-sm text-gray-400">
              ستظهر إحصائيات المبيعات هنا بعد ربط المتجر بقاعدة البيانات.
            </p>
          </div>
        </div>

        {/* Quick summary */}
        <div className="rounded-2xl border border-[#E8E0D3] bg-[#10251C] p-6 text-white">
          <h3 className="font-bold">ملخص المتجر</h3>

          <p className="mt-2 text-xs text-white/50">حالة المتجر الحالية</p>

          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-white/70">حالة لوحة التحكم</span>

              <span className="rounded-full bg-[#C5A45E]/20 px-3 py-1 text-xs text-[#D7BC82]">
                قيد التجهيز
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-white/70">المنتجات</span>

              <span className="font-bold">0</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">الطلبات الجديدة</span>

              <span className="font-bold">0</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E0D3] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8E0D3] p-6">
          <div>
            <h3 className="font-bold text-[#10251C]">أحدث الطلبات</h3>

            <p className="mt-1 text-xs text-gray-400">
              آخر الطلبات المسجلة في المتجر
            </p>
          </div>

          <FaShoppingBag className="text-xl text-[#C5A45E]" />
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FaShoppingBag className="mb-4 text-4xl text-[#D7BC82]" />

            <p className="font-bold text-[#10251C]">لا توجد طلبات حتى الآن</p>

            <p className="mt-2 text-sm text-gray-400">
              ستظهر طلبات العملاء هنا بعد استقبال أول طلب.
            </p>
          </div>
        ) : (
          <div className="p-6">
            {/* سنضيف جدول الطلبات عند ربط قاعدة البيانات */}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
