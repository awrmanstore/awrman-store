import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShoppingBag,
  FaArrowLeft,
  FaMapMarkerAlt,
  FaUser,
  FaCreditCard,
  FaTruck,
  FaPhone,
  FaShieldAlt,
  FaCheck,
  FaLock,
  FaBoxOpen,
  FaChevronDown,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";
import { useCart } from "../../context/useCart";

const countries = [
  { code: "SA", name: "السعودية" },
  { code: "YE", name: "اليمن" },
  { code: "AE", name: "الإمارات" },
  { code: "KW", name: "الكويت" },
  { code: "QA", name: "قطر" },
  { code: "BH", name: "البحرين" },
  { code: "OM", name: "عُمان" },
];

const phoneCodes = [
  { code: "+966", name: "السعودية" },
  { code: "+967", name: "اليمن" },
  { code: "+971", name: "الإمارات" },
  { code: "+965", name: "الكويت" },
  { code: "+974", name: "قطر" },
  { code: "+973", name: "البحرين" },
  { code: "+968", name: "عُمان" },
  { code: "+20", name: "مصر" },
  { code: "+962", name: "الأردن" },
  { code: "+964", name: "العراق" },
  { code: "+961", name: "لبنان" },
  { code: "+963", name: "سوريا" },
  { code: "+90", name: "تركيا" },
  { code: "+1", name: "أمريكا" },
  { code: "+44", name: "بريطانيا" },
];

const STORAGE_KEY = "awrman-customer";

const emptyForm = {
  name: "",
  phoneCode: "+966",
  phone: "",
  country: "SA",
  city: "",
  neighborhood: "",
  address: "",
  notes: "",
};

const inputClass =
  "w-full rounded-xl border border-[#E5DED1] bg-[#FBF9F5] px-4 py-3 text-sm text-[#263329] outline-none transition placeholder:text-[#99968D] focus:border-[#A98A49] focus:bg-white focus:ring-2 focus:ring-[#C5A45E]/15 sm:py-3.5";

const labelClass =
  "mb-1.5 block text-xs font-bold text-[#263329] sm:mb-2 sm:text-sm";

function getSavedCustomer() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return emptyForm;

    const parsed = JSON.parse(saved);

    return {
      ...emptyForm,
      ...parsed,
      phoneCode: parsed.phoneCode || "+966",
    };
  } catch {
    return emptyForm;
  }
}

function AccordionSection({
  icon,
  title,
  description,
  defaultOpen = false,
  completed = false,
  children,
}) {
  return (
    <details
      open={defaultOpen}
      className="checkout-accordion group overflow-hidden rounded-2xl border border-[#E5DED1] bg-white shadow-sm transition-all duration-300"
    >
      <summary className="checkout-accordion-header relative flex cursor-pointer list-none items-center gap-3 overflow-hidden px-4 py-4 transition-all duration-300 sm:px-7 sm:py-5 [&::-webkit-details-marker]:hidden">
        <div className="absolute inset-0 bg-gradient-to-l from-[#F1EBDD] via-[#FBF9F5] to-white opacity-90 transition-opacity duration-300 group-open:opacity-100" />

        <div className="absolute right-0 top-0 h-full w-1 bg-[#C5A45E] opacity-50 transition-all duration-300 group-open:w-1.5 group-open:opacity-100" />

        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5DED1] bg-white text-[#A98A49] shadow-sm transition-all duration-300 group-open:border-[#C5A45E] group-open:bg-[#10251C] group-open:text-[#D7BC82] sm:h-11 sm:w-11">
          {icon}
        </div>

        <div className="relative min-w-0 flex-1">
          <h2 className="font-[Amiri] text-xl font-bold text-[#10251C] sm:text-2xl">
            {title}
          </h2>

          <p className="mt-0.5 text-[10px] text-[#777D73] sm:text-xs">
            {description}
          </p>

          {completed && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[9px] font-bold text-green-700 transition-all duration-300 sm:text-[10px]">
              <FaCheck size={9} />
              مكتمل
            </span>
          )}
        </div>

        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5DED1] bg-white text-[#A98A49] shadow-sm transition-all duration-500 group-open:rotate-180 group-open:border-[#10251C] group-open:bg-[#10251C] group-open:text-[#D7BC82]">
          <FaChevronDown size={11} />
        </div>
      </summary>

      <div className="checkout-accordion-content grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 ease-in-out group-open:grid-rows-[1fr] group-open:opacity-100">
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-[#EDE5D8]">{children}</div>
        </div>
      </div>
    </details>
  );
}

