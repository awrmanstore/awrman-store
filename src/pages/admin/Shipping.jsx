import { useEffect, useRef, useState } from "react";
import {
  FaTruck,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaUpload,
  FaStar,
  FaCheckCircle,
  FaPowerOff,
  FaClock,
  FaMoneyBillWave,
  FaImage,
} from "react-icons/fa";

import { auth } from "../../lib/firebase";
import { uploadProductImage } from "../../services/cloudinaryService";

const API_ENDPOINT = "/api/admin-shipping";

const EMPTY_OPTION = {
  id: "",
  name: "",
  fee: "",
  estimatedDelivery: "",
  description: "",
  active: true,
};

const EMPTY_COMPANY = {
  id: "",
  name: "",
  logo: "",
  active: true,
  isDefault: false,
  options: [],
};

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatFee(value) {
  return `${Number(value || 0).toLocaleString("ar-SA")} ر.س`;
}

export default function Shipping() {
  const [companies, setCompanies] = useState([]);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("0");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [companyForm, setCompanyForm] = useState(EMPTY_COMPANY);

  const [optionDraft, setOptionDraft] = useState(EMPTY_OPTION);
  const [editingOptionId, setEditingOptionId] = useState(null);

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // جلب إعدادات الشحن
  useEffect(() => {
    let isMounted = true;

    async function loadShipping() {
      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error("يجب تسجيل الدخول إلى لوحة الإدارة أولًا.");
        }

        const token = await user.getIdToken();

        const response = await fetch(API_ENDPOINT, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "تعذر تحميل إعدادات الشحن.");
        }

        if (isMounted) {
          setCompanies(data.shipping?.companies || []);
          setFreeShippingThreshold(
            String(data.shipping?.freeShippingThreshold ?? 0),
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "حدث خطأ أثناء تحميل شركات الشحن.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadShipping();

    return () => {
      isMounted = false;
    };
  }, []);

  function showMessage(message, type = "success") {
    if (type === "error") {
      setError(message);
      setSuccess("");
    } else {
      setSuccess(message);
      setError("");
    }

    window.setTimeout(() => {
      setError("");
      setSuccess("");
    }, 4000);
  }

  // الشركة الافتراضية وأول خيار توصيل مفعّل فيها
  const defaultCompany = companies.find(
    (company) => company.isDefault && company.active,
  );

  const officialShippingOption = defaultCompany?.options?.find(
    (option) => option.active !== false,
  );

  const officialShippingFee = officialShippingOption
    ? Number(officialShippingOption.fee || 0)
    : null;

  function openNewCompany() {
    setEditingId(null);
    setCompanyForm({
      ...EMPTY_COMPANY,
      options: [],
    });
    setOptionDraft({ ...EMPTY_OPTION });
    setEditingOptionId(null);
    setShowEditor(true);
  }

  function openEditCompany(company) {
    setEditingId(company.id);

    setCompanyForm({
      ...company,
      options: (company.options || []).map((option) => ({
        ...option,
      })),
    });

    setOptionDraft({ ...EMPTY_OPTION });
    setEditingOptionId(null);
    setShowEditor(true);
  }

  function closeEditor() {
    if (uploading) return;

    setShowEditor(false);
    setEditingId(null);
    setCompanyForm(EMPTY_COMPANY);
    setOptionDraft(EMPTY_OPTION);
    setEditingOptionId(null);
  }

  function updateCompanyField(field, value) {
    setCompanyForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // رفع شعار الشركة
  async function handleLogoUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const uploadedImage = await uploadProductImage(file);

      setCompanyForm((previous) => ({
        ...previous,
        logo: uploadedImage.url,
      }));

      showMessage("تم رفع شعار الشركة بنجاح.");
    } catch (err) {
      showMessage(err.message || "تعذر رفع صورة الشركة.", "error");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  // تجهيز خيار الشحن للإضافة أو التعديل
  function updateOptionField(field, value) {
    setOptionDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetOptionForm() {
    setOptionDraft({ ...EMPTY_OPTION });
    setEditingOptionId(null);
  }

  function handleOptionSubmit(event) {
    event.preventDefault();

    const name = optionDraft.name.trim();
    const fee = Number(optionDraft.fee);

    if (!name) {
      showMessage("يرجى إدخال اسم خيار الشحن.", "error");
      return;
    }

    if (optionDraft.fee === "" || !Number.isFinite(fee) || fee < 0) {
      showMessage("يرجى إدخال رسوم شحن صحيحة.", "error");
      return;
    }

    const option = {
      ...optionDraft,
      id: editingOptionId || generateId(),
      name,
      fee,
      estimatedDelivery: optionDraft.estimatedDelivery.trim(),
      description: optionDraft.description.trim(),
      active: optionDraft.active !== false,
    };

    setCompanyForm((previous) => {
      const options = [...previous.options];

      if (editingOptionId) {
        const index = options.findIndex((item) => item.id === editingOptionId);

        if (index !== -1) {
          options[index] = option;
        }
      } else {
        options.push(option);
      }

      return {
        ...previous,
        options,
      };
    });

    resetOptionForm();
  }

  function editOption(option) {
    setEditingOptionId(option.id);

    setOptionDraft({
      ...option,
      fee: String(option.fee),
    });
  }

  function removeOption(optionId) {
    setCompanyForm((previous) => ({
      ...previous,
      options: previous.options.filter((option) => option.id !== optionId),
    }));

    if (editingOptionId === optionId) {
      resetOptionForm();
    }
  }

  // حفظ الشركة في القائمة المحلية
  function handleCompanySubmit(event) {
    event.preventDefault();

    const name = companyForm.name.trim();

    if (!name) {
      showMessage("يرجى إدخال اسم شركة الشحن.", "error");
      return;
    }

    if (!companyForm.logo) {
      showMessage("يرجى رفع شعار شركة الشحن.", "error");
      return;
    }

    if (!companyForm.options.length) {
      showMessage("أضف خيار شحن واحدًا على الأقل للشركة.", "error");
      return;
    }

    const companyId = editingId || generateId();

    const isFirstCompany = !editingId && companies.length === 0;

    const updatedCompany = {
      ...companyForm,
      id: companyId,
      name,
      active: companyForm.active !== false,
      isDefault: companyForm.isDefault || isFirstCompany,
      options: companyForm.options,
    };

    setCompanies((previous) => {
      let updated = editingId
        ? previous.map((company) =>
            company.id === editingId ? updatedCompany : company,
          )
        : [...previous, updatedCompany];

      if (updatedCompany.isDefault) {
        updated = updated.map((company) => ({
          ...company,
          isDefault: company.id === companyId,
        }));
      }

      return updated;
    });

    closeEditor();
    showMessage(
      editingId
        ? "تم تحديث بيانات الشركة محليًا. اضغط حفظ التغييرات لاعتمادها."
        : "تمت إضافة الشركة محليًا. اضغط حفظ التغييرات لاعتمادها.",
    );
  }

  // تحديد الشركة الافتراضية
  function setDefaultCompany(companyId) {
    setCompanies((previous) =>
      previous.map((company) => ({
        ...company,
        isDefault: company.id === companyId,
      })),
    );

    showMessage("تم تغيير الشركة الافتراضية. احفظ التغييرات لاعتمادها.");
  }

  // تفعيل أو تعطيل الشركة
  function toggleCompany(companyId) {
    setCompanies((previous) => {
      const target = previous.find((company) => company.id === companyId);

      if (!target) return previous;

      if (target.active && target.isDefault) {
        showMessage(
          "لا يمكن تعطيل الشركة الافتراضية. اختر شركة افتراضية أخرى أولًا.",
          "error",
        );

        return previous;
      }

      return previous.map((company) =>
        company.id === companyId
          ? {
              ...company,
              active: !company.active,
            }
          : company,
      );
    });
  }

  // حذف شركة
  function deleteCompany(companyId) {
    const company = companies.find((item) => item.id === companyId);

    if (!company) return;

    if (!window.confirm(`هل تريد حذف شركة "${company.name}"؟`)) {
      return;
    }

    if (company.isDefault) {
      showMessage("اختر شركة افتراضية أخرى قبل حذف هذه الشركة.", "error");
      return;
    }

    setCompanies((previous) =>
      previous.filter((item) => item.id !== companyId),
    );

    showMessage(
      "تم حذف الشركة من القائمة المحلية. احفظ التغييرات لاعتماد الحذف.",
    );
  }

  // حفظ جميع إعدادات الشحن
  async function saveShippingSettings() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const threshold = Number(freeShippingThreshold);

      if (
        freeShippingThreshold === "" ||
        !Number.isFinite(threshold) ||
        threshold < 0 ||
        threshold > 10000000
      ) {
        throw new Error("يرجى إدخال حد شحن مجاني صحيح.");
      }

      const activeCompanies = companies.filter((company) => company.active);

      if (companies.length > 0 && activeCompanies.length === 0) {
        throw new Error("يجب تفعيل شركة شحن واحدة على الأقل.");
      }

      const defaultCompanies = companies.filter((company) => company.isDefault);

      if (activeCompanies.length > 0 && defaultCompanies.length !== 1) {
        throw new Error("يجب تحديد شركة شحن افتراضية واحدة.");
      }

      if (defaultCompanies.length === 1 && !defaultCompanies[0].active) {
        throw new Error("الشركة الافتراضية يجب أن تكون مفعّلة.");
      }

      for (const company of companies) {
        if (!company.name?.trim() || !company.logo) {
          throw new Error("توجد شركة بدون اسم أو شعار.");
        }

        if (!company.options?.length) {
          throw new Error(
            `أضف خيار شحن واحدًا على الأقل لشركة ${company.name}.`,
          );
        }
      }

      const user = auth.currentUser;

      if (!user) {
        throw new Error("يجب تسجيل الدخول إلى لوحة الإدارة أولًا.");
      }

      const token = await user.getIdToken();

      const response = await fetch(API_ENDPOINT, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shipping: {
            companies,
            freeShippingThreshold: threshold,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تعذر حفظ إعدادات الشحن.");
      }

      setCompanies(data.shipping?.companies || companies);
      setFreeShippingThreshold(
        String(data.shipping?.freeShippingThreshold ?? threshold),
      );

      showMessage(data.message || "تم حفظ إعدادات الشحن بنجاح.");
    } catch (err) {
      showMessage(err.message || "حدث خطأ أثناء حفظ إعدادات الشحن.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#C5A45E] border-t-transparent" />
          <p className="mt-4 text-sm text-[#10251C]/70">
            جاري تحميل إعدادات الشحن...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6 pb-10">
      {/* عنوان الصفحة */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10251C] text-[#C5A45E]">
              <FaTruck size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#10251C]">شركات الشحن</h1>
              <p className="mt-1 text-sm text-gray-500">
                إدارة شركات الشحن وخيارات التوصيل والرسوم.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={openNewCompany}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10251C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1B382A]"
          >
            <FaPlus />
            إضافة شركة شحن
          </button>

          <button
            type="button"
            onClick={saveShippingSettings}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C5A45E] px-5 py-3 text-sm font-bold text-[#10251C] transition hover:bg-[#D7BC82] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaSave />
            {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
          </button>
        </div>
      </div>

      {/* رسائل التنبيه */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <FaTimes />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <FaCheckCircle />
          {success}
        </div>
      )}

      {/* إعدادات السعر الرسمي والشحن المجاني */}
      <div className="rounded-2xl border border-[#EDE5D8] bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#10251C]">
            <FaMoneyBillWave className="text-[#C5A45E]" />
            إعدادات رسوم الشحن
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            تحديد رسوم الشحن الافتراضية والحد الأدنى للحصول على شحن مجاني.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* السعر الرسمي */}
          <div className="rounded-xl border border-[#EDE5D8] bg-[#F9F7F2] p-4">
            <label className="mb-2 block text-sm font-bold text-[#10251C]">
              السعر الرسمي للشحن
            </label>

            <div className="flex min-h-12 items-center justify-between rounded-lg border border-[#E5DED2] bg-white px-4 py-3">
              <span className="text-xl font-bold text-[#10251C]">
                {officialShippingFee !== null
                  ? formatFee(officialShippingFee)
                  : "غير محدد"}
              </span>

              <FaTruck className="text-xl text-[#C5A45E]" />
            </div>

            <p className="mt-2 text-xs leading-6 text-gray-500">
              يُحدد تلقائيًا من أول خيار توصيل مفعّل في الشركة الافتراضية.
              لتغيير السعر، عدّل رسوم ذلك الخيار من بطاقة الشركة.
            </p>

            {defaultCompany && officialShippingOption && (
              <p className="mt-2 text-xs font-bold text-[#947333]">
                {defaultCompany.name} - {officialShippingOption.name}
              </p>
            )}
          </div>

          {/* حد الشحن المجاني */}
          <div className="rounded-xl border border-[#EDE5D8] bg-[#F9F7F2] p-4">
            <label
              htmlFor="freeShippingThreshold"
              className="mb-2 block text-sm font-bold text-[#10251C]"
            >
              حد الشحن المجاني (ريال)
            </label>

            <input
              id="freeShippingThreshold"
              type="number"
              min="0"
              max="10000000"
              step="0.01"
              value={freeShippingThreshold}
              onChange={(event) => setFreeShippingThreshold(event.target.value)}
              placeholder="مثال: 300"
              className="w-full rounded-lg border border-[#E5DED2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C5A45E]"
            />

            <p className="mt-2 text-xs leading-6 text-gray-500">
              عندما يصل مجموع المنتجات إلى هذا المبلغ أو يتجاوزه، يصبح الشحن
              مجانيًا لجميع شركات الشحن وخيارات التوصيل.
            </p>

            <p className="mt-2 text-xs font-bold text-[#947333]">
              {Number(freeShippingThreshold) > 0
                ? `الشحن مجاني للطلبات التي تبلغ ${formatFee(freeShippingThreshold)} أو أكثر.`
                : "الشحن المجاني غير مفعّل حاليًا."}
            </p>
          </div>
        </div>
      </div>

      {/* إحصائيات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EDE5D8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">إجمالي الشركات</p>
              <p className="mt-2 text-3xl font-bold text-[#10251C]">
                {companies.length}
              </p>
            </div>
            <FaTruck className="text-3xl text-[#C5A45E]" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE5D8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">الشركات المفعّلة</p>
              <p className="mt-2 text-3xl font-bold text-[#10251C]">
                {companies.filter((company) => company.active).length}
              </p>
            </div>
            <FaCheckCircle className="text-3xl text-green-600" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#EDE5D8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">خيارات الشحن</p>
              <p className="mt-2 text-3xl font-bold text-[#10251C]">
                {companies.reduce(
                  (total, company) => total + (company.options?.length || 0),
                  0,
                )}
              </p>
            </div>
            <FaMoneyBillWave className="text-3xl text-[#C5A45E]" />
          </div>
        </div>
      </div>

      {/* قائمة الشركات */}
      {companies.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#D7BC82] bg-white px-5 py-16 text-center">
          <FaTruck className="mx-auto text-5xl text-[#C5A45E]" />

          <h2 className="mt-5 text-lg font-bold text-[#10251C]">
            لا توجد شركات شحن حتى الآن
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            ابدأ بإضافة شركة الشحن الأولى وإعداد خيارات التوصيل الخاصة بها.
          </p>

          <button
            type="button"
            onClick={openNewCompany}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#10251C] px-6 py-3 text-sm font-bold text-white hover:bg-[#1B382A]"
          >
            <FaPlus />
            إضافة أول شركة
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {companies.map((company) => (
            <div
              key={company.id}
              className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                company.isDefault ? "border-[#C5A45E]" : "border-[#EDE5D8]"
              }`}
            >
              <div className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#EDE5D8] bg-[#F5F0E7]">
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt={company.name}
                          className="h-full w-full object-contain p-2"
                        />
                      ) : (
                        <FaImage className="text-3xl text-gray-400" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-[#10251C]">
                        {company.name}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {company.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F0E7] px-3 py-1 text-xs font-bold text-[#947333]">
                            <FaStar />
                            الشركة الافتراضية
                          </span>
                        )}

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            company.active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {company.active ? "مفعّلة" : "معطّلة"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditCompany(company)}
                      title="تعديل الشركة"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F0E7] text-[#10251C] transition hover:bg-[#EDE5D8]"
                    >
                      <FaEdit />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompany(company.id)}
                      title={company.active ? "تعطيل الشركة" : "تفعيل الشركة"}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                        company.active
                          ? "bg-orange-50 text-orange-600 hover:bg-orange-100"
                          : "bg-green-50 text-green-600 hover:bg-green-100"
                      }`}
                    >
                      <FaPowerOff />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteCompany(company.id)}
                      title="حذف الشركة"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>

                {/* خيارات التوصيل */}
                <div className="mt-6 border-t border-[#EDE5D8] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-bold text-[#10251C]">خيارات التوصيل</h4>

                    <span className="text-xs text-gray-500">
                      {company.options?.length || 0} خيارات
                    </span>
                  </div>

                  {company.options?.length ? (
                    <div className="space-y-3">
                      {company.options.map((option) => (
                        <div
                          key={option.id}
                          className="flex flex-col justify-between gap-3 rounded-xl bg-[#F9F7F2] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[#10251C]">
                                {option.name}
                              </span>

                              <span
                                className={`rounded-full px-2 py-1 text-[11px] ${
                                  option.active
                                    ? "bg-green-50 text-green-700"
                                    : "bg-gray-200 text-gray-600"
                                }`}
                              >
                                {option.active ? "مفعّل" : "معطّل"}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <FaMoneyBillWave />
                                {formatFee(option.fee)}
                              </span>

                              {option.estimatedDelivery && (
                                <span className="flex items-center gap-1">
                                  <FaClock />
                                  {option.estimatedDelivery}
                                </span>
                              )}
                            </div>

                            {option.description && (
                              <p className="mt-2 text-xs text-gray-500">
                                {option.description}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCompany(company)}
                              className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#10251C] shadow-sm hover:bg-[#EDE5D8]"
                            >
                              تعديل
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-[#F9F7F2] p-4 text-center text-sm text-gray-500">
                      لا توجد خيارات توصيل لهذه الشركة.
                    </p>
                  )}
                </div>

                {!company.isDefault && company.active && (
                  <button
                    type="button"
                    onClick={() => setDefaultCompany(company.id)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D7BC82] py-3 text-sm font-bold text-[#947333] transition hover:bg-[#F5F0E7]"
                  >
                    <FaStar />
                    تعيين كشركة افتراضية
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة إضافة وتعديل الشركة */}
      {showEditor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#10251C] px-5 py-4 text-white">
              <h2 className="text-lg font-bold">
                {editingId ? "تعديل شركة الشحن" : "إضافة شركة شحن جديدة"}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                disabled={uploading}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20 disabled:opacity-50"
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleCompanySubmit}
              className="max-h-[80vh] space-y-6 overflow-y-auto p-5"
            >
              {/* اسم الشركة */}
              <div>
                <label className="mb-2 block text-sm font-bold text-[#10251C]">
                  اسم شركة الشحن
                </label>

                <input
                  type="text"
                  value={companyForm.name}
                  onChange={(event) =>
                    updateCompanyField("name", event.target.value)
                  }
                  placeholder="مثال: شركة أرامكس"
                  required
                  maxLength={150}
                  className="w-full rounded-xl border border-[#E5DED2] px-4 py-3 text-sm outline-none transition focus:border-[#C5A45E]"
                />
              </div>

              {/* شعار الشركة */}
              <div>
                <label className="mb-2 block text-sm font-bold text-[#10251C]">
                  شعار الشركة
                </label>

                <div className="flex flex-col gap-4 rounded-xl border border-dashed border-[#D7BC82] bg-[#F9F7F2] p-4 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5DED2] bg-white">
                    {companyForm.logo ? (
                      <img
                        src={companyForm.logo}
                        alt="شعار شركة الشحن"
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <FaImage className="text-3xl text-gray-300" />
                    )}
                  </div>

                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#10251C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1B382A] disabled:opacity-50"
                    >
                      <FaUpload />
                      {uploading ? "جاري رفع الصورة..." : "اختيار شعار"}
                    </button>

                    <p className="mt-2 text-xs text-gray-500">
                      الحد الأقصى لحجم الصورة 5 ميجابايت.
                    </p>
                  </div>
                </div>
              </div>

              {/* حالة الشركة */}
              <div className="flex flex-wrap gap-5 rounded-xl bg-[#F9F7F2] p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#10251C]">
                  <input
                    type="checkbox"
                    checked={companyForm.active}
                    onChange={(event) =>
                      updateCompanyField("active", event.target.checked)
                    }
                    className="h-4 w-4 accent-[#10251C]"
                  />
                  الشركة مفعّلة
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#10251C]">
                  <input
                    type="checkbox"
                    checked={companyForm.isDefault}
                    onChange={(event) =>
                      updateCompanyField("isDefault", event.target.checked)
                    }
                    disabled={!companyForm.active}
                    className="h-4 w-4 accent-[#10251C]"
                  />
                  الشركة الافتراضية
                </label>
              </div>

              {/* خيارات الشحن */}
              <div className="border-t border-[#EDE5D8] pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#10251C]">خيارات التوصيل</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      أضف طرق التوصيل ورسوم كل طريقة.
                    </p>
                  </div>

                  <span className="rounded-full bg-[#F5F0E7] px-3 py-1 text-xs font-bold text-[#947333]">
                    {companyForm.options.length} خيارات
                  </span>
                </div>

                <div className="space-y-3 rounded-xl border border-[#EDE5D8] p-4">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-[#10251C]">
                      اسم خيار التوصيل
                    </label>

                    <input
                      type="text"
                      value={optionDraft.name}
                      onChange={(event) =>
                        updateOptionField("name", event.target.value)
                      }
                      placeholder="مثال: التوصيل العادي"
                      maxLength={150}
                      className="w-full rounded-lg border border-[#E5DED2] px-3 py-2.5 text-sm outline-none focus:border-[#C5A45E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#10251C]">
                        رسوم الشحن (ريال)
                      </label>

                      <input
                        type="number"
                        min="0"
                        max="100000"
                        step="0.01"
                        value={optionDraft.fee}
                        onChange={(event) =>
                          updateOptionField("fee", event.target.value)
                        }
                        placeholder="مثال: 25"
                        className="w-full rounded-lg border border-[#E5DED2] px-3 py-2.5 text-sm outline-none focus:border-[#C5A45E]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#10251C]">
                        مدة التوصيل المتوقعة
                      </label>

                      <input
                        type="text"
                        value={optionDraft.estimatedDelivery}
                        onChange={(event) =>
                          updateOptionField(
                            "estimatedDelivery",
                            event.target.value,
                          )
                        }
                        placeholder="مثال: 2 - 4 أيام"
                        maxLength={150}
                        className="w-full rounded-lg border border-[#E5DED2] px-3 py-2.5 text-sm outline-none focus:border-[#C5A45E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-[#10251C]">
                      وصف إضافي (اختياري)
                    </label>

                    <textarea
                      value={optionDraft.description}
                      onChange={(event) =>
                        updateOptionField("description", event.target.value)
                      }
                      placeholder="تفاصيل إضافية عن طريقة التوصيل..."
                      rows={2}
                      maxLength={500}
                      className="w-full resize-y rounded-lg border border-[#E5DED2] px-3 py-2.5 text-sm outline-none focus:border-[#C5A45E]"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[#10251C]">
                    <input
                      type="checkbox"
                      checked={optionDraft.active}
                      onChange={(event) =>
                        updateOptionField("active", event.target.checked)
                      }
                      className="h-4 w-4 accent-[#10251C]"
                    />
                    خيار التوصيل مفعّل
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleOptionSubmit}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#10251C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1B382A]"
                    >
                      <FaPlus />
                      {editingOptionId ? "تحديث الخيار" : "إضافة الخيار"}
                    </button>

                    {editingOptionId && (
                      <button
                        type="button"
                        onClick={resetOptionForm}
                        className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-200"
                      >
                        إلغاء التعديل
                      </button>
                    )}
                  </div>
                </div>

                {/* الخيارات المضافة */}
                {companyForm.options.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {companyForm.options.map((option) => (
                      <div
                        key={option.id}
                        className="flex flex-col justify-between gap-3 rounded-xl bg-[#F9F7F2] p-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-bold text-[#10251C]">
                            {option.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {formatFee(option.fee)}
                            {option.estimatedDelivery
                              ? ` • ${option.estimatedDelivery}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editOption(option)}
                            className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#10251C] shadow-sm hover:bg-[#EDE5D8]"
                          >
                            تعديل
                          </button>

                          <button
                            type="button"
                            onClick={() => removeOption(option.id)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* أزرار الحفظ */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#EDE5D8] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={uploading}
                  className="flex-1 rounded-xl border border-[#E5DED2] px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 rounded-xl bg-[#C5A45E] px-5 py-3 text-sm font-bold text-[#10251C] transition hover:bg-[#D7BC82] disabled:opacity-50"
                >
                  <FaSave className="ml-2 inline" />
                  {editingId ? "حفظ تعديل الشركة" : "إضافة الشركة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
