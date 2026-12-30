import { useCallback, useEffect, useState } from "react";
import {
  FaTags,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaImage,
  FaCheck,
  FaTimes,
  FaSyncAlt,
  FaEye,
  FaEyeSlash,
  FaUpload,
  FaLink,
  FaInfoCircle,
} from "react-icons/fa";

import { auth } from "../../lib/firebase";
import { uploadProductImage } from "../../services/cloudinaryService";

const EMPTY_FORM = {
  name: "",
  slug: "",
  english: "",
  description: "",
  count: "",
  image: "",
  active: true,
};

const inputClass =
  "w-full border border-[#E5DED1] bg-white px-4 py-3 text-sm text-[#263329] outline-none transition placeholder:text-[#A6A69D] focus:border-[#A98A49]";

function createSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [preview, setPreview] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // الحصول على رمز دخول المدير
  const getToken = useCallback(async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("انتهت جلسة الدخول. سجّل الدخول مجددًا.");
    }

    return currentUser.getIdToken();
  }, []);

  // تحميل التصنيفات
  const loadCategories = useCallback(async () => {
    try {
      const token = await getToken();

      setLoading(true);
      setError("");

      const response = await fetch("/api/admin-categories", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تحميل التصنيفات.");
      }

      setCategories(result.categories || []);
    } catch (loadError) {
      console.error("Load categories error:", loadError);
      setError(loadError.message || "حدث خطأ أثناء تحميل التصنيفات.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  // تحميل التصنيفات عند فتح الصفحة
  // تحميل التصنيفات عند فتح الصفحة
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialCategories() {
      try {
        const token = await getToken();

        const response = await fetch("/api/admin-categories", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
          throw new Error(result.message || "تعذر تحميل التصنيفات.");
        }

        if (!cancelled) {
          setCategories(result.categories || []);
        }
      } catch (loadError) {
        if (!cancelled) {
          console.error("Load categories error:", loadError);
          setError(loadError.message || "حدث خطأ أثناء تحميل التصنيفات.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialCategories();

    return () => {
      cancelled = true;
    };
  }, [getToken]);
  // تحديث حقل في النموذج
  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // فتح نافذة إضافة تصنيف
  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreview("");
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // فتح نافذة تعديل تصنيف
  function openEditModal(category) {
    setEditingId(category.id);

    setForm({
      name: category.name || category.title || "",
      slug: category.slug || "",
      english: category.english || "",
      description: category.description || "",
      count: category.count || "",
      image: category.image || "",
      active: category.active !== false,
    });

    setPreview(category.image || "");
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // إغلاق النافذة
  function closeModal() {
    if (saving || uploading) return;

    setShowModal(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreview("");
    setError("");
  }

  // رفع صورة التصنيف
  async function handleImageSelection(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("يرجى اختيار ملف صورة صالح.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
      return;
    }

    setUploading(true);
    setError("");

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      const uploaded = await uploadProductImage(file);

      setForm((current) => ({
        ...current,
        image: uploaded.url,
      }));

      setPreview(uploaded.url);
    } catch (uploadError) {
      console.error("Category image upload error:", uploadError);

      setPreview(form.image || "");
      setError(uploadError.message || "تعذر رفع الصورة.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
    }
  }

  // التحقق من بيانات التصنيف
  function validateForm() {
    if (!form.name.trim()) {
      return "يرجى إدخال اسم التصنيف.";
    }

    if (!createSlug(form.slug || form.name)) {
      return "رابط التصنيف غير صالح.";
    }

    if (!form.description.trim()) {
      return "يرجى إدخال وصف التصنيف.";
    }

    if (!form.image) {
      return "يرجى رفع صورة التصنيف.";
    }

    return "";
  }

  // إضافة أو تعديل تصنيف
  async function handleSubmit(event) {
    event.preventDefault();

    if (saving || uploading) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = await getToken();

      const payload = {
        ...form,
        name: form.name.trim(),
        slug: createSlug(form.slug || form.name),
        english: form.english.trim(),
        description: form.description.trim(),
        count: form.count.trim(),
      };

      const response = await fetch("/api/admin-categories", {
        method: editingId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId ? { ...payload, id: editingId } : payload,
        ),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر حفظ التصنيف.");
      }

      const wasEditing = Boolean(editingId);

      setShowModal(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setPreview("");

      setSuccess(
        wasEditing ? "تم تحديث التصنيف بنجاح." : "تمت إضافة التصنيف بنجاح.",
      );

      await loadCategories();
    } catch (saveError) {
      console.error("Save category error:", saveError);
      setError(saveError.message || "حدث خطأ أثناء حفظ التصنيف.");
    } finally {
      setSaving(false);
    }
  }

  // حذف تصنيف
  async function handleDelete(category) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف تصنيف "${category.name || category.title}"؟`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const token = await getToken();

      const response = await fetch(
        `/api/admin-categories?id=${encodeURIComponent(category.id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر حذف التصنيف.");
      }

      setSuccess("تم حذف التصنيف بنجاح.");
      await loadCategories();
    } catch (deleteError) {
      console.error("Delete category error:", deleteError);
      setError(deleteError.message || "حدث خطأ أثناء حذف التصنيف.");
    }
  }

  // إظهار أو إخفاء تصنيف
  async function toggleActive(category) {
    try {
      const token = await getToken();

      const response = await fetch("/api/admin-categories", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: category.id,
          name: category.name || category.title || "",
          slug: category.slug || "",
          english: category.english || "",
          description: category.description || "",
          count: category.count || "",
          image: category.image || "",
          active: category.active === false,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تغيير حالة التصنيف.");
      }

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, active: category.active === false }
            : item,
        ),
      );

      setSuccess("تم تحديث حالة التصنيف.");
    } catch (toggleError) {
      console.error("Toggle category error:", toggleError);
      setError(toggleError.message || "تعذر تغيير حالة التصنيف.");
    }
  }

  // البحث والتصفية
  const filteredCategories = categories.filter((category) => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return true;

    return [
      category.name,
      category.title,
      category.english,
      category.slug,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(searchValue),
    );
  });

  const activeCount = categories.filter(
    (category) => category.active !== false,
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <div dir="rtl" className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Amiri] text-3xl font-bold text-[#10251C]">
            التصنيفات
          </h1>

          <p className="mt-2 text-sm text-[#777D73]">
            إدارة تصنيفات متجر اورمان وتنظيم المنتجات.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#10251C] px-6 py-3 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#1B382A]"
        >
          <FaPlus />
          إضافة تصنيف جديد
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="flex items-center gap-2 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <FaCheck />
          {success}

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="mr-auto"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {error && !showModal && (
        <div className="flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <FaInfoCircle />
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            className="mr-auto"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">إجمالي التصنيفات</p>
              <p className="mt-2 text-2xl font-bold text-[#10251C]">
                {categories.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-xl text-[#A98A49]">
              <FaTags />
            </div>
          </div>
        </div>

        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">التصنيفات النشطة</p>
              <p className="mt-2 text-2xl font-bold text-green-700">
                {activeCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-green-50 text-xl text-green-700">
              <FaEye />
            </div>
          </div>
        </div>

        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">التصنيفات المخفية</p>
              <p className="mt-2 text-2xl font-bold text-red-600">
                {inactiveCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-red-50 text-xl text-red-600">
              <FaEyeSlash />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 border border-[#E8E0D3] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6A69D]" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث باسم التصنيف أو الرابط..."
            className={`${inputClass} pr-11`}
          />
        </div>

        <button
          type="button"
          onClick={loadCategories}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-[#E5DED1] px-5 py-3 text-sm text-[#10251C] transition hover:bg-[#F5F0E7] disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          تحديث
        </button>
      </div>

      {/* Categories Table */}
      <div className="overflow-hidden border border-[#E8E0D3] bg-white">
        <div className="flex items-center justify-between border-b border-[#E8E0D3] px-5 py-4">
          <h2 className="font-bold text-[#10251C]">قائمة التصنيفات</h2>

          <span className="text-xs text-[#777D73]">
            {filteredCategories.length} تصنيف
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-[#777D73]">
            <FaSyncAlt className="animate-spin text-[#A98A49]" />
            جارٍ تحميل التصنيفات...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <FaTags className="mb-4 text-4xl text-[#C9BFAE]" />

            <h3 className="font-bold text-[#10251C]">
              {search ? "لا توجد نتائج" : "لا توجد تصنيفات حتى الآن"}
            </h3>

            <p className="mt-2 text-sm text-[#777D73]">
              {search
                ? "جرّب البحث بكلمة أخرى."
                : "ابدأ بإضافة أول تصنيف لمتجر اورمان."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 flex items-center gap-2 bg-[#10251C] px-5 py-3 text-sm text-[#D7BC82]"
              >
                <FaPlus />
                إضافة تصنيف
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-right">
              <thead>
                <tr className="bg-[#F8F5EF] text-xs text-[#777D73]">
                  <th className="px-5 py-4 font-semibold">التصنيف</th>
                  <th className="px-5 py-4 font-semibold">الرابط</th>
                  <th className="px-5 py-4 font-semibold">الحالة</th>
                  <th className="px-5 py-4 font-semibold">الظهور</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    الإجراءات
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-t border-[#F0EBE2] transition hover:bg-[#FCFAF6]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name || category.title || ""}
                            className="h-14 w-14 shrink-0 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#F5F0E7] text-[#A98A49]">
                            <FaImage />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-[#10251C]">
                            {category.name || category.title || "بدون اسم"}
                          </p>

                          {category.english && (
                            <p className="mt-1 text-xs tracking-wider text-[#A98A49]">
                              {category.english}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777D73]">
                      <span dir="ltr" className="inline-block">
                        {category.slug || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {category.active !== false ? (
                        <span className="inline-flex items-center gap-1 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                          <FaCheck />
                          نشط
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                          <FaEyeSlash />
                          مخفي
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777D73]">
                      {category.count || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title={
                            category.active !== false
                              ? "إخفاء التصنيف"
                              : "تفعيل التصنيف"
                          }
                          onClick={() => toggleActive(category)}
                          className="flex h-9 w-9 items-center justify-center bg-[#F5F0E7] text-[#A98A49] transition hover:bg-[#EDE5D8]"
                        >
                          {category.active !== false ? (
                            <FaEyeSlash />
                          ) : (
                            <FaEye />
                          )}
                        </button>

                        <button
                          type="button"
                          title="تعديل التصنيف"
                          onClick={() => openEditModal(category)}
                          className="flex h-9 w-9 items-center justify-center bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          title="حذف التصنيف"
                          onClick={() => handleDelete(category)}
                          className="flex h-9 w-9 items-center justify-center bg-red-50 text-red-600 transition hover:bg-red-100"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E0D3] bg-white px-6 py-5">
              <div>
                <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                  {editingId ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
                </h2>

                <p className="mt-1 text-xs text-[#777D73]">
                  أدخل بيانات التصنيف وصورته.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving || uploading}
                className="flex h-9 w-9 items-center justify-center bg-[#F5F0E7] text-[#10251C]"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              {error && (
                <div className="flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <FaInfoCircle />
                  {error}
                </div>
              )}

              {/* Image */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-[#263329]">
                  صورة التصنيف <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col items-center gap-4 border border-dashed border-[#D8CDBB] bg-[#FCFAF6] p-5 sm:flex-row">
                  {preview ? (
                    <img
                      src={preview}
                      alt="معاينة صورة التصنيف"
                      className="h-32 w-32 object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center bg-[#F0EBE2] text-4xl text-[#A98A49]">
                      <FaImage />
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-right">
                    <p className="text-sm font-semibold text-[#10251C]">
                      اختر صورة مناسبة للتصنيف
                    </p>

                    <p className="mt-2 text-xs text-[#777D73]">
                      PNG أو JPG أو WEBP، بحد أقصى 5 ميجابايت.
                    </p>

                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-[#10251C] px-5 py-3 text-sm text-[#D7BC82] transition hover:bg-[#1B382A]">
                      <FaUpload />
                      {uploading ? "جارٍ رفع الصورة..." : "اختيار صورة"}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelection}
                        disabled={uploading || saving}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  اسم التصنيف <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => {
                    const name = event.target.value;

                    setForm((current) => ({
                      ...current,
                      name,
                      slug: current.slug ? current.slug : createSlug(name),
                    }));
                  }}
                  placeholder="مثال: العسل الطبيعي"
                  className={inputClass}
                />
              </div>

              {/* English */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  الاسم باللغة الإنجليزية
                </label>

                <input
                  type="text"
                  dir="ltr"
                  value={form.english}
                  onChange={(event) =>
                    updateField("english", event.target.value)
                  }
                  placeholder="NATURAL HONEY"
                  className={inputClass}
                />
              </div>

              {/* Slug */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#263329]">
                  <FaLink className="text-[#A98A49]" />
                  رابط التصنيف (SEO)
                  <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", createSlug(event.target.value))
                  }
                  placeholder="natural-honey"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777D73]">
                  رابط التصنيف المستخدم في تنظيم المنتجات.
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  وصف التصنيف <span className="text-red-500">*</span>
                </label>

                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="اكتب وصفًا مختصرًا للتصنيف..."
                  className={inputClass}
                />
              </div>

              {/* Count */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263329]">
                  النص التعريفي أسفل التصنيف
                </label>

                <input
                  type="text"
                  value={form.count}
                  onChange={(event) => updateField("count", event.target.value)}
                  placeholder="مثال: منتجات طبيعية"
                  className={inputClass}
                />
              </div>

              {/* Active */}
              <label className="flex cursor-pointer items-center justify-between border border-[#E8E0D3] bg-[#FCFAF6] p-4">
                <div>
                  <p className="text-sm font-semibold text-[#10251C]">
                    إظهار التصنيف في المتجر
                  </p>

                  <p className="mt-1 text-xs text-[#777D73]">
                    يمكنك إخفاء التصنيف دون حذفه.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    updateField("active", event.target.checked)
                  }
                  className="h-5 w-5 accent-[#10251C]"
                />
              </label>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#E8E0D3] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploading}
                  className="flex-1 border border-[#D8CDBB] px-5 py-3 text-sm font-semibold text-[#777D73] transition hover:bg-[#F5F0E7]"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="flex flex-1 items-center justify-center gap-2 bg-[#10251C] px-5 py-3 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#1B382A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <FaSyncAlt className="animate-spin" />
                      جارٍ الحفظ...
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      {editingId ? "حفظ التعديلات" : "إضافة التصنيف"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;
