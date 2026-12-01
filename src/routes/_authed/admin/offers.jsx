import { useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { CalendarClock, Pencil, Percent, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminListOffers, deleteOffer, saveOffer } from "@/lib/admin-fns";
import OfferFormDialog from "@/components/admin/OfferFormDialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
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

export const Route = createFileRoute("/_authed/admin/offers")({
  ssr: false,
  loader: () => adminListOffers(),
  component: AdminOffers,
});

function AdminOffers() {
  const { offers, products } = Route.useLoaderData();
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const activeCount = useMemo(() => offers.filter((offer) => offer.is_active).length, [offers]);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      await saveOffer({ data: payload });
      toast.success(editing ? "تم تحديث العرض" : "تم إنشاء العرض");
      setDialogOpen(false);
      setEditing(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حفظ العرض.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteOffer({ data: { id: deleting.id } });
      toast.success("تم حذف العرض");
      setDeleting(null);
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر حذف العرض");
    }
  };

  const toggleActive = async (offer) => {
    try {
      await saveOffer({
        data: {
          id: offer.id,
          title: offer.title,
          description: offer.description || "",
          discount_percent: offer.discount_percent,
          start_date: offer.start_date || null,
          end_date: offer.end_date || null,
          product_ids: offer.product_ids || [],
          is_active: !offer.is_active,
        },
      });
      toast.success(offer.is_active ? "تم إيقاف العرض" : "تم تنشيط العرض");
      await router.invalidate();
    } catch (error) {
      toast.error("تعذر تحديث حالة العرض");
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">العروض</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeCount} عرض نشط من إجمالي {offers.length}.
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
          عرض جديد
        </Button>
      </header>

      {offers.length === 0 ? (
        <div className="monolith px-6 py-16 text-center">
          <Percent className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">لا توجد عروض بعد — ابدأ بإنشاء أول عرض.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {offers.map((offer) => (
            <article key={offer.id} className="monolith p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-extrabold text-primary">
                    <Percent className="h-3 w-3" />
                    {offer.discount_percent}%
                  </span>
                  <h2 className="mt-2.5 text-base font-extrabold">{offer.title}</h2>
                  {offer.description ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{offer.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(offer)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    offer.is_active ? "bg-emerald-500/10 text-emerald-700" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {offer.is_active ? "نشط" : "موقوف"}
                </button>
              </div>

              <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <CalendarClock className="h-3.5 w-3.5" />
                {formatDate(offer.start_date)} — {formatDate(offer.end_date)}
              </p>

              <p className="mt-2 text-[11px] font-semibold text-muted-foreground">
                {offer.products.length} منتج: {offer.products.map((product) => product.name).join("، ") || "—"}
              </p>

              <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full text-xs font-bold"
                  onClick={() => {
                    setEditing(offer);
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="me-1 h-3.5 w-3.5" />
                  تعديل
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full text-xs font-bold text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleting(offer)}
                >
                  <Trash2 className="me-1 h-3.5 w-3.5" />
                  حذف
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <OfferFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        offer={editing}
        products={products}
        onSave={handleSave}
        busy={busy}
      />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف العرض؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف «{deleting?.title}» نهائيًا من المتجر.</AlertDialogDescription>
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