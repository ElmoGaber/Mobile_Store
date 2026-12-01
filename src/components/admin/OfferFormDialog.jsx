import { useEffect, useState } from "react";
import AdminDialog from "@/components/admin/AdminDialog";
import { Field, inputClass, textareaClass } from "@/components/admin/FormBits";
import { formatPrice } from "@/lib/format";

const EMPTY = {
  title: "",
  description: "",
  discount_percent: 10,
  start_date: "",
  end_date: "",
  product_ids: [],
  is_active: true,
};

export default function OfferFormDialog({ open, onOpenChange, offer, products, onSave, busy }) {
  const [form, setForm] = useState(EMPTY);
  const [term, setTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setTerm("");
    if (offer) {
      setForm({
        title: offer.title || "",
        description: offer.description || "",
        discount_percent: offer.discount_percent ?? 10,
        start_date: (offer.start_date || "").slice(0, 10),
        end_date: (offer.end_date || "").slice(0, 10),
        product_ids: offer.product_ids || [],
        is_active: Boolean(offer.is_active),
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, offer]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleProduct = (id) => {
    setForm((prev) => ({
      ...prev,
      product_ids: prev.product_ids.includes(id)
        ? prev.product_ids.filter((item) => item !== id)
        : [...prev.product_ids, id],
    }));
  };

  const submit = () => {
    if (!form.title.trim()) {
      setError("عنوان العرض مطلوب.");
      return;
    }
    const percent = Number(form.discount_percent);
    if (!percent || percent < 1 || percent > 90) {
      setError("نسبة الخصم لازم تكون بين 1% و90%.");
      return;
    }
    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError("تاريخ النهاية لازم يكون بعد البداية.");
      return;
    }
    onSave({
      id: offer?.id,
      title: form.title.trim(),
      description: form.description,
      discount_percent: percent,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      product_ids: form.product_ids,
      is_active: Boolean(form.is_active),
    });
  };

  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(term.trim().toLowerCase()),
  );

  return (
    <AdminDialog
      open={open}
      onOpenChange={onOpenChange}
      title={offer ? "تعديل العرض" : "عرض جديد"}
      description="حدد نسبة الخصم وفترة الصلاحية والمنتجات المشمولة."
      onSubmit={submit}
      submitLabel={offer ? "حفظ التعديلات" : "إنشاء العرض"}
      busy={busy}
      wide
    >
      {error ? <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="عنوان العرض" className="sm:col-span-2">
          <input className={inputClass} value={form.title} onChange={(event) => set("title", event.target.value)} required />
        </Field>
        <Field label="نسبة الخصم %">
          <input
            className={inputClass}
            type="number"
            min="1"
            max="90"
            value={form.discount_percent}
            onChange={(event) => set("discount_percent", event.target.value)}
          />
        </Field>
        <Field label="الحالة">
          <select
            className={inputClass}
            value={form.is_active ? "active" : "inactive"}
            onChange={(event) => set("is_active", event.target.value === "active")}
          >
            <option value="active">نشط</option>
            <option value="inactive">موقوف</option>
          </select>
        </Field>
        <Field label="تاريخ البداية">
          <input className={inputClass} type="date" value={form.start_date} onChange={(event) => set("start_date", event.target.value)} />
        </Field>
        <Field label="تاريخ النهاية">
          <input className={inputClass} type="date" value={form.end_date} onChange={(event) => set("end_date", event.target.value)} />
        </Field>
        <Field label="وصف العرض وشروطه" className="sm:col-span-2">
          <textarea className={textareaClass} rows={3} value={form.description} onChange={(event) => set("description", event.target.value)} />
        </Field>
      </div>

      <div className="rounded-2xl border border-border/80 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold">المنتجات المشمولة ({form.product_ids.length})</span>
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="ابحث عن منتج…"
            className="h-9 w-48 rounded-lg border border-border px-3 text-xs outline-none focus:border-primary/50"
          />
        </div>
        <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pe-1">
          {visible.map((product) => (
            <label
              key={product.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs hover:bg-surface"
            >
              <input
                type="checkbox"
                checked={form.product_ids.includes(product.id)}
                onChange={() => toggleProduct(product.id)}
                className="h-4 w-4 rounded border-border"
              />
              <span className="min-w-0 flex-1 truncate font-semibold">{product.name}</span>
              <span className="num shrink-0 text-[11px] text-muted-foreground">{formatPrice(product.price)}</span>
            </label>
          ))}
          {visible.length === 0 ? <p className="px-2 py-3 text-xs text-muted-foreground">لا توجد منتجات مطابقة.</p> : null}
        </div>
      </div>
    </AdminDialog>
  );
}