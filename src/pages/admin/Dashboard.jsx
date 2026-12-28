import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaShoppingBag,
  FaBoxOpen,
  FaUsers,
  FaClock,
  FaChartLine,
  FaArrowLeft,
  FaSyncAlt,
} from "react-icons/fa";
import { auth } from "../../lib/firebase";

const statisticsConfig = [
  {
    key: "totalOrders",
    title: "إجمالي الطلبات",
    icon: FaShoppingBag,
    description: "جميع الطلبات المسجلة",
  },
  {
    key: "pendingOrders",
    title: "الطلبات الجديدة",
    icon: FaClock,
    description: "طلبات بانتظار التأكيد",
  },
  {
    key: "totalProducts",
    title: "المنتجات",
    icon: FaBoxOpen,
    description: "المنتجات النشطة في المتجر",
  },
  {
    key: "totalCustomers",
    title: "العملاء",
    icon: FaUsers,
    description: "العملاء أصحاب الطلبات",
  },
];

const statusLabels = {
  pending: "بانتظار التأكيد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  completed: "مكتمل",
  cancelled: "ملغي",
};

const statusColors = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-purple-50 text-purple-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function formatDate(date) {
  if (!date) return "غير محدد";

  return new Date(date).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString("en-US")} ر.س`;
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    statistics: {
      totalOrders: 0,
      pendingOrders: 0,
      totalProducts: 0,
      totalCustomers: 0,
    },
    recentOrders: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
      }

      const token = await user.getIdToken();

      const response = await fetch("/api/admin-dashboard", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تحميل بيانات المتجر");
      }

      setDashboardData({
        statistics: result.statistics,
        recentOrders: result.recentOrders || [],
      });
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(err.message || "حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    async function fetchDashboard() {
      setLoading(true);
      setError("");

      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
        }

        const token = await user.getIdToken();

        const response = await fetch("/api/admin-dashboard", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "تعذر تحميل بيانات المتجر");
        }

        if (isActive) {
          setDashboardData({
            statistics: result.statistics,
            recentOrders: result.recentOrders || [],
          });
        }
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (isActive) {
          setError(err.message || "حدث خطأ أثناء تحميل البيانات");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      isActive = false;
    };
  }, []);

  const { statistics, recentOrders } = dashboardData;

  return (
    <div className="space-y-8">
      {/* عنوان الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[#A98A49]">
            مرحبًا بك في اورمان
          </p>

          <h2 className="font-serif text-2xl font-bold text-[#10251C]">
            نظرة عامة على المتجر
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            تابع أداء متجرك وطلبات عملائك من مكان واحد.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#E8E0D3] bg-white px-4 py-2.5 text-sm font-bold text-[#10251C] transition hover:border-[#C5A45E] disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          تحديث البيانات
        </button>
      </div>

      {/* رسالة الخطأ */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={loadDashboard}
            className="text-sm font-bold text-red-700 underline"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statisticsConfig.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.key}
              className="rounded-2xl border border-[#E8E0D3] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md md:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-gray-500">{item.title}</p>

                  <h3 className="mt-3 text-2xl font-bold text-[#10251C]">
                    {loading
                      ? "..."
                      : Number(statistics[item.key] || 0).toLocaleString(
                          "en-US",
                        )}
                  </h3>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5F0E7] text-xl text-[#A98A49]">
                  <Icon />
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* ملخص المتجر */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E0D3] bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#10251C]">نشاط المتجر</h3>

              <p className="mt-1 text-xs text-gray-400">
                ملخص الطلبات والمنتجات والعملاء
              </p>
            </div>

            <FaChartLine className="text-2xl text-[#C5A45E]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F9F7F2] p-5">
              <p className="text-sm text-gray-500">إجمالي الطلبات</p>
              <p className="mt-3 text-2xl font-bold text-[#10251C]">
                {loading ? "..." : statistics.totalOrders}
              </p>
            </div>

            <div className="rounded-xl bg-[#F9F7F2] p-5">
              <p className="text-sm text-gray-500">بانتظار التأكيد</p>
              <p className="mt-3 text-2xl font-bold text-[#A98A49]">
                {loading ? "..." : statistics.pendingOrders}
              </p>
            </div>

            <div className="rounded-xl bg-[#F9F7F2] p-5">
              <p className="text-sm text-gray-500">المنتجات النشطة</p>
              <p className="mt-3 text-2xl font-bold text-[#10251C]">
                {loading ? "..." : statistics.totalProducts}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E0D3] bg-[#10251C] p-6 text-white">
          <h3 className="font-bold">ملخص المتجر</h3>

          <p className="mt-2 text-xs text-white/50">حالة النشاط الحالية</p>

          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-white/70">حالة لوحة التحكم</span>

              <span className="rounded-full bg-[#C5A45E]/20 px-3 py-1 text-xs text-[#D7BC82]">
                متصل
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-white/70">العملاء</span>

              <span className="font-bold">
                {loading ? "..." : statistics.totalCustomers}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-white/70">الطلبات الجديدة</span>

              <span className="font-bold">
                {loading ? "..." : statistics.pendingOrders}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* أحدث الطلبات */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E0D3] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8E0D3] p-5 md:p-6">
          <div>
            <h3 className="font-bold text-[#10251C]">أحدث الطلبات</h3>

            <p className="mt-1 text-xs text-gray-400">
              آخر خمسة طلبات مسجلة في المتجر
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-bold text-[#A98A49] transition hover:text-[#10251C]"
          >
            جميع الطلبات
            <FaArrowLeft />
          </Link>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-gray-400">
            جارٍ تحميل الطلبات...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FaShoppingBag className="mb-4 text-4xl text-[#D7BC82]" />

            <p className="font-bold text-[#10251C]">لا توجد طلبات حتى الآن</p>

            <p className="mt-2 text-sm text-gray-400">
              ستظهر طلبات العملاء هنا بعد استقبال الطلبات.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-right">
              <thead className="bg-[#F9F7F2] text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">رقم الطلب</th>
                  <th className="px-5 py-4 font-medium">العميل</th>
                  <th className="px-5 py-4 font-medium">عدد المنتجات</th>
                  <th className="px-5 py-4 font-medium">الإجمالي</th>
                  <th className="px-5 py-4 font-medium">الحالة</th>
                  <th className="px-5 py-4 font-medium">التاريخ</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E8E0D3]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="text-sm">
                    <td className="px-5 py-4 font-bold text-[#10251C]">
                      {order.orderNumber}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {order.customerName}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {order.itemsCount}
                    </td>

                    <td className="px-5 py-4 font-bold text-[#10251C]">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          statusColors[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
