import { useEffect, useState } from "react";
import AdminDialog from "@/components/admin/AdminDialog";
import { Field, inputClass } from "@/components/admin/FormBits";

const EMPTY = {
  name: "",
  city: "",
  area: "",
  address: "",
  phone: "",
  whatsapp: "",
  working_hours: "",
  maps_url: "",
  is_active: true,
};

export default function BranchFormDialog({ open, onOpenChange, branch, onSave, busy }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(branch ? { ...EMPTY, ...branch } : EMPTY);
  }, [open, branch]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    if (!form.name.trim() || !form.city.trim() || !form.address.trim() || !form.phone.trim()) {
      setError("الاسم والمدينة والعنوان ورقم الهاتف مطلوبة.");
      return;
    }
    onSave({
      id: branch?.id,
      name: form.name.trim(),
      city: form.city.trim(),
      area: form.area,
      address: form.address.trim(),
      phone: form.phone.trim(),
      whatsapp: (form.whatsapp || "").replace(/[^0-9]/g, ""),
      working_hours: form.working_hours,
      maps_url: form.maps_url,
      is_active: Boolean(form.is_active),
    });
  };

  return (
    <AdminDialog
      open={open}
      onOpenChange={onOpenChange}
      title={branch ? "تعديل فرع" : "إضافة فرع"}
      description="بيانات الفرع تظهر للعملاء في صفحة الفروع وصفحة المنتج."
      onSubmit={submit}
      submitLabel={branch ? "حفظ التعديلات" : "إضافة الفرع"}
      busy={busy}
      wide
    >
      {error ? <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم الفرع" className="sm:col-span-2">
          <input className={inputClass} value={form.name} onChange={(event) => set("name", event.target.value)} required />
        </Field>
        <Field label="المدينة">
          <input className={inputClass} value={form.city} onChange={(event) => set("city", event.target.value)} required />
        </Field>
        <Field label="المنطقة">
          <input className={inputClass} value={form.area || ""} onChange={(event) => set("area", event.target.value)} />
        </Field>
        <Field label="العنوان" className="sm:col-span-2">
          <input className={inputClass} value={form.address} onChange={(event) => set("address", event.target.value)} required />
        </Field>
        <Field label="الهاتف">
          <input className={inputClass} value={form.phone} onChange={(event) => set("phone", event.target.value)} dir="ltr" required />
        </Field>
        <Field label="واتساب" hint="بصيغة دولية بدون + مثال: 201001234567">
          <input className={inputClass} value={form.whatsapp || ""} onChange={(event) => set("whatsapp", event.target.value)} dir="ltr" />
        </Field>
        <Field label="مواعيد العمل">
          <input className={inputClass} value={form.working_hours || ""} onChange={(event) => set("working_hours", event.target.value)} />
        </Field>
        <Field label="رابط خرائط جوجل">
          <input className={inputClass} value={form.maps_url || ""} onChange={(event) => set("maps_url", event.target.value)} dir="ltr" />
        </Field>
        <Field label="الحالة">
          <select
            className={inputClass}
            value={form.is_active ? "active" : "inactive"}
            onChange={(event) => set("is_active", event.target.value === "active")}
          >
            <option value="active">يعمل</option>
            <option value="inactive">مغلق مؤقتًا</option>
          </select>
        </Field>
      </div>
    </AdminDialog>
  );
}