function Checkout() {
  const navigate = useNavigate();

  const { cartItems, cartCount, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState(getSavedCustomer);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [shippingSettings, setShippingSettings] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(true);
  const [shippingError, setShippingError] = useState(false);

  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (storageError) {
      console.error("تعذر حفظ بيانات العميل:", storageError);
    }
  }, [formData]);

  // تحميل شركات الشحن وخيارات التوصيل
  useEffect(() => {
    const controller = new AbortController();

    async function loadShippingSettings() {
      try {
        setShippingLoading(true);
        setShippingError(false);

        const response = await fetch("/api/shipping-options", {
          method: "GET",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("تعذر تحميل خيارات الشحن");
        }

        const result = await response.json();

        if (!result.success || !result.shipping) {
          throw new Error("بيانات الشحن غير متاحة");
        }

        const shipping = result.shipping;

        const companies = Array.isArray(shipping.companies)
          ? shipping.companies.filter(
              (company) =>
                company.id &&
                Array.isArray(company.options) &&
                company.options.length > 0,
            )
          : [];

        const normalizedShipping = {
          ...shipping,
          companies,
          freeShippingThreshold: Number(shipping.freeShippingThreshold || 0),
        };

        setShippingSettings(normalizedShipping);

        const defaultCompany =
          companies.find((company) => company.isDefault) || companies[0];

        if (defaultCompany) {
          setSelectedCompanyId(defaultCompany.id);
          setSelectedOptionId(defaultCompany.options[0].id);
        }
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          console.error("Checkout shipping error:", loadError);
          setShippingError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setShippingLoading(false);
        }
      }
    }

    loadShippingSettings();

    return () => controller.abort();
  }, []);

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("ar-SA")} ر.س`;

  const primaryButtonStyle = {
    backgroundColor: "#10251C",
    color: "#FFFFFF",
  };

  const shippingCompanies = shippingSettings?.companies || [];

  const selectedCompany =
    shippingCompanies.find((company) => company.id === selectedCompanyId) ||
    null;

  const selectedOption =
    selectedCompany?.options?.find(
      (option) => option.id === selectedOptionId,
    ) || null;

  const freeShippingThreshold = Number(
    shippingSettings?.freeShippingThreshold || 0,
  );

  const hasFreeShipping =
    freeShippingThreshold > 0 && cartTotal >= freeShippingThreshold;

  const selectedShippingFee = selectedOption
    ? Number(selectedOption.fee)
    : null;

  const shippingCost = hasFreeShipping
    ? 0
    : selectedShippingFee !== null && Number.isFinite(selectedShippingFee)
      ? selectedShippingFee
      : null;

  const totalWithShipping =
    shippingCost !== null ? cartTotal + shippingCost : null;

  const customerCompleted =
    Boolean(formData.name.trim()) &&
    Boolean(formData.phoneCode) &&
    Boolean(formData.phone.trim());

  const addressCompleted =
    Boolean(formData.country) &&
    Boolean(formData.city.trim()) &&
    Boolean(formData.neighborhood.trim()) &&
    Boolean(formData.address.trim());

  const shippingCompleted = Boolean(selectedCompany && selectedOption);

  const paymentCompleted = true;
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) setError("");
  }

  function handleCompanyChange(companyId) {
    const company = shippingCompanies.find((item) => item.id === companyId);

    setSelectedCompanyId(companyId);
    setSelectedOptionId(company?.options?.[0]?.id || "");

    if (error) setError("");
  }

  function handleOptionChange(optionId) {
    setSelectedOptionId(optionId);

    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;

    if (cartItems.length === 0) {
      setError("سلة المشتريات فارغة.");
      return;
    }

    if (!formData.name.trim()) {
      setError("يرجى إدخال الاسم الكامل.");
      return;
    }

    if (!formData.phoneCode) {
      setError("يرجى اختيار رمز الهاتف.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("يرجى إدخال رقم الهاتف.");
      return;
    }

    if (!formData.country) {
      setError("يرجى اختيار دولة التوصيل.");
      return;
    }

    if (!formData.city.trim()) {
      setError("يرجى إدخال المدينة.");
      return;
    }

    if (!formData.neighborhood.trim()) {
      setError("يرجى إدخال الحي.");
      return;
    }

    if (!formData.address.trim()) {
      setError("يرجى إدخال العنوان المختصر.");
      return;
    }

    if (shippingLoading) {
      setError("يرجى الانتظار حتى يتم تحميل خيارات الشحن.");
      return;
    }

    if (shippingError) {
      setError("تعذر تحميل خيارات الشحن. يرجى تحديث الصفحة والمحاولة مجددًا.");
      return;
    }

    if (!selectedCompany || !selectedOption) {
      setError("يرجى اختيار شركة الشحن وخيار التوصيل.");
      return;
    }

    const selectedCountry = countries.find(
      (country) => country.code === formData.country,
    );

    const orderPayload = {
      customer: {
        ...formData,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        phoneCountryCode: formData.phoneCode,
        countryName: selectedCountry?.name || "",
        fullPhone: `${formData.phoneCode}${formData.phone.trim()}`,
      },

      items: cartItems.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      })),

      shipping: {
        companyId: selectedCompany.id,
        optionId: selectedOption.id,
      },
    };

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.order) {
        throw new Error(
          result.message || "تعذر إنشاء الطلب، يرجى المحاولة مرة أخرى.",
        );
      }

      clearCart();

      navigate("/order-confirmation", {
        state: {
          order: result.order,
        },
      });
    } catch (submitError) {
      console.error("Checkout error:", submitError);

      setError(
        submitError.message ||
          "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#10251C] px-4 py-9 text-center sm:py-14 md:py-16">
        <div className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full border border-[#C5A45E]/15 sm:h-72 sm:w-72" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-[#C5A45E]/15 sm:h-80 sm:w-80" />

        <div className="relative z-10">
          <span className="mb-3 block text-[9px] tracking-[5px] text-[#D7BC82] sm:text-[10px]">
            AWRMAN STORE
          </span>

          <div className="mx-auto mb-3 h-px w-10 bg-[#C5A45E] sm:mb-5 sm:w-14" />

          <h1
            style={{ color: "#FFFFFF" }}
            className="font-[Amiri] text-3xl font-bold sm:text-4xl md:text-5xl"
          >
            إتمام الطلب
          </h1>

          <p className="mt-2 text-xs text-[#EDE5D8] sm:mt-4 sm:text-sm">
            أكمل بياناتك لنجهز طلبك بعناية
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-3 py-7 sm:px-5 sm:py-10 md:py-12 lg:px-8">
        {/* Checkout Steps */}
        <div className="mx-auto mb-8 flex max-w-xl items-center justify-center sm:mb-12">
          <Link to="/cart" className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82] sm:h-9 sm:w-9">
              <FaCheck size={11} />
            </span>

            <span className="text-[11px] font-medium text-[#777D73] sm:text-sm">
              السلة
            </span>
          </Link>

          <div className="mx-2 h-px flex-1 bg-[#C5A45E] sm:mx-5" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#10251C] bg-[#10251C] text-[#D7BC82] sm:h-9 sm:w-9">
              <FaUser size={11} />
            </span>

            <span className="text-[11px] font-bold text-[#10251C] sm:text-sm">
              التوصيل
            </span>
          </div>

          <div className="mx-2 h-px flex-1 bg-[#D8CBB7] sm:mx-5" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8CBB7] bg-white text-[10px] text-[#A98A49] sm:h-9 sm:w-9 sm:text-xs">
              03
            </span>

            <span className="text-[10px] text-[#777D73] sm:text-sm">
              التأكيد
            </span>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#E5DED1] bg-white text-center shadow-sm sm:rounded-3xl">
            <div className="px-5 py-12 sm:px-10 sm:py-16">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F0E7] sm:h-24 sm:w-24">
                <FaBoxOpen className="text-3xl text-[#A98A49]" />
              </div>

              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C] sm:text-3xl">
                سلة المشتريات فارغة
              </h2>

              <p className="mt-3 text-xs leading-7 text-[#626B62] sm:text-sm">
                أضف المنتجات التي ترغب بها أولًا، ثم عد إلى هنا لإكمال طلبك.
              </p>

              <Link
                to="/products"
                style={primaryButtonStyle}
                className="mx-auto mt-6 inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-7 py-3 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:text-sm"
              >
                اكتشف المنتجات
                <FaArrowLeft className="text-[#D7BC82]" />
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid items-start gap-5 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_390px] lg:gap-8"
          >
            <div className="space-y-4 sm:space-y-6">
              {/* Customer Information */}
              <AccordionSection
                icon={<FaUser size={15} />}
                title="معلومات العميل"
                description="أدخل معلومات التواصل الخاصة بك"
                defaultOpen
                completed={customerCompleted}
              >
                <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-7">
                  <div className="sm:col-span-2">
                    <label htmlFor="customer-name" className={labelClass}>
                      الاسم الكامل
                    </label>

                    <input
                      id="customer-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="أدخل اسمك الكامل"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone-code" className={labelClass}>
                      رمز الدولة للهاتف
                    </label>

                    <select
                      id="phone-code"
                      name="phoneCode"
                      value={formData.phoneCode}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {phoneCodes.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.name} ({item.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="customer-phone" className={labelClass}>
                      رقم الهاتف
                    </label>

                    <div className="relative">
                      <FaPhone className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#A98A49]" />

                      <input
                        id="customer-phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel-national"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="أدخل رقم الهاتف"
                        className={`${inputClass} pr-10`}
                      />
                    </div>

                    <p className="mt-2 text-[10px] text-[#777D73]">
                      الرقم الكامل: {formData.phoneCode} {formData.phone}
                    </p>
                  </div>
                </div>
              </AccordionSection>

              {/* Delivery Address */}
              <AccordionSection
                icon={<FaMapMarkerAlt size={15} />}
                title="عنوان التوصيل"
                description="أين ترغب في استلام طلبك؟"
                completed={addressCompleted}
              >
                <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-7">
                  <div>
                    <label htmlFor="delivery-country" className={labelClass}>
                      دولة التوصيل
                    </label>

                    <select
                      id="delivery-country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">اختر الدولة</option>

                      {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="delivery-city" className={labelClass}>
                      المدينة
                    </label>

                    <input
                      id="delivery-city"
                      name="city"
                      type="text"
                      autoComplete="address-level2"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="اسم المدينة"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="delivery-district" className={labelClass}>
                      الحي
                    </label>

                    <input
                      id="delivery-district"
                      name="neighborhood"
                      type="text"
                      value={formData.neighborhood}
                      onChange={handleChange}
                      placeholder="اسم الحي"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="delivery-address" className={labelClass}>
                      العنوان المختصر
                    </label>

                    <input
                      id="delivery-address"
                      name="address"
                      type="text"
                      autoComplete="street-address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="الشارع أو أقرب معلم"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="delivery-notes" className={labelClass}>
                      ملاحظات التوصيل
                      <span className="mr-1 font-normal text-[#99968D]">
                        (اختياري)
                      </span>
                    </label>

                    <textarea
                      id="delivery-notes"
                      name="notes"
                      rows={3}
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="أي تفاصيل إضافية تساعدنا في توصيل طلبك"
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </AccordionSection>

              {/* Shipping Company and Options */}
              <AccordionSection
                icon={<FaTruck size={15} />}
                title="شركة الشحن والتوصيل"
                description="اختر الشركة وطريقة التوصيل المناسبة"
                completed={shippingCompleted}
              >
                <div className="space-y-5 p-4 sm:p-7">
                  {shippingLoading ? (
                    <div className="rounded-xl bg-[#FBF9F5] px-4 py-6 text-center text-xs text-[#777D73]">
                      جارٍ تحميل شركات الشحن...
                    </div>
                  ) : shippingError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-xs leading-6 text-red-700">
                      تعذر تحميل شركات الشحن. يرجى تحديث الصفحة والمحاولة
                      مجددًا.
                    </div>
                  ) : shippingCompanies.length === 0 ? (
                    <div className="rounded-xl border border-[#E5DED1] bg-[#FBF9F5] px-4 py-4 text-xs leading-6 text-[#777D73]">
                      لا توجد خيارات شحن متاحة حاليًا. يرجى التواصل مع المتجر.
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className={labelClass}>اختر شركة الشحن</p>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {shippingCompanies.map((company) => {
                            const isSelected = selectedCompanyId === company.id;

                            return (
                              <button
                                key={company.id}
                                type="button"
                                onClick={() => handleCompanyChange(company.id)}
                                aria-pressed={isSelected}
                                className={`relative flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-3 text-center transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                                  isSelected
                                    ? "border-[#10251C] bg-[#F5F0E7] shadow-sm"
                                    : "border-[#E5DED1] bg-white hover:border-[#C5A45E]"
                                }`}
                              >
                                {isSelected && (
                                  <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#10251C] text-[#D7BC82]">
                                    <FaCheck size={10} />
                                  </span>
                                )}

                                <div
                                  className={`flex h-14 w-16 items-center justify-center overflow-hidden rounded-xl p-2 ${
                                    isSelected ? "bg-white" : "bg-[#FBF9F5]"
                                  }`}
                                >
                                  {company.logo ? (
                                    <img
                                      src={company.logo}
                                      alt={company.name}
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  ) : (
                                    <FaTruck
                                      size={27}
                                      className={
                                        isSelected
                                          ? "text-[#10251C]"
                                          : "text-[#A98A49]"
                                      }
                                    />
                                  )}
                                </div>

                                <div className="w-full">
                                  <p
                                    className={`text-xs font-bold leading-5 ${
                                      isSelected
                                        ? "text-[#10251C]"
                                        : "text-[#263329]"
                                    }`}
                                  >
                                    {company.name}
                                  </p>

                                  {company.isDefault && (
                                    <span className="mt-1 inline-block rounded-full bg-[#EDE5D8] px-2 py-1 text-[9px] font-semibold text-[#8C713D]">
                                      الشركة الافتراضية
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {selectedCompany && (
                        <div className="rounded-xl border border-[#EDE5D8] bg-[#FBF9F5] p-3 sm:p-4">
                          <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#A98A49]">
                              <FaTruck size={16} />
                            </div>

                            <div>
                              <p className="text-xs font-bold text-[#10251C]">
                                {selectedCompany.name}
                              </p>

                              <p className="mt-1 text-[10px] text-[#777D73]">
                                اختر طريقة التوصيل المناسبة
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className={labelClass}>خيارات التوصيل</p>

                            <div className="space-y-3">
                              {selectedCompany.options.map((option) => {
                                const isSelected =
                                  selectedOptionId === option.id;

                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() =>
                                      handleOptionChange(option.id)
                                    }
                                    aria-pressed={isSelected}
                                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-3 text-right transition sm:p-4 ${
                                      isSelected
                                        ? "border-[#10251C] bg-white shadow-sm"
                                        : "border-[#E5DED1] bg-white hover:border-[#C5A45E]"
                                    }`}
                                  >
                                    <span
                                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                        isSelected
                                          ? "border-[#10251C] bg-[#10251C] text-[#D7BC82]"
                                          : "border-[#D8CBB7] bg-white text-transparent"
                                      }`}
                                    >
                                      <FaCheck size={10} />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs font-bold text-[#10251C] sm:text-sm">
                                        {option.name}
                                      </p>

                                      {option.estimatedDelivery && (
                                        <p className="mt-1 text-[10px] text-[#777D73]">
                                          مدة التوصيل:{" "}
                                          {option.estimatedDelivery}
                                        </p>
                                      )}

                                      {option.description && (
                                        <p className="mt-1 text-[10px] leading-5 text-[#777D73]">
                                          {option.description}
                                        </p>
                                      )}
                                    </div>

                                    <div className="shrink-0 text-left">
                                      {hasFreeShipping ? (
                                        <>
                                          <span className="block text-xs font-bold text-green-700">
                                            مجاني
                                          </span>
                                          <span className="text-[10px] text-[#99968D] line-through">
                                            {formatPrice(option.fee)}
                                          </span>
                                        </>
                                      ) : (
                                        <span className="text-xs font-bold text-[#A98A49]">
                                          {formatPrice(option.fee)}
                                        </span>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {hasFreeShipping && (
                        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                          <p className="text-xs font-semibold leading-6 text-green-800">
                            تهانينا! حصل طلبك على الشحن المجاني، ويشمل جميع
                            شركات الشحن وخيارات التوصيل.
                          </p>
                        </div>
                      )}

                      {!hasFreeShipping && freeShippingThreshold > 0 && (
                        <div className="rounded-xl border border-[#E5DED1] bg-[#FBF9F5] px-4 py-3">
                          <p className="text-[10px] leading-6 text-[#526054] sm:text-xs">
                            أضف منتجات بقيمة{" "}
                            <strong className="text-[#10251C]">
                              {formatPrice(
                                Math.max(0, freeShippingThreshold - cartTotal),
                              )}
                            </strong>{" "}
                            إضافية لتحصل على شحن مجاني لجميع الخيارات.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </AccordionSection>

              {/* Payment Method */}
              <AccordionSection
                icon={<FaCreditCard size={15} />}
                title="طريقة الدفع"
                description="طريقة الدفع المتاحة حاليًا"
                completed={paymentCompleted}
              >
                <div className="p-4 sm:p-7">
                  <div className="flex items-center gap-3 rounded-xl border border-[#C5A45E] bg-[#FBF9F5] p-3.5 sm:gap-4 sm:p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#A98A49] sm:h-12 sm:w-12">
                      <FaTruck size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#10251C] sm:text-base">
                        الدفع عند الاستلام
                      </p>

                      <p className="mt-1 text-[10px] text-[#626B62] sm:text-xs">
                        ادفع قيمة طلبك عند وصوله إليك
                      </p>
                    </div>

                    <FaCheck className="text-sm text-[#A98A49]" />
                  </div>
                </div>
              </AccordionSection>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3 rounded-xl border border-[#E5DED1] bg-[#FBF9F5] px-4 py-3.5">
                <FaShieldAlt className="shrink-0 text-lg text-[#A98A49]" />

                <p className="text-[10px] leading-6 text-[#626B62] sm:text-xs">
                  نحرص على التعامل مع بياناتك بعناية واستخدامها لتجهيز طلبك
                  وتوصيله.
                </p>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="overflow-hidden rounded-2xl border border-[#E5DED1] bg-white shadow-sm lg:sticky lg:top-5">
              <div className="bg-[#10251C] px-4 py-4 sm:px-6 sm:py-6">
                <span className="text-[9px] font-semibold tracking-[3px] text-[#D7BC82] sm:text-[10px] sm:tracking-[4px]">
                  ORDER SUMMARY
                </span>

                <h2
                  style={{ color: "#FFFFFF" }}
                  className="mt-1 font-[Amiri] text-xl font-bold sm:mt-2 sm:text-2xl"
                >
                  ملخص طلبك
                </h2>

                <p className="mt-1 text-[10px] text-[#EDE5D8] sm:text-xs">
                  راجع مشترياتك قبل التأكيد
                </p>
              </div>

              <div className="p-4 sm:p-6">
                <Link
                  to="/cart"
                  className="mb-4 flex items-center justify-between rounded-xl bg-[#FBF9F5] p-3 transition hover:bg-[#F5F0E7] sm:mb-5 sm:p-4"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#A98A49] sm:h-11 sm:w-11">
                      <FaShoppingBag size={14} />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#10251C] sm:text-sm">
                        منتجات السلة
                      </p>

                      <p className="mt-0.5 text-[10px] text-[#777D73]">
                        {cartCount} قطعة
                      </p>
                    </div>
                  </div>

                  <FaArrowLeft className="text-xs text-[#A98A49]" />
                </Link>

                <div className="max-h-64 space-y-3 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F5F0E7]">
                        <img
                          src={
                            item.image ||
                            item.images?.[0] ||
                            "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=300&q=80"
                          }
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />

                        <span className="absolute left-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#10251C] px-1 text-[9px] font-bold text-white">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-xs font-bold text-[#263329]">
                          {item.name}
                        </p>

                        <p className="mt-1 text-[10px] text-[#777D73]">
                          {formatPrice(item.price)} للقطعة
                        </p>
                      </div>

                      <span className="shrink-0 text-xs font-bold text-[#10251C]">
                        {formatPrice(Number(item.price || 0) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-5 border-t border-dashed border-[#DCCFBC]" />

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#626B62]">عدد القطع</span>

                    <span className="font-bold text-[#10251C]">
                      {cartCount}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#626B62]">المجموع الفرعي</span>

                    <span className="font-bold text-[#10251C]">
                      {formatPrice(cartTotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#626B62]">شركة الشحن</span>

                    <span className="max-w-[60%] text-left text-[10px] font-semibold text-[#10251C] sm:text-xs">
                      {selectedCompany?.name || "لم يتم الاختيار"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#626B62]">طريقة التوصيل</span>

                    <span className="max-w-[60%] text-left text-[10px] font-semibold text-[#10251C] sm:text-xs">
                      {selectedOption?.name || "لم يتم الاختيار"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#626B62]">رسوم التوصيل</span>

                    <span className="text-[10px] font-bold text-[#A98A49] sm:text-xs">
                      {shippingLoading
                        ? "جارٍ التحميل..."
                        : shippingCost !== null
                          ? hasFreeShipping
                            ? "مجاني"
                            : formatPrice(shippingCost)
                          : "غير متاح"}
                    </span>
                  </div>
                </div>

                <div className="my-5 border-t border-[#EDE5D8]" />

                <div className="flex items-center justify-between gap-3">
                  <span className="font-[Amiri] text-lg font-bold text-[#10251C] sm:text-xl">
                    الإجمالي
                  </span>

                  <div className="text-left">
                    <span className="block text-xl font-bold text-[#A98A49] sm:text-2xl">
                      {totalWithShipping !== null
                        ? formatPrice(totalWithShipping)
                        : "—"}
                    </span>

                    <span className="text-[9px] text-[#777D73] sm:text-[10px]">
                      {totalWithShipping !== null
                        ? "شامل رسوم التوصيل"
                        : "بانتظار اختيار الشحن"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    shippingLoading ||
                    shippingError ||
                    !selectedCompany ||
                    !selectedOption
                  }
                  style={primaryButtonStyle}
                  className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-full px-4 py-3 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 sm:mt-7 sm:min-h-14 sm:text-sm"
                >
                  {isSubmitting ? "جارٍ تسجيل الطلب..." : "تأكيد الطلب"}

                  {!isSubmitting && <FaArrowLeft className="text-[#D7BC82]" />}
                </button>

                <p className="mt-3 text-center text-[10px] leading-6 text-[#777D73]">
                  سيتم تسجيل طلبك في النظام بعد تأكيد العملية بنجاح.
                </p>

                <div className="mt-5 flex items-center gap-3 border-t border-[#EDE5D8] pt-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A98A49]">
                    <FaLock size={13} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#10251C]">
                      الدفع عند الاستلام
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#777D73]">
                      ادفع عند استلام طلبك
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </form>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}

export default Checkout;
