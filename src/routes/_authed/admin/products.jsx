import { useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminListProducts, deleteProduct, saveProduct } from "@/lib/admin-fns";
import ProductFormDialog from "@/components/admin/ProductFormDialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { formatPrice, stockLabel } from "@/lib/format";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authed/admin/products")({
  ssr: false,
  loader: () => adminListProducts(),
  component: AdminProducts,
});

const STATUS_LABELS = { active: "منشور", draft: "مسودة", archived: "مؤرشف" };

function AdminProducts() {
  const { products, categories, brands } = Route.useLoaderData();
  const router = useRouter();

  const [term, setTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query),
    );
  }, [products, term]);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      await saveProduct({ data: payload });
      toast.success(editing ? "تم تحديث المنتج" : "تمت إضافة المنتج");
      setDialogOpen(false);
      setEditing(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حفظ المنتج، راجع البيانات وحاول تاني.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteProduct({ data: { id: deleting.id } });
      toast.success("تم حذف المنتج");
      setDeleting(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حذف المنتج");
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">المنتجات</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length} منتج في الكتالوج — أضف، عدّل الأسعار، وحدّث المخزون.
          </p>
        </div>
        <Button
          className="rounded-full px-5 font-bold"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="me-1.5 h-4 w-4" />
          إضافة منتج
        </Button>
      </header>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="ابحث في المنتجات…"
          className="h-11 w-full rounded-xl border border-border bg-white ps-9 pe-3 text-sm font-semibold outline-none focus:border-primary/50"
        />
      </div>

      <div className="monolith overflow-hidden">
        <div className="hidden grid-cols-[2.2fr_1fr_1fr_1fr_auto] gap-3 border-b border-border/70 bg-surface px-4 py-2.5 text-[11px] font-extrabold text-muted-foreground lg:grid">
          <span>المنتج</span>
          <span>التصنيف</span>
          <span>السعر</span>
          <span>الحالة</span>
          <span className="w-20 text-center">إجراءات</span>
        </div>

        {filtered.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-muted-foreground">لا توجد منتجات مطابقة.</p>
        ) : (
          filtered.map((product) => (
            <div
              key={product.id}
              className="grid grid-cols-1 items-center gap-3 border-b border-border/60 px-4 py-3 last:border-b-0 lg:grid-cols-[2.2fr_1fr_1fr_1fr_auto]"
            >
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-surface">
                  {product.images?.[0] ? (
                    <Image src={product.images[0]} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{product.name}</p>
                  <p className="text-[11px] text-muted-foreground">{product.brand}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">{product.category}</span>
              <span className="num text-sm font-extrabold">
                {formatPrice(product.discount_price || product.price)}
                {product.discount_price ? (
                  <span className="ms-1 text-[10px] font-semibold text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                ) : null}
              </span>
              <span className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold">
                  {STATUS_LABELS[product.status] || product.status}
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold">
                  {stockLabel(product.stock_status)}
                </span>
              </span>
              <div className="flex items-center gap-1 lg:justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(product);
                    setDialogOpen(true);
                  }}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                  aria-label="تعديل"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(product)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label="حذف"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        product={editing}
        categories={categories}
        brands={brands}
        onSave={handleSave}
        busy={busy}
      />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف المنتج؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيتم حذف «{deleting?.name}» ومواصفاته وتوفر الفروع المرتبط به. لا يمكن التراجع.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}