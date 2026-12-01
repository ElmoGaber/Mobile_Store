import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminDialog from "@/components/admin/AdminDialog";
import { Field, inputClass } from "@/components/admin/FormBits";
import { Button } from "@/components/ui/button";

export default function CatalogPanel({ categories, brands, onSaveCategory, onDeleteCategory, onSaveBrand, onDeleteBrand }) {
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState({ name: "", slug: "", icon: "" });
  const [busy, setBusy] = useState(false);

  const openDialog = (type, item) => {
    setForm({
      name: item?.name || "",
      slug: item?.slug || "",
      icon: item?.icon || "",
    });
    setDialog({ type, item });
  };

  const submit = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("الاسم والرابط مطلوبان.");
      return;
    }
    setBusy(true);
    try {
      if (dialog.type === "category") {
        await onSaveCategory({ id: dialog.item?.id, name: form.name.trim(), slug: form.slug.trim(), icon: form.icon });
      } else {
        await onSaveBrand({ id: dialog.item?.id, name: form.name.trim(), slug: form.slug.trim() });
      }
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };

  const renderList = (items, type, onDelete) => (
    <div className="divide-y divide-border/70">
      {items.length === 0 ? (
        <p className="px-4 py-8 text-center text-xs text-muted-foreground">لا توجد عناصر بعد.</p>
      ) : (
        items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{item.name}</p>
              <p dir="ltr" className="text-[11px] text-muted-foreground">{item.slug}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => openDialog(type, item)}
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-primary"
                aria-label="تعديل"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label="حذف"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="monolith overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <h2 className="text-sm font-extrabold">التصنيفات</h2>
          <Button size="sm" variant="outline" className="rounded-full text-xs font-bold" onClick={() => openDialog("category", null)}>
            <Plus className="me-1 h-3.5 w-3.5" />
            تصنيف
          </Button>
        </div>
        {renderList(categories, "category", onDeleteCategory)}
      </section>

      <section className="monolith overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <h2 className="text-sm font-extrabold">الماركات</h2>
          <Button size="sm" variant="outline" className="rounded-full text-xs font-bold" onClick={() => openDialog("brand", null)}>
            <Plus className="me-1 h-3.5 w-3.5" />
            ماركة
          </Button>
        </div>
        {renderList(brands, "brand", onDeleteBrand)}
      </section>

      <AdminDialog
        open={Boolean(dialog)}
        onOpenChange={(open) => !open && setDialog(null)}
        title={dialog?.type === "category" ? "تصنيف" : "ماركة"}
        onSubmit={submit}
        submitLabel="حفظ"
        busy={busy}
      >
        <Field label="الاسم">
          <input className={inputClass} value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
        </Field>
        <Field label="الرابط (slug)" hint="حروف إنجليزية صغيرة بدون مسافات">
          <input
            className={inputClass}
            dir="ltr"
            value={form.slug}
            onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
            required
          />
        </Field>
        {dialog?.type === "category" ? (
          <Field label="أيقونة Lucide (اختياري)" hint="مثال: Smartphone">
            <input className={inputClass} dir="ltr" value={form.icon} onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))} />
          </Field>
        ) : null}
      </AdminDialog>
    </div>
  );
}