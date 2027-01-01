import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaUsers,
  FaSearch,
  FaSyncAlt,
  FaUser,
  FaShoppingBag,
  FaMoneyBillWave,
  FaTimes,
  FaEye,
  FaCheckCircle,
  FaClock,
  FaTruck,
  FaTimesCircle,
  FaBoxOpen,
} from "react-icons/fa";

import { auth } from "../../lib/firebase";

const STATUS_LABELS = {
  pending: "قيد الانتظار",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  completed: "مكتمل",
  cancelled: "ملغي",
};

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-purple-50 text-purple-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const STATUS_ICONS = {
  pending: FaClock,
  processing: FaBoxOpen,
  shipped: FaTruck,
  completed: FaCheckCircle,
  cancelled: FaTimesCircle,
};

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString("en-US")} ر.س`;
}

function formatDate(value) {
  if (!value) return "غير متوفر";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "غير متوفر";

  return date.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getCustomerAddress(customer) {
  return [
    customer.countryName || customer.country,
    customer.city,
    customer.neighborhood,
    customer.address || customer.shortAddress,
  ]
    .filter(Boolean)
    .join("، ");
}

function StatusBadge({ status }) {
  const Icon = STATUS_ICONS[status] || FaClock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon size={11} />
      {STATUS_LABELS[status] || status || "غير محدد"}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#10251C]">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-400">{description}</p>
          )}
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F0E7] text-[#A98A49]">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function CustomerDetails({ customer, onClose }) {
  const address = getCustomerAddress(customer);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FAF8F3] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E1D5] bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#10251C]">تفاصيل العميل</h2>
            <p className="mt-1 text-xs text-gray-400">
              معلومات العميل وسجل طلباته
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition hover:bg-gray-200"
            aria-label="إغلاق"
          >
            <FaTimes />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82]">
                <FaUser size={23} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-[#10251C]">
                  {customer.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500" dir="ltr">
                  {customer.fullPhone || customer.phone || "لا يوجد رقم"}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-400">رقم الهاتف</p>
                <p
                  className="mt-1 text-sm font-semibold text-gray-800"
                  dir="ltr"
                >
                  {customer.fullPhone ||
                    `${customer.phoneCountryCode || ""}${customer.phone || ""}` ||
                    "غير متوفر"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">دولة التوصيل</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {customer.countryName || customer.country || "غير محددة"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">المدينة</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {customer.city || "غير محددة"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">الحي</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {customer.neighborhood || "غير محدد"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs text-gray-400">العنوان</p>
                <p className="mt-1 text-sm font-semibold leading-7 text-gray-800">
                  {address || "لا يوجد عنوان مسجل"}
                </p>
              </div>

              {customer.notes && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400">ملاحظات التوصيل</p>
                  <p className="mt-1 text-sm text-gray-700">{customer.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E8E1D5] bg-white p-4">
              <p className="text-xs text-gray-400">عدد الطلبات</p>
              <p className="mt-2 text-xl font-bold text-[#10251C]">
                {customer.orderCount || 0}
              </p>
            </div>

            <div className="rounded-xl border border-[#E8E1D5] bg-white p-4">
              <p className="text-xs text-gray-400">الطلبات المكتملة</p>
              <p className="mt-2 text-xl font-bold text-green-700">
                {customer.completedOrderCount || 0}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-[#E8E1D5] bg-white p-4 sm:col-span-1">
              <p className="text-xs text-gray-400">إجمالي المشتريات</p>
              <p className="mt-2 text-lg font-bold text-[#A98A49]">
                {formatCurrency(customer.totalSpent)}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-[#10251C]">سجل الطلبات</h3>
              <span className="text-xs text-gray-400">
                {customer.orders?.length || 0} طلب
              </span>
            </div>

            {!customer.orders?.length ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-400">
                لا توجد طلبات لهذا العميل
              </div>
            ) : (
              <div className="space-y-3">
                {customer.orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#E8E1D5] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-[#10251C]">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <StatusBadge status={order.status} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
                      <div>
                        <p className="text-xs text-gray-400">طريقة الدفع</p>
                        <p className="mt-1 text-sm text-gray-700">
                          {order.paymentMethod || "غير محددة"}
                        </p>
                      </div>

                      <div className="text-left">
                        <p className="text-xs text-gray-400">قيمة الطلب</p>
                        <p className="mt-1 font-bold text-[#A98A49]">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const loadCustomers = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("يرجى تسجيل الدخول مجددًا");
      }

      const token = await currentUser.getIdToken();

      const response = await fetch("/api/admin-customers", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر تحميل بيانات العملاء");
      }

      setCustomers(Array.isArray(data.customers) ? data.customers : []);
    } catch (err) {
      console.error("Customers loading error:", err);
      setError(err.message || "حدث خطأ أثناء تحميل العملاء");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return customers;

    return customers.filter((customer) => {
      const name = String(customer.name || "").toLowerCase();
      const phone = String(customer.fullPhone || customer.phone || "");
      const city = String(customer.city || "").toLowerCase();

      return (
        name.includes(searchValue) ||
        phone.includes(searchValue) ||
        city.includes(searchValue)
      );
    });
  }, [customers, search]);

  const totalSpent = useMemo(
    () =>
      customers.reduce(
        (sum, customer) => sum + Number(customer.totalSpent || 0),
        0,
      ),
    [customers],
  );

  const totalOrders = useMemo(
    () =>
      customers.reduce(
        (sum, customer) => sum + Number(customer.orderCount || 0),
        0,
      ),
    [customers],
  );

  return (
    <div className="min-h-screen space-y-6 bg-[#FAF8F3] p-4 sm:p-6" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10251C] text-[#D7BC82]">
              <FaUsers size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#10251C]">العملاء</h1>
              <p className="mt-1 text-sm text-gray-500">
                إدارة ومتابعة بيانات عملاء اورمان
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadCustomers(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-xl bg-[#10251C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1B382A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaSyncAlt className={refreshing ? "animate-spin" : ""} />
          تحديث البيانات
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="إجمالي العملاء"
          value={customers.length.toLocaleString("en-US")}
          icon={FaUsers}
          description="عدد العملاء المسجلين من الطلبات"
        />

        <StatCard
          title="إجمالي الطلبات"
          value={totalOrders.toLocaleString("en-US")}
          icon={FaShoppingBag}
          description="جميع طلبات العملاء"
        />

        <StatCard
          title="إجمالي المشتريات"
          value={formatCurrency(totalSpent)}
          icon={FaMoneyBillWave}
          description="باستثناء الطلبات الملغاة"
        />
      </div>

      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#10251C]">قائمة العملاء</h2>
            <p className="mt-1 text-xs text-gray-400">
              ابحث باستخدام الاسم أو الهاتف أو المدينة
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث عن عميل..."
              className="w-full rounded-xl border border-[#E8E1D5] bg-[#FAF8F3] py-3 pr-11 pl-4 text-sm outline-none transition focus:border-[#A98A49]"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-400">
              <FaSyncAlt className="animate-spin text-2xl text-[#A98A49]" />
              <p className="text-sm">جاري تحميل بيانات العملاء...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
              <p className="text-sm font-semibold text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => loadCustomers()}
                className="mt-4 rounded-lg bg-[#10251C] px-5 py-2 text-sm text-white"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <FaUsers size={35} className="mb-3 text-gray-300" />
              <p className="font-semibold text-gray-600">
                {search ? "لا توجد نتائج مطابقة" : "لا يوجد عملاء حتى الآن"}
              </p>
              <p className="mt-1 text-xs">
                {search
                  ? "جرّب البحث باستخدام اسم أو رقم آخر"
                  : "سيظهر العملاء هنا تلقائيًا بعد تسجيل الطلبات"}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-3 text-xs text-gray-400">
                عرض {filteredCustomers.length.toLocaleString("en-US")} من{" "}
                {customers.length.toLocaleString("en-US")} عميل
              </div>

              <table className="w-full min-w-[850px] text-right">
                <thead>
                  <tr className="border-b border-[#E8E1D5] bg-[#FAF8F3] text-xs text-gray-500">
                    <th className="rounded-r-lg px-4 py-4 font-semibold">
                      العميل
                    </th>
                    <th className="px-4 py-4 font-semibold">الهاتف</th>
                    <th className="px-4 py-4 font-semibold">المدينة</th>
                    <th className="px-4 py-4 font-semibold">الطلبات</th>
                    <th className="px-4 py-4 font-semibold">المشتريات</th>
                    <th className="px-4 py-4 font-semibold">آخر طلب</th>
                    <th className="rounded-l-lg px-4 py-4 text-center font-semibold">
                      التفاصيل
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-gray-100 transition hover:bg-[#FAF8F3]"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A98A49]">
                            <FaUser />
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate text-sm font-bold text-[#10251C]">
                              {customer.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {customer.countryName ||
                                customer.country ||
                                "الدولة غير محددة"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600" dir="ltr">
                        {customer.fullPhone ||
                          `${customer.phoneCountryCode || ""}${customer.phone || ""}` ||
                          "غير متوفر"}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {customer.city || "غير محددة"}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-[#F5F0E7] px-3 py-1.5 text-sm font-bold text-[#10251C]">
                          {customer.orderCount || 0}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm font-bold text-[#A98A49]">
                        {formatCurrency(customer.totalSpent)}
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-500">
                        {formatDate(customer.lastOrderAt)}
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#10251C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1B382A]"
                        >
                          <FaEye />
                          عرض
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>

      {selectedCustomer && (
        <CustomerDetails
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
}
