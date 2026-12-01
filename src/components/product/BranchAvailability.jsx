import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRANCH_STOCK_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

const STYLES = {
  available: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  low: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  out: "bg-rose-500/10 text-rose-700 border-rose-500/20",
};

export default function BranchAvailability({ availability, productName }) {
  return (
    <div className="space-y-3">
      {availability.map((branch) => {
        const message = encodeURIComponent(
          `مرحبًا ${branch.name}، أنا مهتم بـ ${productName} — هل متوفر عندكم النهارده؟`,
        );
        return (
          <div key={branch.branch_id} className="rounded-2xl border border-border/80 bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold">{branch.name}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {branch.city} — {branch.area}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {branch.working_hours || "—"}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-extrabold",
                  STYLES[branch.availability] || STYLES.out,
                )}
              >
                {BRANCH_STOCK_LABELS[branch.availability] || "غير متوفر"}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-border/70 pt-3">
              {branch.whatsapp ? (
                <a
                  href={`https://wa.me/${branch.whatsapp}?text=${message}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500/10 text-[12px] font-bold text-emerald-700 transition-colors hover:bg-emerald-500/15"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  اسأل عن التوفر
                </a>
              ) : null}
              <a
                href={`tel:${(branch.phone || "").replace(/\s/g, "")}`}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[12px] font-bold transition-colors hover:border-primary hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5" />
                اتصل
              </a>
              {branch.maps_url ? (
                <a
                  href={branch.maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[12px] font-bold transition-colors hover:border-primary hover:text-primary"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  الخريطة
                </a>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}