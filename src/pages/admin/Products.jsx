import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaBoxOpen,
  FaSearch,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaEyeSlash,
  FaSyncAlt,
  FaTimes,
  FaImages,
  FaTag,
  FaCoins,
  FaGlobe,
  FaLink,
  FaCheckCircle,
  FaInfoCircle,
  FaLeaf,
  FaCloudUploadAlt,
  FaBold,
  FaItalic,
  FaUnderline,
  FaListUl,
  FaListOl,
  FaCode,
  FaAlignRight,
  FaArrowUp,
  FaArrowDown,
  FaStar,
  FaUndo,
} from "react-icons/fa";

import { auth } from "../../lib/firebase";
import { getProducts } from "../../services/productService";
import { uploadProductImage } from "../../services/cloudinaryService";

const EMPTY_FORM = {
  name: "",
  category: "",
  categoryId: "",
  description: "",
  badge: "",
  price: "",
  oldPrice: "",
  stock: "",
  sku: "",
  rating: "5",
  active: true,
  seoTitle: "",
  seoSlug: "",
  seoDescription: "",
};

const inputClass =
  "w-full border border-[#E8E0D3] bg-[#FDFCFA] px-4 py-3 text-sm text-[#263329] outline-none transition placeholder:text-[#B0B0A8] focus:border-[#C5A45E] focus:bg-white";

function createSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\u0600-\u06FFa-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function FormSection({ icon: Icon, title, description, children }) {
  return (
    <section className="border border-[#E8E0D3] bg-white">
      <div className="flex items-center gap-3 border-b border-[#F0EBE2] px-5 py-4 md:px-6">
        <div className="flex h-10 w-10 items-center justify-center bg-[#F5F0E7] text-[#A98A49]">
          <Icon size={17} />
        </div>

        <div>
          <h3 className="font-[Amiri] text-lg font-bold text-[#10251C]">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs text-[#898D84]">{description}</p>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5 md:p-6">{children}</div>
    </section>
  );
}

function Field({ label, required, hint, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-semibold text-[#263329]">
        {label}
        {required && <span className="mr-1 text-red-500">*</span>}
      </label>

      {children}

      {hint && <p className="mt-2 text-xs leading-6 text-[#92958D]">{hint}</p>}
    </div>
  );
}

function DescriptionEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const [htmlMode, setHtmlMode] = useState(false);
  const [htmlValue, setHtmlValue] = useState(value || "");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value || "";
    }
    // تهيئة المحرر عند تركيبه فقط.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function runCommand(command, commandValue = null) {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    onChange(editorRef.current?.innerHTML || "");
  }

  function changeHeading(value) {
    if (!value) return;

    editorRef.current?.focus();
    document.execCommand("formatBlock", false, value);
    onChange(editorRef.current?.innerHTML || "");
  }

  function toggleHtmlMode() {
    if (!htmlMode) {
      const currentHtml = editorRef.current?.innerHTML || "";
      setHtmlValue(currentHtml);
      setHtmlMode(true);
    } else {
      onChange(htmlValue);

      if (editorRef.current) {
        editorRef.current.innerHTML = htmlValue;
      }

      setHtmlMode(false);
    }
  }

  const toolbarButton =
    "flex h-9 min-w-9 items-center justify-center border border-[#E8E0D3] bg-white px-2 text-[#526052] transition hover:border-[#C5A45E] hover:bg-[#F5F0E7]";

  return (
    <div className="border border-[#E8E0D3] bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E0D3] bg-[#F8F5EF] p-3">
        {!htmlMode && (
          <>
            <select
              defaultValue="P"
              onChange={(event) => changeHeading(event.target.value)}
              className="h-9 border border-[#E8E0D3] bg-white px-2 text-xs text-[#263329] outline-none"
              title="نوع العنوان"
            >
              <option value="P">فقرة</option>
              <option value="H2">عنوان كبير</option>
              <option value="H3">عنوان متوسط</option>
              <option value="H4">عنوان صغير</option>
            </select>

            <button
              type="button"
              title="غامق"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("bold")}
              className={toolbarButton}
            >
              <FaBold />
            </button>

            <button
              type="button"
              title="مائل"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("italic")}
              className={toolbarButton}
            >
              <FaItalic />
            </button>

            <button
              type="button"
              title="تسطير"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("underline")}
              className={toolbarButton}
            >
              <FaUnderline />
            </button>

            <button
              type="button"
              title="قائمة نقطية"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("insertUnorderedList")}
              className={toolbarButton}
            >
              <FaListUl />
            </button>

            <button
              type="button"
              title="قائمة رقمية"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("insertOrderedList")}
              className={toolbarButton}
            >
              <FaListOl />
            </button>

            <button
              type="button"
              title="محاذاة لليمين"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("justifyRight")}
              className={toolbarButton}
            >
              <FaAlignRight />
            </button>

            <button
              type="button"
              title="تراجع"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runCommand("undo")}
              className={toolbarButton}
            >
              <FaUndo />
            </button>

            <label
              className="flex h-9 cursor-pointer items-center gap-2 border border-[#E8E0D3] bg-white px-2 text-xs text-[#526052]"
              title="لون النص"
            >
              <span>لون النص</span>
              <input
                type="color"
                defaultValue="#263329"
                onChange={(event) =>
                  runCommand("foreColor", event.target.value)
                }
                className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>

            <label
              className="flex h-9 cursor-pointer items-center gap-2 border border-[#E8E0D3] bg-white px-2 text-xs text-[#526052]"
              title="لون الخلفية"
            >
              <span>الخلفية</span>
              <input
                type="color"
                defaultValue="#F5F0E7"
                onChange={(event) =>
                  runCommand("hiliteColor", event.target.value)
                }
                className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </>
        )}

        <button
          type="button"
          onClick={toggleHtmlMode}
          className={`flex h-9 items-center gap-2 border px-3 text-xs font-semibold transition ${
            htmlMode
              ? "border-[#10251C] bg-[#10251C] text-[#D7BC82]"
              : "border-[#D8CBAF] bg-white text-[#10251C] hover:bg-[#F5F0E7]"
          }`}
        >
          <FaCode />
          {htmlMode ? "العودة للمحرر" : "تحرير HTML"}
        </button>

        <button
          type="button"
          onClick={() => setShowPreview((current) => !current)}
          className="flex h-9 items-center gap-2 border border-[#E8E0D3] bg-white px-3 text-xs text-[#526052] hover:bg-[#F5F0E7]"
        >
          <FaEye />
          {showPreview ? "إخفاء المعاينة" : "معاينة"}
        </button>
      </div>

      {htmlMode ? (
        <textarea
          value={htmlValue}
          onChange={(event) => {
            setHtmlValue(event.target.value);
            onChange(event.target.value);
          }}
          spellCheck={false}
          dir="ltr"
          rows={13}
          placeholder="<h2>عنوان المنتج</h2><p>وصف المنتج هنا...</p>"
          className="w-full resize-y bg-[#FCFBF8] p-4 font-mono text-sm leading-7 text-[#263329] outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(event) => onChange(event.currentTarget.innerHTML)}
          onBlur={(event) => onChange(event.currentTarget.innerHTML)}
          dir="rtl"
          className="min-h-52 p-5 text-sm leading-8 text-[#263329] outline-none [&_h2]:my-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pr-7 [&_ol]:list-decimal [&_ol]:pr-7"
          data-placeholder="اكتب وصف المنتج هنا، ويمكنك تنسيق العناوين والألوان..."
        />
      )}

      {showPreview && (
        <div className="border-t border-[#E8E0D3] p-4">
          <p className="mb-3 text-xs font-bold text-[#A98A49]">
            معاينة وصف المنتج
          </p>

          <iframe
            title="معاينة وصف المنتج"
            sandbox=""
            srcDoc={`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body {
  font-family: Arial, sans-serif;
  color: #263329;
  line-height: 2;
  padding: 12px;
  overflow-wrap: anywhere;
}
img { max-width: 100%; height: auto; }
h2 { font-size: 24px; }
h3 { font-size: 20px; }
</style>
</head>
<body>${value || "<p>سيظهر وصف المنتج هنا.</p>"}</body>
</html>`}
            className="h-64 w-full border border-[#E8E0D3] bg-white"
          />
        </div>
      )}

      <div className="border-t border-[#F0EBE2] px-4 py-2 text-xs text-[#92958D]">
        يمكنك كتابة الوصف باستخدام المحرر أو إدراج HTML جاهز.
      </div>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedImages, setSelectedImages] = useState([]);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [showSeoPreview, setShowSeoPreview] = useState(true);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const imageInputRef = useRef(null);
  const previewUrlsRef = useRef(new Set());

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      console.error("Products loading error:", err);
      setError("تعذر تحميل المنتجات حاليًا.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadProducts]);

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
          throw new Error("يجب تسجيل الدخول أولًا.");
        }

        const token = await currentUser.getIdToken();

        const response = await fetch("/api/admin-categories", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "تعذر تحميل التصنيفات.");
        }

        if (!cancelled) {
          setCategories(
            (result.categories || []).filter(
              (category) => category.active !== false,
            ),
          );
        }
      } catch (err) {
        console.error("Categories loading error:", err);
        if (!cancelled) setFormError(err.message);
      } finally {
        if (!cancelled) setCategoriesLoading(false);
      }
    }

    const timer = setTimeout(fetchCategories, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!showAddModal) return;

    function handleEscape(event) {
      if (event.key === "Escape" && !saving) {
        setShowAddModal(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [showAddModal, saving]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  function createImagePreview(file) {
    const url = URL.createObjectURL(file);
    previewUrlsRef.current.add(url);
    return url;
  }

  function releaseImagePreview(url) {
    if (!url || !previewUrlsRef.current.has(url)) return;

    URL.revokeObjectURL(url);
    previewUrlsRef.current.delete(url);
  }

  function clearImagePreviews() {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current.clear();
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        product.name?.toLowerCase().includes(searchValue) ||
        product.category?.toLowerCase().includes(searchValue) ||
        product.id?.toLowerCase().includes(searchValue);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && product.active === true) ||
        (filter === "inactive" && product.active !== true);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const activeCount = products.filter(
    (product) => product.active === true,
  ).length;

  const inactiveCount = products.length - activeCount;

  function updateField(field, value) {
    setForm((current) => {
      const updated = { ...current, [field]: value };

      if (field === "name" && !current.seoSlug) {
        updated.seoSlug = createSlug(value);
      }

      if (field === "name" && !current.seoTitle) {
        updated.seoTitle = value;
      }

      return updated;
    });
  }

  function openAddModal() {
    clearImagePreviews();
    setEditingProductId(null);
    setForm(EMPTY_FORM);
    setSelectedImages([]);
    setFormError("");
    setSuccess("");
    setShowAddModal(true);
  }

  function openEditModal(product) {
    clearImagePreviews();

    const productImages =
      Array.isArray(product.imageDetails) && product.imageDetails.length
        ? product.imageDetails
        : (product.images?.length ? product.images : [product.image]).filter(
            Boolean,
          );

    const normalizedImages = productImages.map((image, index) => {
      const imageData = typeof image === "string" ? { url: image } : image;

      return {
        id: `existing-${product.id}-${index}`,
        file: null,
        url: imageData.url,
        localPreview: null,
        status: "done",
        uploaded: {
          url: imageData.url,
          public_id: imageData.public_id || "",
          width: imageData.width ?? null,
          height: imageData.height ?? null,
          format: imageData.format || "",
          bytes: imageData.bytes ?? null,
          alt: imageData.alt || "",
        },
        error: "",
      };
    });

    setEditingProductId(product.id);

    setForm({
      name: product.name || "",
      category: product.category || "",
      categoryId: product.categoryId || "",
      description: product.description || "",
      badge: product.badge || "",
      price: String(product.price ?? ""),
      oldPrice:
        product.oldPrice === null || product.oldPrice === undefined
          ? ""
          : String(product.oldPrice),
      stock: String(product.stock ?? 0),
      sku: product.sku || "",
      rating: String(product.rating ?? 5),
      active: product.active !== false,
      seoTitle: product.seoTitle || "",
      seoSlug: product.seoSlug || "",
      seoDescription: product.seoDescription || "",
    });

    setSelectedImages(normalizedImages);
    setFormError("");
    setSuccess("");
    setShowSeoPreview(true);
    setShowAddModal(true);
  }

  function closeAddModal() {
    if (saving) return;

    clearImagePreviews();
    setSelectedImages([]);
    setEditingProductId(null);
    setShowAddModal(false);
    setFormError("");
  }

  async function handleImageSelection(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    const remaining = 8 - selectedImages.length;

    if (remaining <= 0) {
      setFormError("وصلت إلى الحد الأقصى، وهو 8 صور.");
      return;
    }

    const validFiles = [];
    const errors = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        errors.push(`${file.name}: الملف ليس صورة.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        errors.push(`${file.name}: حجم الصورة يتجاوز 5 ميجابايت.`);
        continue;
      }

      validFiles.push(file);
    }

    const filesToUpload = validFiles.slice(0, remaining);

    if (validFiles.length > remaining) {
      errors.push(`يمكنك إضافة ${remaining} صور إضافية فقط.`);
    }

    if (!filesToUpload.length) {
      setFormError(errors.join(" "));
      return;
    }

    setFormError("");

    const newImages = filesToUpload.map((file) => {
      const preview = createImagePreview(file);

      return {
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        url: preview,
        localPreview: preview,
        status: "uploading",
        uploaded: null,
        error: "",
      };
    });

    setSelectedImages((current) => [...current, ...newImages]);

    await Promise.all(
      newImages.map(async (image) => {
        try {
          const uploaded = await uploadProductImage(image.file);

          setSelectedImages((current) =>
            current.map((item) =>
              item.id === image.id
                ? {
                    ...item,
                    url: uploaded.url,
                    uploaded,
                    status: "done",
                    error: "",
                  }
                : item,
            ),
          );
        } catch (uploadError) {
          console.error("Image upload error:", uploadError);

          setSelectedImages((current) =>
            current.map((item) =>
              item.id === image.id
                ? {
                    ...item,
                    status: "error",
                    error: uploadError.message || "تعذر رفع الصورة.",
                  }
                : item,
            ),
          );
        }
      }),
    );

    if (errors.length) {
      setFormError(errors.join(" "));
    }
  }

  function removeImage(index) {
    setSelectedImages((current) => {
      const image = current[index];

      if (image?.localPreview) {
        releaseImagePreview(image.localPreview);
      }

      return current.filter((_, imageIndex) => imageIndex !== index);
    });
  }

  function moveImage(index, direction) {
    setSelectedImages((current) => {
      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      const updated = [...current];
      [updated[index], updated[targetIndex]] = [
        updated[targetIndex],
        updated[index],
      ];

      return updated;
    });
  }

  function setMainImage(index) {
    setSelectedImages((current) => {
      const updated = [...current];
      const [selected] = updated.splice(index, 1);
      updated.unshift(selected);
      return updated;
    });
  }

  function validateForm() {
    if (!form.name.trim()) return "يرجى إدخال اسم المنتج.";
    if (!form.categoryId) return "يرجى اختيار تصنيف المنتج.";
    if (!form.description.trim()) return "يرجى إدخال وصف المنتج.";

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      return "يرجى إدخال سعر صحيح.";
    }

    if (
      form.oldPrice !== "" &&
      (!Number.isFinite(Number(form.oldPrice)) || Number(form.oldPrice) < 0)
    ) {
      return "السعر قبل الخصم غير صحيح.";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      return "يرجى إدخال كمية مخزون صحيحة.";
    }

    if (
      !Number.isFinite(Number(form.rating)) ||
      Number(form.rating) < 0 ||
      Number(form.rating) > 5
    ) {
      return "يرجى اختيار تقييم صحيح.";
    }

    if (!form.seoSlug.trim()) {
      return "يرجى إدخال رابط SEO.";
    }

    if (selectedImages.length === 0) {
      return "يرجى رفع صورة واحدة على الأقل للمنتج.";
    }

    if (selectedImages.some((image) => image.status === "uploading")) {
      return "انتظر حتى يكتمل رفع الصور.";
    }

    if (selectedImages.some((image) => image.status === "error")) {
      return "هناك صور لم يتم رفعها بنجاح. احذفها وأعد اختيارها.";
    }

    const duplicateSlug = products.some(
      (product) =>
        product.id !== editingProductId &&
        product.seoSlug?.toLowerCase() === form.seoSlug.trim().toLowerCase(),
    );

    if (duplicateSlug) {
      return "رابط SEO مستخدم بالفعل لمنتج آخر.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error(
          "انتهت جلسة الدخول. سجّل الدخول إلى لوحة الإدارة مجددًا.",
        );
      }

      const token = await currentUser.getIdToken();

      const payload = {
        ...form,
        price: Number(form.price),
        oldPrice: form.oldPrice === "" ? null : Number(form.oldPrice),
        stock: Number(form.stock),
        rating: Number(form.rating),
        images: selectedImages.map((image) => image.uploaded).filter(Boolean),
      };

      const isEditing = Boolean(editingProductId);

      const endpoint = isEditing
        ? `/api/admin-products?id=${encodeURIComponent(editingProductId)}`
        : "/api/admin-products";

      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            (isEditing
              ? "تعذر تعديل المنتج. حاول مرة أخرى."
              : "تعذر حفظ المنتج. حاول مرة أخرى."),
        );
      }

      if (!result.product) {
        throw new Error("تم حفظ المنتج، لكن لم تصل بياناته من الخادم.");
      }

      if (isEditing) {
        setProducts((current) =>
          current.map((item) =>
            item.id === result.product.id ? result.product : item,
          ),
        );
      } else {
        setProducts((current) => [result.product, ...current]);
      }

      clearImagePreviews();
      setSelectedImages([]);
      setForm(EMPTY_FORM);
      setEditingProductId(null);
      setShowAddModal(false);

      setSuccess(
        isEditing ? "تم تعديل المنتج بنجاح." : "تمت إضافة المنتج بنجاح.",
      );
      setError("");
    } catch (saveError) {
      console.error("Product save error:", saveError);
      setFormError(saveError.message || "حدث خطأ أثناء حفظ المنتج.");
    } finally {
      setSaving(false);
    }
  }
  function handleDeleteProduct(product) {
    setProductToDelete(product);
  }

  async function confirmDeleteProduct() {
    if (!productToDelete || deletingProduct) return;

    try {
      setDeletingProduct(true);

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("انتهت جلسة الدخول. سجّل الدخول مجددًا.");
      }

      const token = await currentUser.getIdToken();

      const response = await fetch(
        `/api/admin-products?id=${encodeURIComponent(productToDelete.id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر حذف المنتج.");
      }

      setProducts((current) =>
        current.filter((item) => item.id !== result.productId),
      );

      setProductToDelete(null);
      setError("");
      setSuccess("تم حذف المنتج بنجاح.");
    } catch (deleteError) {
      console.error("Product delete error:", deleteError);
      setProductToDelete(null);
      setError(deleteError.message || "حدث خطأ أثناء حذف المنتج.");
    } finally {
      setDeletingProduct(false);
    }
  }

  const seoTitle = form.seoTitle || form.name || "عنوان المنتج";
  const seoDescription =
    form.seoDescription ||
    form.description ||
    "اكتشف منتجات اورمان المختارة بعناية.";

  return (
    <div dir="rtl" className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Amiri] text-3xl font-bold text-[#10251C]">
            المنتجات
          </h1>

          <p className="mt-2 text-sm text-[#777D73]">
            إدارة منتجات متجر اورمان ومتابعة حالتها.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#10251C] px-6 py-3 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#1B382A]"
        >
          <FaPlus />
          إضافة منتج جديد
        </button>
      </div>

      {success && (
        <div
          role="status"
          className="fixed left-1/2 top-5 z-[200] flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 animate-[awrmanToast_.35s_ease-out] items-center gap-3 border border-[#C5A45E]/40 bg-[#10251C] px-5 py-4 text-white shadow-2xl"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C5A45E]/15 text-[#D7BC82]">
            <FaCheckCircle size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#D7BC82]">
              تمت العملية بنجاح
            </p>
            <p className="mt-1 text-xs text-[#F5F0E7]">{success}</p>
          </div>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="إغلاق رسالة النجاح"
            className="flex h-8 w-8 shrink-0 items-center justify-center text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <FaTimes size={13} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">إجمالي المنتجات</p>
              <p className="mt-3 text-3xl font-bold text-[#10251C]">
                {products.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-[#A98A49]">
              <FaBoxOpen size={21} />
            </div>
          </div>
        </div>

        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">منتجات نشطة</p>
              <p className="mt-3 text-3xl font-bold text-[#1B382A]">
                {activeCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-[#EAF1EB] text-[#1B382A]">
              <FaEye size={21} />
            </div>
          </div>
        </div>

        <div className="border border-[#E8E0D3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#777D73]">منتجات غير نشطة</p>
              <p className="mt-3 text-3xl font-bold text-[#A98A49]">
                {inactiveCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-[#A98A49]">
              <FaEyeSlash size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden border border-[#E8E0D3] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8E0D3] p-5 lg:flex-row lg:items-center">
          <h2 className="font-[Amiri] text-xl font-bold text-[#10251C]">
            قائمة المنتجات
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A98A49]" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث عن منتج..."
                className={`${inputClass} w-full pr-11 sm:w-64`}
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className={inputClass}
            >
              <option value="all">جميع المنتجات</option>
              <option value="active">المنتجات النشطة</option>
              <option value="inactive">المنتجات غير النشطة</option>
            </select>

            <button
              type="button"
              onClick={loadProducts}
              disabled={loading}
              title="تحديث المنتجات"
              className="flex items-center justify-center border border-[#E8E0D3] px-4 py-3 text-[#10251C] transition hover:bg-[#F5F0E7] disabled:opacity-50"
            >
              <FaSyncAlt className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {error && (
          <div className="m-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={loadProducts}
              className="mr-3 font-bold underline"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E8E0D3] border-t-[#C5A45E]" />
            <p className="mt-4 text-sm text-[#777D73]">
              جارٍ تحميل المنتجات...
            </p>
          </div>
        ) : !error && filteredProducts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <FaBoxOpen size={35} className="text-[#C5A45E]" />

            <p className="mt-4 font-semibold text-[#10251C]">
              {products.length === 0
                ? "لا توجد منتجات حتى الآن"
                : "لا توجد منتجات مطابقة للبحث"}
            </p>

            <p className="mt-2 text-sm text-[#777D73]">
              ستظهر المنتجات هنا عند إضافتها إلى المتجر.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right">
              <thead className="bg-[#F8F5EF] text-xs text-[#777D73]">
                <tr>
                  <th className="px-5 py-4 font-semibold">المنتج</th>
                  <th className="px-5 py-4 font-semibold">التصنيف</th>
                  <th className="px-5 py-4 font-semibold">السعر</th>
                  <th className="px-5 py-4 font-semibold">المخزون</th>
                  <th className="px-5 py-4 font-semibold">الحالة</th>
                  <th className="px-5 py-4 font-semibold">الإجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0EBE2]">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-[#FDFCFA]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image || product.images?.[0] || ""}
                          alt={product.name || "صورة المنتج"}
                          className="h-14 w-14 border border-[#E8E0D3] object-cover"
                        />

                        <div>
                          <p className="font-semibold text-[#10251C]">
                            {product.name || "منتج بدون اسم"}
                          </p>
                          <p className="mt-1 text-xs text-[#999]">
                            {product.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777D73]">
                      {product.category || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-[#10251C]">
                      {Number(product.price || 0)} ر.س
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777D73]">
                      {product.stock ?? "—"}
                    </td>

                    <td className="px-5 py-4">
                      {product.active === true ? (
                        <span className="inline-flex items-center gap-1 bg-[#EAF1EB] px-3 py-1.5 text-xs font-semibold text-[#1B382A]">
                          <FaEye size={11} />
                          نشط
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-[#F5F0E7] px-3 py-1.5 text-xs font-semibold text-[#A98A49]">
                          <FaEyeSlash size={11} />
                          غير نشط
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          title="تعديل المنتج"
                          className="flex h-9 w-9 items-center justify-center bg-[#F5F0E7] text-[#A98A49] transition hover:bg-[#10251C] hover:text-[#D7BC82]"
                        >
                          <FaEdit size={13} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          title="حذف المنتج"
                          className="flex h-9 w-9 items-center justify-center bg-red-50 text-red-500 transition hover:bg-red-500 hover:text-white"
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="border-t border-[#E8E0D3] px-5 py-4 text-xs text-[#777D73]">
            عرض {filteredProducts.length} من أصل {products.length} منتج
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07130D]/75 p-2 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAddModal();
          }}
        >
          <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden border border-[#C5A45E]/40 bg-[#F9F7F2] shadow-2xl">
            <div className="flex items-center justify-between bg-[#10251C] px-5 py-5 text-white md:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center border border-[#C5A45E]/40 text-[#D7BC82]">
                  {editingProductId ? <FaEdit /> : <FaPlus />}
                </div>

                <div>
                  <h2 className="font-[Amiri] text-2xl font-bold text-[#F5F0E7]">
                    {editingProductId ? "تعديل المنتج" : "إضافة منتج جديد"}
                  </h2>
                  <p className="mt-1 text-xs text-[#C9C9BB]">
                    {editingProductId
                      ? "حدّث بيانات المنتج وصوره في متجر اورمان"
                      : "أضف منتجك إلى مجموعة اورمان"}{" "}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAddModal}
                disabled={saving}
                aria-label="إغلاق النافذة"
                className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition hover:border-[#C5A45E] hover:text-[#D7BC82]"
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 md:p-7"
            >
              <FormSection
                icon={FaTag}
                title="المعلومات الأساسية"
                description="المعلومات التي ستظهر للعملاء في المتجر"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="اسم المنتج" required>
                    <input
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      placeholder="مثال: عسل السدر الطبيعي"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="التصنيف" required>
                    <select
                      value={form.categoryId}
                      onChange={(event) => {
                        const selectedCategory = categories.find(
                          (category) => category.id === event.target.value,
                        );

                        setForm((current) => ({
                          ...current,
                          categoryId: selectedCategory?.id || "",
                          category:
                            selectedCategory?.name ||
                            selectedCategory?.title ||
                            "",
                        }));
                      }}
                      className={inputClass}
                      disabled={categoriesLoading}
                    >
                      <option value="">
                        {categoriesLoading
                          ? "جارٍ تحميل التصنيفات..."
                          : "اختر تصنيف المنتج"}
                      </option>

                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name || category.title}
                        </option>
                      ))}
                    </select>

                    {!categoriesLoading && categories.length === 0 && (
                      <p className="mt-2 text-xs text-red-600">
                        لا توجد تصنيفات نشطة. أضف تصنيفًا من لوحة التحكم أولًا.
                      </p>
                    )}
                  </Field>
                </div>

                <Field
                  label="وصف المنتج"
                  required
                  hint="نسّق الوصف من الأدوات أو استخدم وضع HTML لإدراج كود جاهز."
                >
                  <DescriptionEditor
                    value={form.description}
                    onChange={(value) => updateField("description", value)}
                  />
                </Field>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="شارة المنتج">
                    <select
                      value={form.badge}
                      onChange={(event) =>
                        updateField("badge", event.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">بدون شارة</option>
                      <option value="الأكثر طلبًا">الأكثر طلبًا</option>
                      <option value="جديد">جديد</option>
                      <option value="عرض خاص">عرض خاص</option>
                      <option value="مميز">مميز</option>
                    </select>
                  </Field>

                  <Field label="التقييم">
                    <select
                      value={form.rating}
                      onChange={(event) =>
                        updateField("rating", event.target.value)
                      }
                      className={inputClass}
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>
                          {rating} من 5 نجوم
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </FormSection>

              {/* Images */}
              <FormSection
                icon={FaImages}
                title="صور المنتج"
                description="حتى 8 صور، بحد أقصى 5 ميجابايت للصورة"
              >
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handleImageSelection}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center border-2 border-dashed border-[#D8CBAF] bg-[#FDFCFA] px-5 py-9 text-center transition hover:border-[#A98A49] hover:bg-[#F8F5EF]"
                >
                  <div className="flex h-14 w-14 items-center justify-center bg-[#10251C] text-[#D7BC82]">
                    <FaCloudUploadAlt size={25} />
                  </div>

                  <p className="mt-4 font-semibold text-[#10251C]">
                    اضغط لاختيار صور المنتج
                  </p>

                  <p className="mt-2 text-xs text-[#92958D]">
                    PNG أو JPG أو WEBP أو GIF
                  </p>
                </button>

                {selectedImages.length > 0 && (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#10251C]">
                        الصور المختارة ({selectedImages.length})
                      </p>

                      <p className="text-xs text-[#92958D]">
                        الصورة الأولى هي الرئيسية
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {selectedImages.map((image, index) => (
                        <div
                          key={image.id}
                          className={`relative border bg-white p-2 ${
                            index === 0
                              ? "border-[#C5A45E] ring-1 ring-[#C5A45E]/30"
                              : "border-[#E8E0D3]"
                          }`}
                        >
                          <div className="relative">
                            <img
                              src={image.url}
                              alt={
                                image.file?.name ||
                                image.uploaded?.alt ||
                                "صورة المنتج"
                              }
                              className="h-32 w-full object-cover"
                            />

                            {image.status === "uploading" && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#10251C]/70 text-white">
                                <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/30 border-t-[#D7BC82]" />
                                <span className="mt-2 text-xs">
                                  جارٍ الرفع...
                                </span>
                              </div>
                            )}

                            {image.status === "error" && (
                              <div className="absolute inset-0 flex items-center justify-center bg-red-900/75 p-2 text-center text-xs text-white">
                                {image.error}
                              </div>
                            )}
                          </div>

                          <div className="mt-2 flex min-h-7 items-center justify-between gap-1">
                            {index === 0 ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-[#A98A49]">
                                <FaStar />
                                الرئيسية
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setMainImage(index)}
                                disabled={image.status !== "done"}
                                className="text-xs text-[#526052] hover:text-[#A98A49] disabled:opacity-40"
                              >
                                تعيين كرئيسية
                              </button>
                            )}

                            <span
                              className={`text-[10px] ${
                                image.status === "done"
                                  ? "text-green-700"
                                  : image.status === "error"
                                    ? "text-red-600"
                                    : "text-[#A98A49]"
                              }`}
                            >
                              {image.status === "done"
                                ? "تم الرفع"
                                : image.status === "error"
                                  ? "فشل"
                                  : "قيد الرفع"}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center justify-between border-t border-[#F0EBE2] pt-2">
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => moveImage(index, -1)}
                                disabled={index === 0}
                                title="تحريك لليمين/الأعلى"
                                className="flex h-7 w-7 items-center justify-center bg-[#F5F0E7] text-[#526052] disabled:opacity-30"
                              >
                                <FaArrowUp size={10} />
                              </button>

                              <button
                                type="button"
                                onClick={() => moveImage(index, 1)}
                                disabled={index === selectedImages.length - 1}
                                title="تحريك للأسفل"
                                className="flex h-7 w-7 items-center justify-center bg-[#F5F0E7] text-[#526052] disabled:opacity-30"
                              >
                                <FaArrowDown size={10} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              title="إزالة الصورة من النموذج"
                              className="flex h-7 w-7 items-center justify-center bg-red-50 text-red-500"
                            >
                              <FaTrash size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div className="flex items-start gap-2 bg-[#F5F0E7] p-3 text-xs leading-6 text-[#777D73]">
                  <FaInfoCircle className="mt-1 shrink-0 text-[#A98A49]" />
                  <p>
                    يتم رفع الصور إلى Cloudinary مباشرة. إزالة الصورة من النموذج
                    لا تحذف الملف من حساب Cloudinary؛ سنضيف تنظيف الصور غير
                    المستخدمة عند ربط الحفظ.
                  </p>
                </div>
              </FormSection>

              {/* Pricing */}
              <FormSection
                icon={FaCoins}
                title="الأسعار والمخزون"
                description="حدد السعر والكمية المتوفرة"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="سعر البيع (ر.س)" required>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        updateField("price", event.target.value)
                      }
                      placeholder="180"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="السعر قبل الخصم (ر.س)">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.oldPrice}
                      onChange={(event) =>
                        updateField("oldPrice", event.target.value)
                      }
                      placeholder="220"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="الكمية في المخزون" required>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        updateField("stock", event.target.value)
                      }
                      placeholder="50"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="رمز المنتج SKU">
                    <input
                      value={form.sku}
                      onChange={(event) =>
                        updateField("sku", event.target.value)
                      }
                      placeholder="AWR-HON-001"
                      dir="ltr"
                      className={`${inputClass} text-left`}
                    />
                  </Field>
                </div>

                <label className="flex cursor-pointer items-center justify-between border border-[#E8E0D3] bg-[#FDFCFA] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#10251C]">
                      نشر المنتج في المتجر
                    </p>
                    <p className="mt-1 text-xs text-[#92958D]">
                      يمكنك إيقاف ظهوره دون حذفه.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) =>
                      updateField("active", event.target.checked)
                    }
                    className="h-5 w-5 accent-[#1B382A]"
                  />
                </label>
              </FormSection>

              {/* SEO */}
              <FormSection
                icon={FaGlobe}
                title="تحسين محركات البحث SEO"
                description="تحكم في كيفية ظهور المنتج في نتائج البحث"
              >
                <Field label="عنوان SEO">
                  <input
                    value={form.seoTitle}
                    maxLength={70}
                    onChange={(event) =>
                      updateField("seoTitle", event.target.value)
                    }
                    placeholder="عسل السدر الطبيعي الأصلي | اورمان"
                    className={inputClass}
                  />

                  <div className="mt-1 text-left text-xs text-[#92958D]">
                    {form.seoTitle.length} / 70
                  </div>
                </Field>

                <Field label="رابط SEO">
                  <div className="relative">
                    <FaLink className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A98A49]" />

                    <input
                      value={form.seoSlug}
                      onChange={(event) =>
                        updateField("seoSlug", createSlug(event.target.value))
                      }
                      placeholder="natural-sidr-honey"
                      dir="ltr"
                      className={`${inputClass} pr-11 text-left`}
                    />
                  </div>

                  <p
                    className="mt-2 break-all text-xs text-[#A98A49]"
                    dir="ltr"
                  >
                    /products/{form.seoSlug || "product-slug"}
                  </p>
                </Field>

                <Field label="وصف SEO">
                  <textarea
                    rows={4}
                    maxLength={170}
                    value={form.seoDescription}
                    onChange={(event) =>
                      updateField("seoDescription", event.target.value)
                    }
                    placeholder="اكتب وصفًا مناسبًا لمحركات البحث..."
                    className={`${inputClass} resize-y leading-7`}
                  />

                  <div className="mt-1 text-left text-xs text-[#92958D]">
                    {form.seoDescription.length} / 170
                  </div>
                </Field>

                <button
                  type="button"
                  onClick={() => setShowSeoPreview((value) => !value)}
                  className="flex items-center gap-2 text-sm font-semibold text-[#A98A49]"
                >
                  <FaEye />
                  {showSeoPreview ? "إخفاء المعاينة" : "معاينة نتيجة البحث"}
                </button>

                {showSeoPreview && (
                  <div className="border border-[#E8E0D3] bg-white p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A98A49]">
                        <FaLeaf size={14} />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#263329]">
                          اورمان | AWRMAN STORE
                        </p>
                        <p className="text-[11px] text-[#92958D]" dir="ltr">
                          awrman-store.com
                        </p>
                      </div>
                    </div>

                    <p className="text-lg text-[#1A55B3]">{seoTitle}</p>

                    <p
                      className="mt-1 break-all text-xs text-[#26834A]"
                      dir="ltr"
                    >
                      awrman-store.com/products/
                      {form.seoSlug || "product-slug"}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-[#62666D]">
                      {seoDescription}
                    </p>
                  </div>
                )}
              </FormSection>

              {formError && (
                <div className="flex items-start gap-3 border border-[#D9C59A] bg-[#F8F3E8] p-4 text-sm leading-7 text-[#725B2C]">
                  <FaInfoCircle className="mt-1 shrink-0" />
                  {formError}
                </div>
              )}

              <div className="sticky bottom-0 flex flex-col-reverse justify-between gap-3 border-t border-[#E8E0D3] bg-[#F9F7F2] py-4 sm:flex-row sm:items-center">
                <p className="text-xs text-[#92958D]">
                  راجع البيانات قبل حفظ المنتج.
                </p>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    disabled={saving}
                    className="flex-1 border border-[#D8D0C2] px-6 py-3 text-sm font-semibold text-[#777D73] transition hover:bg-white sm:flex-none"
                  >
                    إلغاء
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex flex-1 items-center justify-center gap-2 bg-[#10251C] px-7 py-3 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#1B382A] disabled:cursor-wait disabled:opacity-60 sm:flex-none"
                  >
                    {saving ? (
                      <FaSyncAlt className="animate-spin" />
                    ) : (
                      <FaCheckCircle />
                    )}
                    {saving
                      ? editingProductId
                        ? "جارٍ تعديل المنتج..."
                        : "جارٍ حفظ المنتج..."
                      : editingProductId
                        ? "حفظ التعديلات"
                        : "حفظ المنتج"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#07130D]/75 p-4 backdrop-blur-sm animate-[awrmanFade_.2s_ease-out]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingProduct) {
              setProductToDelete(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="w-full max-w-md overflow-hidden border border-[#C5A45E]/40 bg-[#FDFCFA] shadow-2xl animate-[awrmanPop_.3s_cubic-bezier(0.16,1,0.3,1)]"
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-[#10251C] px-6 pb-7 pt-8 text-center">
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-[#C5A45E]/10" />
              <div className="absolute -bottom-16 -left-8 h-36 w-36 rounded-full border border-[#C5A45E]/10" />

              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-red-300/30 bg-red-400/10 text-red-300">
                <FaTrash size={23} />
              </div>

              <h2
                id="delete-product-title"
                className="relative mt-4 font-[Amiri] text-2xl font-bold text-[#F5F0E7]"
              >
                تأكيد حذف المنتج
              </h2>

              <p className="relative mt-2 text-xs text-[#C9C9BB]">
                يرجى التأكد قبل تنفيذ هذا الإجراء
              </p>
            </div>

            {/* Content */}
            <div className="px-6 py-6 text-center">
              <p className="text-sm leading-7 text-[#777D73]">
                هل أنت متأكد من رغبتك في حذف المنتج التالي؟
              </p>

              <div className="mt-5 flex items-center gap-3 border border-[#E8E0D3] bg-[#F8F5EF] p-4 text-right">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#EDE5D8] text-[#A98A49]">
                  <FaBoxOpen size={21} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#10251C]">
                    {productToDelete.name}
                  </p>
                  <p className="mt-1 text-xs text-[#92958D]">
                    لن يظهر هذا المنتج في قائمة المنتجات بعد حذفه.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2 bg-[#F8F3E8] p-3 text-right text-xs leading-6 text-[#806B3E]">
                <FaInfoCircle className="mt-1 shrink-0" />
                <p>لا يمكن التراجع عن عملية الحذف بعد تأكيدها.</p>
              </div>

              {/* Actions */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={deletingProduct}
                  onClick={() => setProductToDelete(null)}
                  className="flex items-center justify-center gap-2 border border-[#E8E0D3] bg-white px-4 py-3 text-sm font-semibold text-[#526052] transition hover:border-[#C5A45E] hover:bg-[#F8F5EF] disabled:opacity-50"
                >
                  <FaTimes size={12} />
                  إلغاء
                </button>

                <button
                  type="button"
                  disabled={deletingProduct}
                  onClick={confirmDeleteProduct}
                  className="flex items-center justify-center gap-2 bg-[#A83D3D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#8E3030] disabled:cursor-wait disabled:opacity-60"
                >
                  {deletingProduct ? (
                    <>
                      <FaSyncAlt className="animate-spin" />
                      جارٍ الحذف...
                    </>
                  ) : (
                    <>
                      <FaTrash size={12} />
                      نعم، احذف المنتج
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes awrmanFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes awrmanPop {
          from {
            opacity: 0;
            transform: translateY(18px) scale(.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes awrmanToast {
          from {
            opacity: 0;
            transform: translate(-50%, -15px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
      `}</style>
    </div>
  );
}

export default Products;
