const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";

import { Trash2, Upload } from "lucide-react";
import AdminDialog from "@/components/admin/AdminDialog";
import { Field, inputClass, textareaClass } from "@/components/admin/FormBits";
import { getProductDetail } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";

const EMPTY = {
  name: "",
  slug: "",
  brand: "",
  category: "",
  price: "",
  discount_price: "",
  description: "",
  specs_summary: "",
  warranty: "",
  images: [],
  status: "active",
  stock_status: "in_stock",
  is_featured: false,
  is_new: false,
  specs: [],
};

export default function ProductFormDialog({ open, onOpenChange, product, categories, brands, onSave, busy }) {
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (!product) {
      setForm({ ...EMPTY, category: categories[0]?.slug || "", brand: brands[0]?.name || "" });
      return;
    }
    setForm({
      ...EMPTY,
      ...product,
      price: String(product.price ?? ""),
      discount_price: product.discount_price ? String(product.discount_price) : "",
      images: product.images || [],
      specs: [],
    });

    let cancelled = false;
    getProductDetail({ data: { slug: product.slug } }).then((detail) => {
      if (cancelled || !detail) return;
      setForm((prev) => ({
        ...prev,
        specs: detail.specs.map((spec) => ({ label: spec.label, value: spec.value })),
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [open, product, categories, brands]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const uploadImages = async (files) => {
    setError("");
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          setError("الملفات المسموحة صور فقط (JPG, PNG, WebP).");
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setError("أقصى حجم للصورة 5 ميجابايت.");
          continue;
        }
        const { file_url } = await db.integrations.Core.UploadPublicFile({ file });
        urls.push(file_url);
      }
      if (urls.length) setForm((prev) => ({ ...prev, images: [...prev.images, ...urls].slice(0, 6) }));
    } catch (uploadError) {
      setError("فشل رفع الصورة، جرّب مرة أخرى.");
    } finally {
      setUploading(false);
    }
  };

  const submit = () => {
    if (!form.name.trim() || !form.brand || !form.category) {
      setError("الاسم والماركة والتصنيف مطلوبة.");
      return;
    }
    const price = Number(form.price);
    if (!price || price <= 0) {
      setError("اكتب سعرًا صحيحًا أكبر من صفر.");
      return;
    }
    const discount = form.discount_price === "" ? null : Number(form.discount_price);
    if (discount != null && discount >= price) {
      setError("سعر الخصم لازم يكون أقل من السعر الأصلي.");
      return;
    }

    onSave({
      id: product?.id,
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      brand: form.brand,
      category: form.category,
      price,
      discount_price: discount,
      description: form.description,
      specs_summary: form.specs_summary,
      warranty: form.warranty,
      images: form.images,
      status: form.status,
      stock_status: form.stock_status,
      is_featured: Boolean(form.is_featured),
      is_new: Boolean(form.is_new),
      specs: form.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
    });
  };

  return (
    <AdminDialog
      open={open}
      onOpenChange={onOpenChange}
      title={product ? "تعديل منتج" : "إضافة منتج"}
      description="كل التغييرات تُحفظ مباشرة في قاعدة البيانات وتظهر في المتجر."
      onSubmit={submit}
      submitLabel={product ? "حفظ التعديلات" : "إضافة المنتج"}
      busy={busy}
      wide
    >
      {error ? <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم المنتج" className="sm:col-span-2">
          <input className={inputClass} value={form.name} onChange={(event) => set("name", event.target.value)} required />
        </Field>
        <Field label="الرابط (slug)" hint="اتركه فارغًا لتوليده تلقائيًا">
          <input className={inputClass} value={form.slug || ""} onChange={(event) => set("slug", event.target.value)} dir="ltr" />
        </Field>
        <Field label="الماركة">
          <select className={inputClass} value={form.brand} onChange={(event) => set("brand", event.target.value)}>
            <option value="">اختر الماركة</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.name}>
                {brand.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="التصنيف">
          <select className={inputClass} value={form.category} onChange={(event) => set("category", event.target.value)}>
            <option value="">اختر التصنيف</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="حالة المخزون">
          <select className={inputClass} value={form.stock_status} onChange={(event) => set("stock_status", event.target.value)}>
            <option value="in_stock">متوفر</option>
            <option value="low_stock">كمية محدودة</option>
            <option value="out_of_stock">غير متوفر</option>
          </select>
        </Field>
        <Field label="السعر (ج.م)">
          <input className={inputClass} type="number" min="0" value={form.price} onChange={(event) => set("price", event.target.value)} required />
        </Field>
        <Field label="سعر بعد الخصم (اختياري)">
          <input className={inputClass} type="number" min="0" value={form.discount_price} onChange={(event) => set("discount_price", event.target.value)} />
        </Field>
        <Field label="ملخص المواصفات" className="sm:col-span-2">
          <input className={inputClass} value={form.specs_summary || ""} onChange={(event) => set("specs_summary", event.target.value)} />
        </Field>
        <Field label="الضمان">
          <input className={inputClass} value={form.warranty || ""} onChange={(event) => set("warranty", event.target.value)} />
        </Field>
        <Field label="حالة النشر">
          <select className={inputClass} value={form.status} onChange={(event) => set("status", event.target.value)}>
            <option value="active">منشور</option>
            <option value="draft">مسودة</option>
            <option value="archived">مؤرشف</option>
          </select>
        </Field>
        <Field label="الوصف" className="sm:col-span-2">
          <textarea className={textareaClass} rows={3} value={form.description || ""} onChange={(event) => set("description", event.target.value)} />
        </Field>
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={Boolean(form.is_featured)} onChange={(event) => set("is_featured", event.target.checked)} className="h-4 w-4 rounded border-border" />
          يظهر في «الأكثر طلبًا»
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={Boolean(form.is_new)} onChange={(event) => set("is_new", event.target.checked)} className="h-4 w-4 rounded border-border" />
          وسم «جديد»
        </label>
      </div>

      <div className="rounded-2xl border border-border/80 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold">صور المنتج</span>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] font-bold hover:border-primary hover:text-primary">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "بيرفع…" : "رفع صورة"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => {
                uploadImages(Array.from(event.target.files || []));
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {form.images.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {form.images.map((url, index) => (
              <div key={`${url}-${index}`} className="relative h-16 w-16 overflow-hidden rounded-xl border border-border">
                <Image src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => set("images", form.images.filter((_, i) => i !== index))}
                  className="absolute end-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-destructive text-white"
                  aria-label="حذف الصورة"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">لم تُضف صور بعد.</p>
        )}
      </div>

      <div className="rounded-2xl border border-border/80 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold">المواصفات التقنية</span>
          <button
            type="button"
            onClick={() => set("specs", [...form.specs, { label: "", value: "" }])}
            className="rounded-full border border-border px-3 py-1.5 text-[11px] font-bold hover:border-primary hover:text-primary"
          >
            + إضافة مواصفة
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {form.specs.map((spec, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                className={inputClass}
                placeholder="الشاشة"
                value={spec.label}
                onChange={(event) =>
                  set("specs", form.specs.map((row, i) => (i === index ? { ...row, label: event.target.value } : row)))
                }
              />
              <input
                className={inputClass}
                placeholder="6.7 بوصة AMOLED"
                value={spec.value}
                onChange={(event) =>
                  set("specs", form.specs.map((row, i) => (i === index ? { ...row, value: event.target.value } : row)))
                }
              />
              <button
                type="button"
                onClick={() => set("specs", form.specs.filter((_, i) => i !== index))}
                className="shrink-0 text-muted-foreground hover:text-destructive"
                aria-label="حذف المواصفة"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {form.specs.length === 0 ? <p className="text-[11px] text-muted-foreground">لا توجد مواصفات مضافة.</p> : null}
        </div>
      </div>
    </AdminDialog>
  );
}