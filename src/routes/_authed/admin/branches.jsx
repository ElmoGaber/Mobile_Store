import { useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Boxes, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminListBranches, deleteBranch, saveBranch } from "@/lib/admin-fns";
import BranchFormDialog from "@/components/admin/BranchFormDialog";
import BranchStockDialog from "@/components/admin/BranchStockDialog";
import { Button } from "@/components/ui/button";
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

export const Route = createFileRoute("/_authed/admin/branches")({
  ssr: false,
  loader: () => adminListBranches(),
  component: AdminBranches,
});

function AdminBranches() {
  const branches = Route.useLoaderData();
  const router = useRouter();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [stockBranch, setStockBranch] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const cities = useMemo(() => [...new Set(branches.map((branch) => branch.city))], [branches]);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      await saveBranch({ data: payload });
      toast.success(editing ? "تم تحديث الفرع" : "تمت إضافة الفرع");
      setFormOpen(false);
      setEditing(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حفظ الفرع.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteBranch({ data: { id: deleting.id } });
      toast.success("تم حذف الفرع");
      setDeleting(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حذف الفرع");
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">الفروع والمخزون</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {branches.length} فرع في {cities.length} مدن — كل فرع له توفر مستقل لكل منتج.
          </p>
        </div>
        <Button
          className="rounded-full px-5 font-bold"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="me-1.5 h-4 w-4" />
          إضافة فرع
        </Button>
      </header>

      {branches.length === 0 ? (
        <div className="monolith px-6 py-16 text-center">
          <MapPin className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">لا توجد فروع مسجلة بعد.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {branches.map((branch) => (
            <article key={branch.id} className="monolith p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-extrabold text-muted-foreground">
                    <MapPin className="h-3 w-3 text-primary" />
                    {branch.city} — {branch.area || ""}
                  </span>
                  <h2 className="mt-2.5 text-base font-extrabold">{branch.name}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{branch.address}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    branch.is_active ? "bg-emerald-500/10 text-emerald-700" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {branch.is_active ? "يعمل" : "مغلق"}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                <p dir="ltr" className="num text-start font-semibold">{branch.phone}</p>
                <p>{branch.working_hours || "—"}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                <Button
                  size="sm"
                  className="rounded-full text-xs font-bold"
                  onClick={() => setStockBranch(branch)}
                >
                  <Boxes className="me-1 h-3.5 w-3.5" />
                  إدارة المخزون
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full text-xs font-bold"
                  onClick={() => {
                    setEditing(branch);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="me-1 h-3.5 w-3.5" />
                  تعديل
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full text-xs font-bold text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleting(branch)}
                >
                  <Trash2 className="me-1 h-3.5 w-3.5" />
                  حذف
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <BranchFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        branch={editing}
        onSave={handleSave}
        busy={busy}
      />

      <BranchStockDialog open={Boolean(stockBranch)} onOpenChange={(open) => !open && setStockBranch(null)} branch={stockBranch} />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف الفرع؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيتم حذف «{deleting?.name}» مع كل بيانات التوفر المرتبطة به.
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