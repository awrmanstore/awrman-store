import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowRight,
  FaSave,
  FaEdit,
  FaTrash,
  FaPlus,
  FaMinus,
  FaSearch,
  FaBoxOpen,
  FaUser,
  FaTruck,
  FaClock,
  FaReceipt,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { auth } from "../../lib/firebase";
import { getProducts } from "../../services/productService";

const STATUS_OPTIONS = [
  { value: "pending", label: "قيد الانتظار" },
  { value: "processing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "completed", label: "مكتمل" },
  { value: "cancelled", label: "ملغي" },
];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const EMPTY_CUSTOMER = {
  name: "",
  phoneCountryCode: "+967",
  phone: "",
  country: "اليمن",
  countryCode: "YE",
  city: "",
  neighborhood: "",
  shortAddress: "",
  address: "",
  deliveryNotes: "",
  notes: "",
};

const EMPTY_CUSTOM_PRODUCT = {
  name: "",
  price: "",
  quantity: 1,
};

const formatPrice = (value) =>
  `${Number(value || 0).toLocaleString("en-US")} ر.س`;

const formatDate = (value) => {
  if (!value) return "غير متوفر";

  let date = value;

  if (value?.seconds) {
    date = new Date(value.seconds * 1000);
  } else if (typeof value === "string" || typeof value === "number") {
    date = new Date(value);
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "غير متوفر";

  return parsed.toLocaleString("ar-SA", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

const getItemName = (item) =>
  item?.name || item?.title || item?.productName || "منتج";

const getItemImage = (item) =>
  item?.image || item?.images?.[0] || item?.imageUrl || "";

const getItemPrice = (item) => Number(item?.price ?? item?.unitPrice ?? 0);

const getItemQuantity = (item) => Math.max(1, Number(item?.quantity || 1));

function Section({ title, icon, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E8E1D5] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE8DE] bg-[#FAF8F3] px-5 py-4">
        <h2 className="flex items-center gap-2 font-bold text-[#10251C]">
          {icon}
          {title}
        </h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#536057]">
        {label}
      </span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder || ""}
        className="w-full rounded-xl border border-[#DED8CC] bg-white px-3 py-3 text-sm text-[#263329] outline-none transition focus:border-[#A98A49] focus:ring-2 focus:ring-[#C5A45E]/15"
      />
    </label>
  );
}

function InfoItem({ label, value }) {
  const displayValue =
    value && typeof value === "object"
      ? value.name || value.label || "—"
      : value;

  return (
    <div className="rounded-xl bg-[#FAF8F3] p-3">
      <p className="mb-1 text-xs text-gray-500">{label}</p>
      <p className="break-words text-sm font-semibold text-[#263329]">
        {displayValue || "—"}
      </p>
    </div>
  );
}

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [customProduct, setCustomProduct] = useState(EMPTY_CUSTOM_PRODUCT);

  const getToken = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("انتهت جلسة الدخول. يرجى تسجيل الدخول مجددًا.");
    }

    return currentUser.getIdToken();
  };

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      const response = await fetch("/api/admin-orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تعذر تحميل الطلبات");
      }

      const orders = Array.isArray(data)
        ? data
        : data.orders || data.data || [];

      const foundOrder = orders.find(
        (item) => String(item.id || item.orderId) === String(id),
      );

      if (!foundOrder) {
        setOrder(null);
        setError("لم يتم العثور على الطلب المطلوب.");
        return;
      }

      setOrder(foundOrder);
      setEditForm({
        status: foundOrder.status || "pending",
        customer: {
          ...EMPTY_CUSTOMER,
          ...(foundOrder.customer || {}),
        },
        items: (foundOrder.items || []).map((item) => ({
          ...item,
          name: getItemName(item),
          price: getItemPrice(item),
          quantity: getItemQuantity(item),
        })),
        shippingCost: Number(foundOrder.shippingCost || 0),
        shippingCompany: foundOrder.shippingCompany || "",
        paymentMethod: foundOrder.paymentMethod || "cod",
      });
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء تحميل الطلب.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadCatalog = useCallback(async () => {
    try {
      const result = await getProducts();
      setProducts(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("تعذر تحميل المنتجات:", err);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrder();
      loadCatalog();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadOrder, loadCatalog]);

  const items = useMemo(
    () => (isEditing ? editForm?.items || [] : order?.items || []),
    [isEditing, editForm?.items, order?.items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + getItemPrice(item) * getItemQuantity(item),
        0,
      ),
    [items],
  );

  const shippingCost = isEditing
    ? Number(editForm?.shippingCost || 0)
    : Number(order?.shippingCost || 0);

  const total = subtotal + shippingCost;

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();

    if (!search) return products.slice(0, 12);

    return products
      .filter((product) =>
        `${product.name || ""} ${product.sku || ""}`
          .toLowerCase()
          .includes(search),
      )
      .slice(0, 20);
  }, [products, productSearch]);

  const updateCustomer = (field, value) => {
    setEditForm((current) => ({
      ...current,
      customer: {
        ...current.customer,
        [field]: value,
      },
    }));
  };

  const updateItem = (index, field, value) => {
    setEditForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]:
                field === "quantity" || field === "price"
                  ? Math.max(0, Number(value))
                  : value,
            }
          : item,
      ),
    }));
  };

  const removeItem = (index) => {
    setEditForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const addCatalogProduct = (product) => {
    const productId = product.id;

    setEditForm((current) => {
      const existingIndex = current.items.findIndex(
        (item) => !item.isCustom && item.productId === productId,
      );

      if (existingIndex !== -1) {
        return {
          ...current,
          items: current.items.map((item, index) =>
            index === existingIndex
              ? { ...item, quantity: getItemQuantity(item) + 1 }
              : item,
          ),
        };
      }

      return {
        ...current,
        items: [
          ...current.items,
          {
            productId,
            name: product.name || product.title || "منتج",
            price: Number(product.price || 0),
            quantity: 1,
            image: product.image || product.images?.[0] || "",
            isCustom: false,
          },
        ],
      };
    });

    setShowProductPicker(false);
    setProductSearch("");
  };

  const addCustomProduct = () => {
    const name = customProduct.name.trim();
    const price = Number(customProduct.price);
    const quantity = Number(customProduct.quantity);

    if (!name || !Number.isFinite(price) || price < 0 || quantity < 1) {
      setError("يرجى إدخال اسم وسعر وكمية صحيحة للمنتج المخصص.");
      return;
    }

    setEditForm((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          name,
          price,
          quantity,
          isCustom: true,
        },
      ],
    }));

    setCustomProduct(EMPTY_CUSTOM_PRODUCT);
    setError("");
  };

  const saveOrder = async () => {
    if (!editForm) return;

    if (!editForm.items.length) {
      setError("لا يمكن حفظ الطلب بدون منتجات.");
      return;
    }

    if (editForm.items.some((item) => !getItemName(item).trim())) {
      setError("تأكد من وجود اسم لكل المنتجات.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = await getToken();

      const response = await fetch(
        `/api/admin-orders?id=${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: editForm.status,
            customer: editForm.customer,
            items: editForm.items,
            shippingCost: Number(editForm.shippingCost || 0),
            shippingCompany: editForm.shippingCompany,
            paymentMethod: editForm.paymentMethod,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تعذر حفظ التعديلات.");
      }

      setIsEditing(false);
      setSuccess("تم حفظ تعديلات الطلب بنجاح.");
      await loadOrder();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء حفظ الطلب.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (status) => {
    if (!order || status === order.status) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = await getToken();

      const response = await fetch(
        `/api/admin-orders?id=${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تعذر تحديث حالة الطلب.");
      }

      // استلام الطلب المحدث بما فيه سجل الحالات الجديد
      if (data.order) {
        setOrder(data.order);
      } else {
        await loadOrder();
      }

      setEditForm((current) => (current ? { ...current, status } : current));
      setSuccess("تم تحديث حالة الطلب وإضافة التغيير إلى السجل.");
    } catch (err) {
      setError(err.message || "تعذر تحديث حالة الطلب.");
    } finally {
      setSaving(false);
    }
  };

  const deleteOrder = async () => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذا الطلب نهائيًا؟ لا يمكن التراجع عن هذه العملية.",
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      const token = await getToken();

      const response = await fetch(
        `/api/admin-orders?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "تعذر حذف الطلب.");
      }

      navigate("/admin/orders", {
        replace: true,
        state: { message: "تم حذف الطلب بنجاح." },
      });
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء حذف الطلب.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-[#536057]">
        <FaSyncAlt className="animate-spin" />
        جاري تحميل تفاصيل الطلب...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl p-6 text-center">
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-8">
          <FaReceipt className="mx-auto mb-4 text-4xl text-[#C5A45E]" />
          <h2 className="mb-3 text-xl font-bold text-[#10251C]">
            الطلب غير موجود
          </h2>
          <p className="mb-6 text-sm text-red-600">
            {error || "تعذر العثور على الطلب."}
          </p>
          <button
            onClick={() => navigate("/admin/orders")}
            className="rounded-xl bg-[#10251C] px-5 py-3 text-sm font-bold text-white"
          >
            العودة إلى الطلبات
          </button>
        </div>
      </div>
    );
  }

  const customer = isEditing
    ? editForm.customer
    : {
        ...EMPTY_CUSTOMER,
        ...(order.customer || {}),
      };

  const orderNumber = order.orderNumber || order.number || order.id || id;

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/admin/orders")}
            className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#68746B] transition hover:text-[#A98A49]"
          >
            <FaArrowRight />
            العودة إلى الطلبات
          </button>

          <h1 className="text-2xl font-bold text-[#10251C]">
            تفاصيل الطلب #{orderNumber}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <FaClock />
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setIsEditing(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-[#10251C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1B382A]"
              >
                <FaEdit />
                تعديل الطلب
              </button>

              <button
                onClick={deleteOrder}
                disabled={deleting}
                className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <FaTrash />
                {deleting ? "جاري الحذف..." : "حذف الطلب"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={saveOrder}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#A98A49] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#8E7138] disabled:opacity-50"
              >
                <FaSave />
                {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>

              <button
                onClick={() => {
                  setIsEditing(false);
                  setError("");
                  loadOrder();
                }}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                <FaTimes />
                إلغاء
              </button>
            </>
          )}
        </div>
      </div>

      {(error || success) && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5">
          <p className="mb-2 text-sm text-gray-500">حالة الطلب</p>
          {isEditing ? (
            <select
              value={editForm.status}
              onChange={(event) =>
                setEditForm((current) => ({
                  ...current,
                  status: event.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#DED8CC] p-3 text-sm outline-none focus:border-[#A98A49]"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-2 text-sm font-bold ${
                  STATUS_STYLES[order.status] || "bg-gray-100 text-gray-700"
                }`}
              >
                {STATUS_OPTIONS.find((status) => status.value === order.status)
                  ?.label ||
                  order.status ||
                  "غير محدد"}
              </span>
              <select
                value={order.status || "pending"}
                onChange={(event) => updateStatus(event.target.value)}
                disabled={saving}
                className="max-w-full rounded-lg border border-[#DED8CC] bg-white p-2 text-xs outline-none"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status.value} value={status.value}>
                    تغيير إلى: {status.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5">
          <p className="mb-2 text-sm text-gray-500">عدد المنتجات</p>
          <p className="text-2xl font-bold text-[#10251C]">
            {items.reduce((sum, item) => sum + getItemQuantity(item), 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5">
          <p className="mb-2 text-sm text-gray-500">إجمالي الطلب</p>
          <p className="text-2xl font-bold text-[#A98A49]">
            {formatPrice(isEditing ? total : (order.total ?? total))}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="معلومات العميل" icon={<FaUser />}>
          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="اسم العميل"
                value={customer.name}
                onChange={(value) => updateCustomer("name", value)}
              />
              <Field
                label="رمز الهاتف"
                value={customer.phoneCountryCode}
                onChange={(value) => updateCustomer("phoneCountryCode", value)}
              />
              <Field
                label="رقم الهاتف"
                value={customer.phone}
                onChange={(value) => updateCustomer("phone", value)}
              />
              <Field
                label="دولة التوصيل"
                value={customer.countryName || ""}
                onChange={(value) => updateCustomer("countryName", value)}
              />
              <Field
                label="رمز الدولة"
                value={customer.countryCode}
                onChange={(value) => updateCustomer("countryCode", value)}
              />
              <Field
                label="المدينة"
                value={customer.city}
                onChange={(value) => updateCustomer("city", value)}
              />
              <Field
                label="الحي"
                value={customer.neighborhood}
                onChange={(value) => updateCustomer("neighborhood", value)}
              />
              <Field
                label="العنوان المختصر"
                value={customer.shortAddress || customer.address}
                onChange={(value) => {
                  updateCustomer("shortAddress", value);
                  updateCustomer("address", value);
                }}
              />
              <div className="sm:col-span-2">
                <Field
                  label="ملاحظات التوصيل"
                  value={customer.deliveryNotes || customer.notes}
                  onChange={(value) => {
                    updateCustomer("deliveryNotes", value);
                    updateCustomer("notes", value);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoItem label="اسم العميل" value={customer.name} />
              <InfoItem
                label="رقم الهاتف"
                value={`${customer.phoneCountryCode || ""} ${customer.phone || ""}`}
              />
              <InfoItem
                label="دولة التوصيل"
                value={customer.countryName || customer.country}
              />
              <InfoItem label="المدينة" value={customer.city} />
              <InfoItem label="الحي" value={customer.neighborhood} />
              <InfoItem
                label="العنوان"
                value={customer.shortAddress || customer.address}
              />
              <div className="sm:col-span-2">
                <InfoItem
                  label="ملاحظات التوصيل"
                  value={customer.deliveryNotes || customer.notes}
                />
              </div>
            </div>
          )}
        </Section>

        <Section title="معلومات الشحن والدفع" icon={<FaTruck />}>
          {isEditing ? (
            <div className="space-y-4">
              <Field
                label="شركة الشحن"
                value={
                  typeof editForm.shippingCompany === "object"
                    ? editForm.shippingCompany?.name || ""
                    : editForm.shippingCompany || ""
                }
                onChange={(value) =>
                  setEditForm((current) => ({
                    ...current,
                    shippingCompany:
                      typeof current.shippingCompany === "object" &&
                      current.shippingCompany !== null
                        ? {
                            ...current.shippingCompany,
                            name: value,
                          }
                        : value,
                  }))
                }
              />
              <Field
                label="تكلفة الشحن"
                type="number"
                value={editForm.shippingCost}
                onChange={(value) =>
                  setEditForm((current) => ({
                    ...current,
                    shippingCost: value,
                  }))
                }
              />
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#536057]">
                  طريقة الدفع
                </span>
                <select
                  value={editForm.paymentMethod}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      paymentMethod: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#DED8CC] p-3 text-sm outline-none focus:border-[#A98A49]"
                >
                  <option value="cod">الدفع عند الاستلام</option>
                  <option value="paid">مدفوع</option>
                  <option value="الدفع عند الاستلام">الدفع عند الاستلام</option>
                  <option value="مدفوع">مدفوع</option>
                </select>
              </label>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoItem label="شركة الشحن" value={order.shippingCompany} />

              <InfoItem label="خيار التوصيل" value={order.shippingOption} />

              <InfoItem
                label="مدة التوصيل المتوقعة"
                value={order.shippingOption?.estimatedDelivery}
              />

              <InfoItem
                label="تكلفة الشحن"
                value={formatPrice(order.shippingCost)}
              />

              <InfoItem label="طريقة الدفع" value={order.paymentMethod} />

              <InfoItem
                label="تاريخ الطلب"
                value={formatDate(order.createdAt)}
              />
            </div>
          )}
        </Section>
      </div>

      <Section
        title="منتجات الطلب"
        icon={<FaBoxOpen />}
        action={
          isEditing && (
            <button
              onClick={() => setShowProductPicker(true)}
              className="flex items-center gap-2 rounded-lg bg-[#10251C] px-3 py-2 text-xs font-bold text-white hover:bg-[#1B382A]"
            >
              <FaPlus />
              إضافة من المنتجات
            </button>
          )
        }
      >
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={`${item.productId || item.name}-${index}`}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-[#EEE8DE] p-3"
            >
              {getItemImage(item) ? (
                <img
                  src={getItemImage(item)}
                  alt={getItemName(item)}
                  className="h-16 w-16 rounded-lg border border-[#EEE8DE] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#A98A49]">
                  <FaBoxOpen className="text-xl" />
                </div>
              )}

              <div className="min-w-[130px] flex-1">
                <p className="font-bold text-[#263329]">{getItemName(item)}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {item.isCustom ? "منتج مخصص" : "منتج من المتجر"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {isEditing ? (
                  <>
                    <label className="block">
                      <span className="mb-1 block text-xs text-gray-500">
                        السعر
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(event) =>
                          updateItem(index, "price", event.target.value)
                        }
                        className="w-24 rounded-lg border border-[#DED8CC] p-2 text-sm"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs text-gray-500">
                        الكمية
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            updateItem(
                              index,
                              "quantity",
                              Math.max(1, getItemQuantity(item) - 1),
                            )
                          }
                          className="rounded-lg border p-2 text-gray-600"
                        >
                          <FaMinus className="text-xs" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(index, "quantity", event.target.value)
                          }
                          className="w-14 rounded-lg border border-[#DED8CC] p-2 text-center text-sm"
                        />
                        <button
                          onClick={() =>
                            updateItem(
                              index,
                              "quantity",
                              getItemQuantity(item) + 1,
                            )
                          }
                          className="rounded-lg border p-2 text-gray-600"
                        >
                          <FaPlus className="text-xs" />
                        </button>
                      </div>
                    </label>

                    <button
                      onClick={() => removeItem(index)}
                      className="mt-5 rounded-lg p-2 text-red-500 hover:bg-red-50"
                      title="حذف المنتج من الطلب"
                    >
                      <FaTrash />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-left">
                      <p className="text-xs text-gray-500">السعر</p>
                      <p className="font-semibold text-[#263329]">
                        {formatPrice(getItemPrice(item))}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-500">الكمية</p>
                      <p className="font-semibold text-[#263329]">
                        {getItemQuantity(item)}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-500">الإجمالي</p>
                      <p className="font-bold text-[#A98A49]">
                        {formatPrice(
                          getItemPrice(item) * getItemQuantity(item),
                        )}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-500">
              لا توجد منتجات في هذا الطلب.
            </p>
          )}
        </div>

        {isEditing && (
          <div className="mt-6 rounded-xl border border-dashed border-[#C5A45E] bg-[#FAF8F3] p-4">
            <h3 className="mb-4 font-bold text-[#10251C]">
              إضافة منتج مخصص لهذا الطلب
            </h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <Field
                  label="اسم المنتج"
                  value={customProduct.name}
                  onChange={(value) =>
                    setCustomProduct((current) => ({
                      ...current,
                      name: value,
                    }))
                  }
                  placeholder="اسم المنتج المخصص"
                />
              </div>
              <Field
                label="السعر"
                type="number"
                value={customProduct.price}
                onChange={(value) =>
                  setCustomProduct((current) => ({
                    ...current,
                    price: value,
                  }))
                }
                placeholder="0"
              />
              <Field
                label="الكمية"
                type="number"
                value={customProduct.quantity}
                onChange={(value) =>
                  setCustomProduct((current) => ({
                    ...current,
                    quantity: value,
                  }))
                }
              />
            </div>
            <button
              onClick={addCustomProduct}
              className="mt-4 flex items-center gap-2 rounded-xl bg-[#A98A49] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8E7138]"
            >
              <FaPlus />
              إضافة المنتج المخصص
            </button>
          </div>
        )}
      </Section>

      <Section title="ملخص الفاتورة" icon={<FaReceipt />}>
        <div className="mx-auto max-w-xl space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">مجموع المنتجات</span>
            <span className="font-semibold text-[#263329]">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">الشحن</span>
            <span className="font-semibold text-[#263329]">
              {formatPrice(shippingCost)}
            </span>
          </div>

          <div className="border-t border-dashed border-[#DED8CC] pt-4">
            <div className="flex justify-between">
              <span className="font-bold text-[#10251C]">الإجمالي النهائي</span>
              <span className="text-xl font-bold text-[#A98A49]">
                {formatPrice(total)}
              </span>
            </div>
          </div>
        </div>
      </Section>

      <Section title="سجل حالات الطلب" icon={<FaClock />}>
        {(() => {
          const history = Array.isArray(order.statusHistory)
            ? order.statusHistory
            : [];

          const timeline =
            history.length > 0
              ? history
              : [
                  {
                    status: order.status || "pending",
                    changedAt: order.createdAt,
                    initial: true,
                  },
                ];

          return (
            <div className="relative space-y-0">
              {timeline.map((entry, index) => {
                const statusInfo = STATUS_OPTIONS.find(
                  (item) => item.value === entry.status,
                );

                const isLatest = index === timeline.length - 1;

                const statusColor =
                  entry.status === "completed"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : entry.status === "cancelled"
                      ? "border-red-500 bg-red-50 text-red-700"
                      : entry.status === "shipped"
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : entry.status === "processing"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-amber-500 bg-amber-50 text-amber-700";

                return (
                  <div
                    key={`${entry.status}-${index}`}
                    className="relative flex gap-4 pb-6 last:pb-0"
                  >
                    {index !== timeline.length - 1 && (
                      <span className="absolute right-[15px] top-9 h-[calc(100%-1.5rem)] w-px bg-[#E8E1D5]" />
                    )}

                    <div
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${statusColor}`}
                    >
                      <span className="h-2 w-2 rounded-full bg-current" />
                    </div>

                    <div className="min-w-0 flex-1 rounded-xl border border-[#EEE8DE] bg-[#FAF8F3] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            STATUS_STYLES[entry.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {statusInfo?.label ||
                            entry.status ||
                            "حالة غير معروفة"}
                        </span>

                        {isLatest && (
                          <span className="text-xs font-semibold text-[#A98A49]">
                            الحالة الحالية
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-sm font-semibold text-[#263329]">
                        {entry.initial
                          ? "تم إنشاء الطلب بهذه الحالة"
                          : `تم تغيير الحالة${
                              entry.previousStatus
                                ? ` من ${
                                    STATUS_OPTIONS.find(
                                      (item) =>
                                        item.value === entry.previousStatus,
                                    )?.label || entry.previousStatus
                                  }`
                                : ""
                            }`}
                      </p>

                      <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <FaClock className="shrink-0" />
                        {formatDate(entry.changedAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        <div className="mt-5 grid gap-3 border-t border-[#EEE8DE] pt-5 sm:grid-cols-2">
          <InfoItem
            label="تاريخ إنشاء الطلب"
            value={formatDate(order.createdAt)}
          />
          <InfoItem label="آخر تحديث" value={formatDate(order.updatedAt)} />
        </div>
      </Section>

      {showProductPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowProductPicker(false);
            }
          }}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <h3 className="font-bold text-[#10251C]">إضافة منتج من المتجر</h3>
              <button
                onClick={() => setShowProductPicker(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FaTimes />
              </button>
            </div>

            <div className="border-b p-4">
              <div className="relative">
                <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="ابحث باسم المنتج أو رمز SKU..."
                  className="w-full rounded-xl border border-[#DED8CC] py-3 pl-3 pr-10 text-sm outline-none focus:border-[#A98A49]"
                />
              </div>
            </div>

            <div className="max-h-[55vh] space-y-2 overflow-y-auto p-4">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => addCatalogProduct(product)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#EEE8DE] p-3 text-right transition hover:border-[#C5A45E] hover:bg-[#FAF8F3]"
                >
                  {getItemImage(product) ? (
                    <img
                      src={getItemImage(product)}
                      alt={product.name}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#F5F0E7] text-[#A98A49]">
                      <FaBoxOpen />
                    </div>
                  )}

                  <div className="flex-1">
                    <p className="font-semibold text-[#263329]">
                      {product.name || product.title}
                    </p>
                    <p className="mt-1 text-sm text-[#A98A49]">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <FaPlus className="text-[#A98A49]" />
                </button>
              ))}

              {filteredProducts.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-500">
                  لم يتم العثور على منتجات مطابقة.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
