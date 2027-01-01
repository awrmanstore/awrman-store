import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaShoppingBag,
  FaSearch,
  FaSyncAlt,
  FaEye,
  FaTimes,
  FaCalendarAlt,
  FaBoxOpen,
  FaUser,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaFilter,
  FaReceipt,
  FaArrowLeft,
  FaEdit,
  FaSave,
  FaPlus,
  FaMinus,
  FaTrash,
} from "react-icons/fa";
import { auth } from "../../lib/firebase";
import { getProducts } from "../../services/productService";

const STATUS_CONFIG = {
  pending: {
    label: "بانتظار التأكيد",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: FaClock,
  },
  processing: {
    label: "قيد التجهيز",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: FaBoxOpen,
  },
  shipped: {
    label: "تم الشحن",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    icon: FaTruck,
  },
  completed: {
    label: "مكتمل",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: FaCheckCircle,
  },
  cancelled: {
    label: "ملغي",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: FaTimesCircle,
  },
};

const STATUS_OPTIONS = [
  { value: "pending", label: "بانتظار التأكيد" },
  { value: "processing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "completed", label: "مكتمل" },
  { value: "cancelled", label: "ملغي" },
];

const EMPTY_CUSTOM_PRODUCT = {
  name: "",
  price: "",
  quantity: "1",
};

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString("en-US")} ر.س`;
}

function formatDate(value) {
  if (!value) return "غير محدد";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "غير محدد";

  return date.toLocaleString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getCustomerPhone(customer = {}) {
  return (
    customer.fullPhone ||
    `${customer.phoneCountryCode || "+966"}${customer.phone || ""}`
  );
}

function getProductImage(product) {
  return (
    product?.image ||
    (Array.isArray(product?.images) ? product.images[0] : "") ||
    ""
  );
}

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "غير محدد",
    color: "bg-gray-100 text-gray-600 border-gray-200",
    icon: FaClock,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${config.color}`}
    >
      <Icon className="text-[10px]" />
      {config.label}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-[#E8E0D3] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-3 text-2xl font-bold text-[#10251C]">
            {Number(value || 0).toLocaleString("en-US")}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${color}`}
        >
          <Icon />
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // حالات تعديل الطلب
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [editError, setEditError] = useState("");

  // حالات المنتجات
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [customProduct, setCustomProduct] = useState(EMPTY_CUSTOM_PRODUCT);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
      }

      const token = await user.getIdToken();

      const response = await fetch("/api/admin-orders", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تحميل الطلبات");
      }

      setOrders(Array.isArray(result.orders) ? result.orders : []);
    } catch (err) {
      console.error("Orders loading error:", err);
      setError(err.message || "حدث خطأ أثناء تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    async function fetchOrders() {
      setLoading(true);
      setError("");

      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
        }

        const token = await user.getIdToken();

        const response = await fetch("/api/admin-orders", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "تعذر تحميل الطلبات");
        }

        if (isActive) {
          setOrders(Array.isArray(result.orders) ? result.orders : []);
        }
      } catch (err) {
        console.error("Orders loading error:", err);

        if (isActive) {
          setError(err.message || "حدث خطأ أثناء تحميل الطلبات");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      isActive = false;
    };
  }, []);

  const statistics = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      processing: orders.filter((order) => order.status === "processing")
        .length,
      completed: orders.filter((order) => order.status === "completed").length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const customer = order.customer || {};

      const matchesSearch =
        !query ||
        String(order.orderNumber || "")
          .toLowerCase()
          .includes(query) ||
        String(customer.name || "")
          .toLowerCase()
          .includes(query) ||
        String(customer.phone || "")
          .toLowerCase()
          .includes(query) ||
        getCustomerPhone(customer).toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const updateOrderStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    setError("");
    setSuccessMessage("");

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `/api/admin-orders?id=${encodeURIComponent(orderId)}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تحديث حالة الطلب");
      }

      const updatedOrder = result.order;

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId ? { ...order, ...updatedOrder } : order,
        ),
      );

      setSelectedOrder((previous) =>
        previous?.id === orderId ? { ...previous, ...updatedOrder } : previous,
      );

      setSuccessMessage("تم تحديث حالة الطلب بنجاح");
    } catch (err) {
      console.error("Update order status error:", err);
      setError(err.message || "تعذر تحديث حالة الطلب");
    } finally {
      setUpdatingId("");
    }
  };

  const startEditing = () => {
    if (!selectedOrder) return;

    const customer = selectedOrder.customer || {};

    setEditForm({
      customer: {
        name: customer.name || "",
        phoneCountryCode: customer.phoneCountryCode || "+966",
        phone: customer.phone || "",
        country: customer.country || "",
        countryName: customer.countryName || "",
        city: customer.city || "",
        neighborhood: customer.neighborhood || "",
        address: customer.address || "",
        notes: customer.notes || "",
      },
      items: (selectedOrder.items || []).map((item) => ({
        ...item,
        id: item.id || item.productId || "",
        productId: item.productId || item.id || "",
        name: item.name || "",
        price: Number(item.price || 0),
        quantity: Math.max(1, Number(item.quantity || 1)),
        image: item.image || "",
        isCustom: item.isCustom === true,
      })),
      shippingCost:
        selectedOrder.shippingCost == null
          ? ""
          : String(selectedOrder.shippingCost),
      shippingCompany: selectedOrder.shippingCompany || "",
      paymentMethod: selectedOrder.paymentMethod || "الدفع عند الاستلام",
    });

    setEditError("");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditForm(null);
    setEditError("");
    setShowProductPicker(false);
    setProductSearch("");
    setCustomProduct(EMPTY_CUSTOM_PRODUCT);
  };

  const updateCustomerField = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      customer: {
        ...previous.customer,
        [field]: value,
      },
    }));
  };

  const updateItemField = (index, field, value) => {
    setEditForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]:
                field === "price" || field === "quantity"
                  ? value === ""
                    ? ""
                    : Number(value)
                  : value,
            }
          : item,
      ),
    }));
  };

  const removeItem = (index) => {
    setEditForm((previous) => ({
      ...previous,
      items: previous.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const loadProductsForPicker = async () => {
    setShowProductPicker(true);
    setProductSearch("");

    if (products.length > 0) return;

    setProductsLoading(true);

    try {
      const result = await getProducts();
      setProducts(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Products loading error:", err);
      setEditError(err.message || "تعذر تحميل منتجات المتجر");
    } finally {
      setProductsLoading(false);
    }
  };

  const addCatalogProduct = (product) => {
    if (!editForm || !product?.id) return;

    const existingIndex = editForm.items.findIndex(
      (item) =>
        !item.isCustom &&
        String(item.productId || item.id) === String(product.id),
    );

    if (existingIndex !== -1) {
      setEditForm((previous) => ({
        ...previous,
        items: previous.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: Number(item.quantity || 0) + 1 }
            : item,
        ),
      }));
    } else {
      setEditForm((previous) => ({
        ...previous,
        items: [
          ...previous.items,
          {
            id: product.id,
            productId: product.id,
            name: product.name || product.title || "منتج",
            image: getProductImage(product),
            price: Number(product.price || 0),
            quantity: 1,
            isCustom: false,
          },
        ],
      }));
    }

    setShowProductPicker(false);
    setProductSearch("");
    setEditError("");
  };

  const addCustomProduct = () => {
    const name = customProduct.name.trim();
    const price = Number(customProduct.price);
    const quantity = Number(customProduct.quantity);

    if (!name) {
      setEditError("يرجى إدخال اسم المنتج المخصص");
      return;
    }

    if (customProduct.price === "" || !Number.isFinite(price) || price < 0) {
      setEditError("يرجى إدخال سعر صحيح للمنتج المخصص");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      setEditError("كمية المنتج المخصص يجب أن تكون بين 1 و999");
      return;
    }

    setEditForm((previous) => ({
      ...previous,
      items: [
        ...previous.items,
        {
          id: `custom-${Date.now()}`,
          name,
          image: "",
          price,
          quantity,
          isCustom: true,
        },
      ],
    }));

    setCustomProduct(EMPTY_CUSTOM_PRODUCT);
    setEditError("");
  };

  const editSubtotal = useMemo(() => {
    if (!editForm) return 0;

    return editForm.items.reduce(
      (sum, item) =>
        sum +
        Math.max(0, Number(item.price || 0)) *
          Math.max(0, Number(item.quantity || 0)),
      0,
    );
  }, [editForm]);

  const editShippingCost =
    editForm?.shippingCost === "" ? null : Number(editForm?.shippingCost || 0);

  const editTotal =
    editShippingCost === null ? null : editSubtotal + editShippingCost;

  const matchingProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();

    return products
      .filter((product) => {
        if (product.active === false) return false;

        if (!query) return true;

        return (
          String(product.name || product.title || "")
            .toLowerCase()
            .includes(query) ||
          String(product.sku || "")
            .toLowerCase()
            .includes(query)
        );
      })
      .slice(0, 30);
  }, [products, productSearch]);

  const saveOrderChanges = async () => {
    if (!selectedOrder || !editForm) return;

    setEditError("");
    setSavingOrder(true);

    try {
      if (!editForm.customer.name.trim()) {
        throw new Error("يرجى إدخال اسم العميل");
      }

      if (editForm.items.length === 0) {
        throw new Error("يجب أن يحتوي الطلب على منتج واحد على الأقل");
      }

      const normalizedItems = editForm.items.map((item) => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);

        if (!item.name?.trim()) {
          throw new Error("يوجد منتج بدون اسم");
        }

        if (!Number.isFinite(price) || price < 0) {
          throw new Error(`السعر غير صحيح للمنتج: ${item.name}`);
        }

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
          throw new Error(`الكمية غير صحيحة للمنتج: ${item.name}`);
        }

        return {
          id: item.id,
          productId: item.productId || item.id,
          name: item.name.trim(),
          image: item.image || "",
          price,
          quantity,
          isCustom: item.isCustom === true,
        };
      });

      const shippingValue = editForm.shippingCost.trim();

      if (
        shippingValue !== "" &&
        (!Number.isFinite(Number(shippingValue)) || Number(shippingValue) < 0)
      ) {
        throw new Error("يرجى إدخال تكلفة شحن صحيحة");
      }

      const customer = {
        ...editForm.customer,
        name: editForm.customer.name.trim(),
        phone: editForm.customer.phone.trim(),
        fullPhone: `${editForm.customer.phoneCountryCode || "+966"}${editForm.customer.phone.trim()}`,
      };

      const payload = {
        customer,
        items: normalizedItems,
        shippingCompany: editForm.shippingCompany.trim(),
        paymentMethod: editForm.paymentMethod.trim(),
      };

      // ترك تكلفة الشحن فارغة يعني الإبقاء على قيمتها الحالية.
      if (shippingValue !== "") {
        payload.shippingCost = Number(shippingValue);
      }

      const user = auth.currentUser;

      if (!user) {
        throw new Error("انتهت جلسة الدخول، يرجى تسجيل الدخول مجددًا");
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `/api/admin-orders?id=${encodeURIComponent(selectedOrder.id)}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر حفظ تعديلات الطلب");
      }

      const updatedOrder = result.order;

      setOrders((previous) =>
        previous.map((order) =>
          order.id === selectedOrder.id ? { ...order, ...updatedOrder } : order,
        ),
      );

      setSelectedOrder((previous) => ({
        ...previous,
        ...updatedOrder,
      }));

      setIsEditing(false);
      setEditForm(null);
      setShowProductPicker(false);
      setSuccessMessage("تم حفظ تعديلات الطلب بنجاح");
    } catch (err) {
      console.error("Save order changes error:", err);
      setEditError(err.message || "حدث خطأ أثناء حفظ التعديلات");
    } finally {
      setSavingOrder(false);
    }
  };

  const closeDetails = () => {
    if (savingOrder) return;

    setSelectedOrder(null);
    cancelEditing();
  };

  useEffect(() => {
    if (!selectedOrder) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (showProductPicker) {
          setShowProductPicker(false);
        } else {
          closeDetails();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedOrder, showProductPicker, savingOrder]);

  return (
    <div className="space-y-7 pb-10" dir="rtl">
      {/* عنوان الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[#A98A49]">
            إدارة المبيعات
          </p>

          <h1 className="font-serif text-2xl font-bold text-[#10251C] md:text-3xl">
            الطلبات
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            تابع طلبات عملائك وراجع تفاصيلها وتحكم في حالتها.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#E8E0D3] bg-white px-4 py-3 text-sm font-bold text-[#10251C] transition hover:border-[#C5A45E] disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          تحديث الطلبات
        </button>
      </div>

      {/* رسائل النظام */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={loadOrders}
            className="font-bold underline"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="إغلاق الرسالة"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="جميع الطلبات"
          value={statistics.total}
          icon={FaShoppingBag}
          color="bg-[#F5F0E7] text-[#A98A49]"
          description="إجمالي الطلبات المسجلة"
        />

        <StatCard
          title="طلبات جديدة"
          value={statistics.pending}
          icon={FaClock}
          color="bg-amber-50 text-amber-600"
          description="بانتظار تأكيد الطلب"
        />

        <StatCard
          title="قيد التجهيز"
          value={statistics.processing}
          icon={FaBoxOpen}
          color="bg-blue-50 text-blue-600"
          description="طلبات يجري تجهيزها"
        />

        <StatCard
          title="طلبات مكتملة"
          value={statistics.completed}
          icon={FaCheckCircle}
          color="bg-green-50 text-green-600"
          description="الطلبات المكتملة"
        />
      </div>

      {/* البحث والتصفية */}
      <div className="rounded-2xl border border-[#E8E0D3] bg-white p-4 md:p-5">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث برقم الطلب أو اسم العميل أو رقم الهاتف..."
              className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] py-3.5 pr-11 pl-4 text-sm outline-none transition focus:border-[#C5A45E] focus:ring-2 focus:ring-[#C5A45E]/10"
            />
          </div>

          <div className="relative lg:w-64">
            <FaFilter className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] py-3.5 pr-11 pl-4 text-sm outline-none transition focus:border-[#C5A45E]"
            >
              <option value="all">جميع الحالات</option>

              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
          <span>
            النتائج: {filteredOrders.length.toLocaleString("en-US")} طلب
          </span>

          {(search || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="font-bold text-[#A98A49] hover:text-[#10251C]"
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      </div>

      {/* جدول الطلبات */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E0D3] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E8E0D3] p-5">
          <div>
            <h2 className="font-bold text-[#10251C]">قائمة الطلبات</h2>
            <p className="mt-1 text-xs text-gray-400">
              جميع الطلبات الواردة إلى المتجر
            </p>
          </div>

          <FaReceipt className="text-xl text-[#C5A45E]" />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <FaSyncAlt className="animate-spin text-3xl text-[#C5A45E]" />
            <p className="mt-4 text-sm text-gray-400">جارٍ تحميل الطلبات...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F0E7] text-3xl text-[#C5A45E]">
              <FaShoppingBag />
            </div>

            <h3 className="mt-5 font-bold text-[#10251C]">
              {orders.length === 0
                ? "لا توجد طلبات حتى الآن"
                : "لم يتم العثور على نتائج"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-400">
              {orders.length === 0
                ? "ستظهر طلبات العملاء هنا بمجرد استقبال أول طلب."
                : "جرّب تغيير كلمات البحث أو اختيار حالة أخرى."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-right">
              <thead className="bg-[#F9F7F2] text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">رقم الطلب</th>
                  <th className="px-5 py-4 font-medium">العميل</th>
                  <th className="px-5 py-4 font-medium">المنتجات</th>
                  <th className="px-5 py-4 font-medium">الإجمالي</th>
                  <th className="px-5 py-4 font-medium">الحالة</th>
                  <th className="px-5 py-4 font-medium">التاريخ</th>
                  <th className="px-5 py-4 text-center font-medium">
                    التفاصيل
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EBE2]">
                {filteredOrders.map((order) => {
                  const customer = order.customer || {};

                  const itemsCount = Array.isArray(order.items)
                    ? order.items.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0,
                      )
                    : 0;

                  return (
                    <tr
                      key={order.id}
                      className="text-sm transition hover:bg-[#FCFBF8]"
                    >
                      <td className="px-5 py-4">
                        <span className="font-bold text-[#10251C]">
                          {order.orderNumber || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-gray-700">
                          {customer.name || "عميل"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400" dir="ltr">
                          {getCustomerPhone(customer)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {itemsCount} قطعة
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-[#10251C]">
                          {order.totalPendingShipping
                            ? "بانتظار الشحن"
                            : formatPrice(order.total)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsEditing(false);
                            setEditForm(null);
                          }}
                          title="عرض تفاصيل الطلب"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#A98A49] transition hover:bg-[#10251C] hover:text-white"
                        >
                          <FaEye />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* نافذة تفاصيل الطلب */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0B1A13]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div
            className="max-h-[94vh] w-full max-w-3xl overflow-hidden rounded-t-3xl bg-[#FAF9F6] shadow-2xl sm:rounded-3xl"
            dir="rtl"
          >
            {/* رأس النافذة */}
            <div className="flex items-center justify-between bg-[#10251C] px-5 py-5 text-white md:px-7">
              <div>
                <p className="text-xs text-[#D7BC82]">
                  {isEditing ? "تعديل الطلب" : "تفاصيل الطلب"}
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  {selectedOrder.orderNumber}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={savingOrder}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-50"
                aria-label="إغلاق"
              >
                <FaTimes />
              </button>
            </div>

            <div className="max-h-[calc(94vh-80px)] space-y-6 overflow-y-auto p-5 md:p-7">
              {!isEditing ? (
                <>
                  {/* حالة الطلب */}
                  <section className="rounded-2xl border border-[#E8E0D3] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          حالة الطلب الحالية
                        </p>
                        <div className="mt-3">
                          <StatusBadge status={selectedOrder.status} />
                        </div>
                      </div>

                      <div className="min-w-[180px]">
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          تعديل الحالة
                        </label>

                        <select
                          value={selectedOrder.status || "pending"}
                          disabled={updatingId === selectedOrder.id}
                          onChange={(event) =>
                            updateOrderStatus(
                              selectedOrder.id,
                              event.target.value,
                            )
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-3 py-3 text-sm outline-none focus:border-[#C5A45E] disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>

                        {updatingId === selectedOrder.id && (
                          <p className="mt-2 text-xs text-[#A98A49]">
                            جارٍ تحديث الحالة...
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* بيانات العميل */}
                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0E9DB] text-[#A98A49]">
                        <FaUser />
                      </div>

                      <h3 className="font-bold text-[#10251C]">
                        معلومات العميل
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E8E0D3] bg-white p-5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-400">اسم العميل</p>
                        <p className="mt-2 font-bold text-gray-700">
                          {selectedOrder.customer?.name || "غير محدد"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">رقم الهاتف</p>
                        <p className="mt-2 font-bold text-gray-700" dir="ltr">
                          {getCustomerPhone(selectedOrder.customer || {}) ||
                            "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">الدولة</p>
                        <p className="mt-2 font-bold text-gray-700">
                          {selectedOrder.customer?.countryName ||
                            selectedOrder.customer?.country ||
                            "غير محدد"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">المدينة</p>
                        <p className="mt-2 font-bold text-gray-700">
                          {selectedOrder.customer?.city || "غير محدد"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">الحي</p>
                        <p className="mt-2 font-bold text-gray-700">
                          {selectedOrder.customer?.neighborhood || "غير محدد"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">العنوان</p>
                        <p className="mt-2 font-bold text-gray-700">
                          {selectedOrder.customer?.address || "غير محدد"}
                        </p>
                      </div>

                      {selectedOrder.customer?.notes && (
                        <div className="sm:col-span-2">
                          <p className="text-xs text-gray-400">
                            ملاحظات التوصيل
                          </p>
                          <p className="mt-2 text-sm text-gray-700">
                            {selectedOrder.customer.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* المنتجات */}
                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0E9DB] text-[#A98A49]">
                        <FaShoppingBag />
                      </div>

                      <h3 className="font-bold text-[#10251C]">
                        المنتجات المطلوبة
                      </h3>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-[#E8E0D3] bg-white">
                      {(selectedOrder.items || []).map((item, index) => (
                        <div
                          key={`${item.id || item.name}-${index}`}
                          className="flex items-center gap-3 border-b border-[#F0EBE2] p-4 last:border-0"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-16 w-16 shrink-0 rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F5F0E7] text-xl text-[#C5A45E]">
                              <FaBoxOpen />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-[#10251C]">
                              {item.name || "منتج"}
                            </p>

                            {item.isCustom && (
                              <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                منتج مخصص
                              </span>
                            )}

                            <p className="mt-1 text-xs text-gray-400">
                              {formatPrice(item.price)} × {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-[#10251C]">
                            {formatPrice(
                              item.total ??
                                Number(item.price || 0) *
                                  Number(item.quantity || 0),
                            )}
                          </p>
                        </div>
                      ))}

                      {(!selectedOrder.items ||
                        selectedOrder.items.length === 0) && (
                        <p className="p-6 text-center text-sm text-gray-400">
                          لا توجد منتجات مسجلة
                        </p>
                      )}
                    </div>
                  </section>

                  {/* ملخص الفاتورة */}
                  <section className="rounded-2xl border border-[#E8E0D3] bg-white p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <FaReceipt className="text-[#A98A49]" />
                      <h3 className="font-bold text-[#10251C]">
                        ملخص الفاتورة
                      </h3>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between text-gray-500">
                        <span>المجموع الفرعي</span>
                        <span className="font-bold text-gray-700">
                          {formatPrice(selectedOrder.subtotal)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-gray-500">
                        <span>الشحن</span>
                        <span className="font-bold text-gray-700">
                          {selectedOrder.shippingCost == null
                            ? "بانتظار تحديد الشحن"
                            : formatPrice(selectedOrder.shippingCost)}
                        </span>
                      </div>

                      <div className="border-t border-dashed border-[#E8E0D3] pt-4">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#10251C]">
                            الإجمالي
                          </span>

                          <span className="text-xl font-bold text-[#A98A49]">
                            {selectedOrder.totalPendingShipping
                              ? "بانتظار الشحن"
                              : formatPrice(selectedOrder.total)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F0EBE2] pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-400">طريقة الدفع</p>
                        <p className="mt-2 text-sm font-bold text-gray-700">
                          {selectedOrder.paymentMethod || "غير محددة"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">شركة الشحن</p>
                        <p className="mt-2 text-sm font-bold text-gray-700">
                          {selectedOrder.shippingCompany || "غير محددة"}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* التاريخ */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F0EBE2] p-4 text-xs text-gray-500">
                    <span className="flex items-center gap-2">
                      <FaCalendarAlt className="text-[#A98A49]" />
                      تاريخ الطلب
                    </span>

                    <span className="font-bold text-[#10251C]">
                      {formatDate(selectedOrder.createdAt)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={startEditing}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C5A45E] py-3.5 text-sm font-bold text-[#10251C] transition hover:bg-[#D7BC82]"
                    >
                      <FaEdit />
                      تعديل الطلب
                    </button>

                    <button
                      type="button"
                      onClick={closeDetails}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10251C] py-3.5 text-sm font-bold text-white transition hover:bg-[#1B382A]"
                    >
                      إغلاق التفاصيل
                      <FaArrowLeft />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* رسالة خطأ التعديل */}
                  {editError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {editError}
                    </div>
                  )}

                  {/* بيانات العميل القابلة للتعديل */}
                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0E9DB] text-[#A98A49]">
                        <FaUser />
                      </div>

                      <h3 className="font-bold text-[#10251C]">
                        تعديل بيانات العميل
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E8E0D3] bg-white p-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          اسم العميل *
                        </label>
                        <input
                          value={editForm.customer.name}
                          onChange={(event) =>
                            updateCustomerField("name", event.target.value)
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="اسم العميل"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          مفتاح الدولة للهاتف
                        </label>
                        <input
                          value={editForm.customer.phoneCountryCode}
                          onChange={(event) =>
                            updateCustomerField(
                              "phoneCountryCode",
                              event.target.value,
                            )
                          }
                          dir="ltr"
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="+966"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          رقم الهاتف
                        </label>
                        <input
                          value={editForm.customer.phone}
                          onChange={(event) =>
                            updateCustomerField("phone", event.target.value)
                          }
                          dir="ltr"
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="رقم الهاتف"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          الدولة
                        </label>
                        <input
                          value={editForm.customer.countryName}
                          onChange={(event) => {
                            updateCustomerField(
                              "countryName",
                              event.target.value,
                            );
                            updateCustomerField("country", event.target.value);
                          }}
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="الدولة"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          المدينة
                        </label>
                        <input
                          value={editForm.customer.city}
                          onChange={(event) =>
                            updateCustomerField("city", event.target.value)
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="المدينة"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          الحي
                        </label>
                        <input
                          value={editForm.customer.neighborhood}
                          onChange={(event) =>
                            updateCustomerField(
                              "neighborhood",
                              event.target.value,
                            )
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="الحي"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          العنوان
                        </label>
                        <input
                          value={editForm.customer.address}
                          onChange={(event) =>
                            updateCustomerField("address", event.target.value)
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="العنوان"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          ملاحظات التوصيل
                        </label>
                        <textarea
                          rows={3}
                          value={editForm.customer.notes}
                          onChange={(event) =>
                            updateCustomerField("notes", event.target.value)
                          }
                          className="w-full resize-y rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="ملاحظات إضافية للسائق أو التوصيل"
                        />
                      </div>
                    </div>
                  </section>

                  {/* تعديل المنتجات */}
                  <section>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0E9DB] text-[#A98A49]">
                          <FaShoppingBag />
                        </div>

                        <h3 className="font-bold text-[#10251C]">
                          تعديل منتجات الطلب
                        </h3>
                      </div>

                      <span className="text-xs text-gray-400">
                        {editForm.items.length} منتج
                      </span>
                    </div>

                    <div className="space-y-3">
                      {editForm.items.map((item, index) => (
                        <div
                          key={`${item.id || item.name}-${index}`}
                          className="rounded-2xl border border-[#E8E0D3] bg-white p-4"
                        >
                          <div className="flex items-start gap-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-14 w-14 shrink-0 rounded-xl border border-[#E8E0D3] object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F5F0E7] text-lg text-[#C5A45E]">
                                <FaBoxOpen />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  value={item.name}
                                  onChange={(event) =>
                                    updateItemField(
                                      index,
                                      "name",
                                      event.target.value,
                                    )
                                  }
                                  className="min-w-0 flex-1 rounded-lg border border-[#E8E0D3] bg-[#FAF9F6] px-3 py-2 text-sm font-bold text-[#10251C] outline-none focus:border-[#C5A45E]"
                                  placeholder="اسم المنتج"
                                />

                                {item.isCustom && (
                                  <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                    مخصص
                                  </span>
                                )}
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-3">
                                <div>
                                  <label className="mb-1 block text-[11px] text-gray-400">
                                    السعر
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.price}
                                    onChange={(event) =>
                                      updateItemField(
                                        index,
                                        "price",
                                        event.target.value,
                                      )
                                    }
                                    className="w-full rounded-lg border border-[#E8E0D3] bg-[#FAF9F6] px-3 py-2 text-sm outline-none focus:border-[#C5A45E]"
                                  />
                                </div>

                                <div>
                                  <label className="mb-1 block text-[11px] text-gray-400">
                                    الكمية
                                  </label>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateItemField(
                                          index,
                                          "quantity",
                                          Math.max(
                                            1,
                                            Number(item.quantity || 1) - 1,
                                          ),
                                        )
                                      }
                                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#10251C]"
                                      aria-label="تقليل الكمية"
                                    >
                                      <FaMinus className="text-xs" />
                                    </button>

                                    <input
                                      type="number"
                                      min="1"
                                      max="999"
                                      value={item.quantity}
                                      onChange={(event) =>
                                        updateItemField(
                                          index,
                                          "quantity",
                                          event.target.value,
                                        )
                                      }
                                      className="min-w-0 w-full rounded-lg border border-[#E8E0D3] bg-[#FAF9F6] px-2 py-2 text-center text-sm outline-none focus:border-[#C5A45E]"
                                    />

                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateItemField(
                                          index,
                                          "quantity",
                                          Math.min(
                                            999,
                                            Number(item.quantity || 0) + 1,
                                          ),
                                        )
                                      }
                                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#10251C]"
                                      aria-label="زيادة الكمية"
                                    >
                                      <FaPlus className="text-xs" />
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <p className="mt-2 text-xs font-bold text-[#A98A49]">
                                الإجمالي:{" "}
                                {formatPrice(
                                  Number(item.price || 0) *
                                    Number(item.quantity || 0),
                                )}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              title="حذف المنتج من الطلب"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {editForm.items.length === 0 && (
                        <div className="rounded-xl border border-dashed border-[#D8CBB6] bg-white p-7 text-center text-sm text-gray-400">
                          لم تتم إضافة منتجات إلى الطلب بعد.
                        </div>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={loadProductsForPicker}
                        className="flex items-center justify-center gap-2 rounded-xl border border-[#C5A45E] bg-white px-4 py-3 text-sm font-bold text-[#10251C] transition hover:bg-[#F5F0E7]"
                      >
                        <FaPlus />
                        إضافة من منتجات المتجر
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCustomProduct(EMPTY_CUSTOM_PRODUCT);
                          setEditError("");
                          document
                            .getElementById("custom-product-form")
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            });
                        }}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#10251C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1B382A]"
                      >
                        <FaPlus />
                        إضافة منتج مخصص
                      </button>
                    </div>

                    {/* نموذج المنتج المخصص */}
                    <div
                      id="custom-product-form"
                      className="mt-4 rounded-2xl border border-dashed border-[#C5A45E] bg-[#F9F7F2] p-5"
                    >
                      <h4 className="mb-4 text-sm font-bold text-[#10251C]">
                        منتج مخصص لهذا الطلب فقط
                      </h4>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-3">
                          <label className="mb-2 block text-xs font-bold text-gray-500">
                            اسم المنتج
                          </label>
                          <input
                            value={customProduct.name}
                            onChange={(event) =>
                              setCustomProduct((previous) => ({
                                ...previous,
                                name: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-[#E8E0D3] bg-white px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                            placeholder="اسم المنتج المخصص"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-500">
                            السعر (ر.س)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={customProduct.price}
                            onChange={(event) =>
                              setCustomProduct((previous) => ({
                                ...previous,
                                price: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-[#E8E0D3] bg-white px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                            placeholder="0"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-gray-500">
                            الكمية
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="999"
                            value={customProduct.quantity}
                            onChange={(event) =>
                              setCustomProduct((previous) => ({
                                ...previous,
                                quantity: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-[#E8E0D3] bg-white px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={addCustomProduct}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C5A45E] px-4 py-3 text-sm font-bold text-[#10251C] transition hover:bg-[#D7BC82]"
                          >
                            <FaPlus />
                            إضافة للطلب
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-gray-400">
                        لن تتم إضافة هذا المنتج إلى كتالوج المتجر.
                      </p>
                    </div>
                  </section>

                  {/* نافذة اختيار منتج من الكتالوج */}
                  {showProductPicker && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B1A13]/70 p-3 backdrop-blur-sm sm:p-5">
                      <div
                        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-[#FAF9F6] shadow-2xl"
                        dir="rtl"
                      >
                        <div className="flex items-center justify-between bg-[#10251C] p-5 text-white">
                          <div>
                            <h3 className="font-bold">إضافة منتج من المتجر</h3>
                            <p className="mt-1 text-xs text-[#D7BC82]">
                              اختر المنتج لإضافته إلى الطلب
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowProductPicker(false)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
                            aria-label="إغلاق"
                          >
                            <FaTimes />
                          </button>
                        </div>

                        <div className="border-b border-[#E8E0D3] p-4">
                          <div className="relative">
                            <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              autoFocus
                              value={productSearch}
                              onChange={(event) =>
                                setProductSearch(event.target.value)
                              }
                              placeholder="ابحث عن اسم المنتج أو SKU..."
                              className="w-full rounded-xl border border-[#E8E0D3] bg-white py-3 pr-11 pl-4 text-sm outline-none focus:border-[#C5A45E]"
                            />
                          </div>
                        </div>

                        <div className="flex-1 space-y-2 overflow-y-auto p-4">
                          {productsLoading ? (
                            <div className="py-12 text-center">
                              <FaSyncAlt className="mx-auto animate-spin text-2xl text-[#C5A45E]" />
                              <p className="mt-3 text-sm text-gray-400">
                                جارٍ تحميل المنتجات...
                              </p>
                            </div>
                          ) : matchingProducts.length === 0 ? (
                            <div className="py-12 text-center text-sm text-gray-400">
                              لا توجد منتجات مطابقة للبحث.
                            </div>
                          ) : (
                            matchingProducts.map((product) => (
                              <button
                                key={product.id}
                                type="button"
                                onClick={() => addCatalogProduct(product)}
                                className="flex w-full items-center gap-3 rounded-xl border border-[#E8E0D3] bg-white p-3 text-right transition hover:border-[#C5A45E] hover:bg-[#F9F7F2]"
                              >
                                {getProductImage(product) ? (
                                  <img
                                    src={getProductImage(product)}
                                    alt={product.name || product.title}
                                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#C5A45E]">
                                    <FaBoxOpen />
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-bold text-[#10251C]">
                                    {product.name || product.title || "منتج"}
                                  </p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    {formatPrice(product.price)}
                                  </p>
                                </div>

                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#A98A49]">
                                  <FaPlus />
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* بيانات الشحن والدفع */}
                  <section className="rounded-2xl border border-[#E8E0D3] bg-white p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <FaTruck className="text-[#A98A49]" />
                      <h3 className="font-bold text-[#10251C]">الشحن والدفع</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          تكلفة الشحن (ر.س)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.shippingCost}
                          onChange={(event) =>
                            setEditForm((previous) => ({
                              ...previous,
                              shippingCost: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="اتركه فارغًا إذا لم تحدد الشحن"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          شركة الشحن
                        </label>
                        <input
                          value={editForm.shippingCompany}
                          onChange={(event) =>
                            setEditForm((previous) => ({
                              ...previous,
                              shippingCompany: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="شركة الشحن"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-bold text-gray-500">
                          طريقة الدفع
                        </label>
                        <input
                          value={editForm.paymentMethod}
                          onChange={(event) =>
                            setEditForm((previous) => ({
                              ...previous,
                              paymentMethod: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#E8E0D3] bg-[#FAF9F6] px-4 py-3 text-sm outline-none focus:border-[#C5A45E]"
                          placeholder="طريقة الدفع"
                        />
                      </div>
                    </div>
                  </section>

                  {/* ملخص المبلغ */}
                  <section className="rounded-2xl border border-[#E8E0D3] bg-white p-5">
                    <h3 className="mb-4 font-bold text-[#10251C]">
                      ملخص الطلب بعد التعديل
                    </h3>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between text-gray-500">
                        <span>عدد القطع</span>
                        <span className="font-bold text-gray-700">
                          {editForm.items.reduce(
                            (sum, item) => sum + Number(item.quantity || 0),
                            0,
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-gray-500">
                        <span>المجموع الفرعي</span>
                        <span className="font-bold text-gray-700">
                          {formatPrice(editSubtotal)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-gray-500">
                        <span>الشحن</span>
                        <span className="font-bold text-gray-700">
                          {editShippingCost === null
                            ? "بانتظار تحديد الشحن"
                            : formatPrice(editShippingCost)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-dashed border-[#E8E0D3] pt-4">
                        <span className="font-bold text-[#10251C]">
                          الإجمالي
                        </span>
                        <span className="text-xl font-bold text-[#A98A49]">
                          {editTotal === null
                            ? "بانتظار الشحن"
                            : formatPrice(editTotal)}
                        </span>
                      </div>
                    </div>
                  </section>

                  {/* أزرار الحفظ والإلغاء */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={saveOrderChanges}
                      disabled={savingOrder}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10251C] py-3.5 text-sm font-bold text-white transition hover:bg-[#1B382A] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingOrder ? (
                        <FaSyncAlt className="animate-spin" />
                      ) : (
                        <FaSave />
                      )}
                      {savingOrder ? "جارٍ حفظ التعديلات..." : "حفظ التعديلات"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={savingOrder}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E0D3] bg-white py-3.5 text-sm font-bold text-gray-600 transition hover:bg-[#F5F0E7] disabled:opacity-50"
                    >
                      <FaTimes />
                      إلغاء التعديل
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
