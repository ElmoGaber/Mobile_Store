import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listBranchStock, setBranchStock } from "@/lib/admin-fns";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPrice } from "@/lib/format";

const OPTIONS = [
  { value: "available", label: "متوفر" },
  { value: "low", label: "كمية محدودة" },
  { value: "out", label: "غير متوفر" },
];

export default function BranchStockDialog({ open, onOpenChange, branch }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (!open || !branch) return;
    let cancelled = false;
    setLoading(true);
    listBranchStock({ data: { branch_id: branch.id } })
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .catch(() => toast.error("تعذر تحميل مخزون الفرع"))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, branch]);

  const persist = async (row, patch) => {
    const next = { ...row, ...patch };
    setRows((prev) => prev.map((item) => (item.product_id === row.product_id ? next : item)));
    setSavingId(row.product_id);
    try {
      await setBranchStock({
        data: {
          branch_id: branch.id,
          product_id: row.product_id,
          availability: next.availability,
          price_override: next.price_override === "" || next.price_override == null ? null : Number(next.price_override),
          link_id: row.link_id,
        },
      });
      toast.success("تم تحديث التوفر");
    } catch (error) {
      toast.error("تعذر تحديث التوفر");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-start text-lg font-extrabold">مخزون {branch?.name}</DialogTitle>
          <DialogDescription className="text-start text-xs">
            حدّد توفر كل منتج في هذا الفرع، وتقدر تحدد سعرًا خاصًا للفرع.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            بيحمّل المنتجات…
          </div>
        ) : (
          <div className="max-h-[58vh] space-y-1.5 overflow-y-auto pe-1">
            {rows.map((row) => (
              <div key={row.product_id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{row.name}</p>
                  <p className="num text-[10px] text-muted-foreground">{formatPrice(row.price)}</p>
                </div>
                <select
                  value={row.availability}
                  onChange={(event) => persist(row, { availability: event.target.value })}
                  className="h-9 rounded-lg border border-border bg-white px-2 text-xs font-bold outline-none focus:border-primary/60"
                  aria-label={`توفر ${row.name}`}
                >
                  {OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  defaultValue={row.price_override ?? ""}
                  onBlur={(event) => {
                    if (String(row.price_override ?? "") === event.target.value) return;
                    persist(row, { price_override: event.target.value });
                  }}
                  placeholder="سعر الفرع"
                  aria-label="سعر خاص للفرع"
                  className="num h-9 w-24 rounded-lg border border-border bg-white px-2 text-xs outline-none focus:border-primary/60"
                />
                {savingId === row.product_id ? <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> : null}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}