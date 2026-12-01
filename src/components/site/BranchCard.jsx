import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";

export default function BranchCard({ branch }) {
  const message = encodeURIComponent(`مرحبًا ${branch.name}، عايز أستفسر عن توفر منتج عندكم.`);

  return (
    <article className="monolith flex flex-col p-5 transition-shadow hover:shadow-[0_28px_60px_-40px_rgba(15,23,42,0.5)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-2.5 py-1 text-[11px] font-extrabold text-primary">
            <MapPin className="h-3 w-3" />
            {branch.city}
          </span>
          <h2 className="mt-3 text-lg font-extrabold leading-snug">{branch.name}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{branch.address}</p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-[13px] text-muted-foreground">
        <p className="inline-flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          {branch.working_hours || "المواعيد غير متاحة"}
        </p>
        <p className="inline-flex items-center gap-2">
          <Phone className="h-4 w-4 text-primary" />
          <span dir="ltr" className="num font-semibold">{branch.phone}</span>
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
        {branch.whatsapp ? (
          <a
            href={`https://wa.me/${branch.whatsapp}?text=${message}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500/10 text-[13px] font-bold text-emerald-700 transition-colors hover:bg-emerald-500/15"
          >
            <MessageCircle className="h-4 w-4" />
            واتساب
          </a>
        ) : null}
        <a
          href={`tel:${(branch.phone || "").replace(/\s/g, "")}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[13px] font-bold transition-colors hover:border-primary hover:text-primary"
        >
          <Phone className="h-4 w-4" />
          اتصل
        </a>
        {branch.maps_url ? (
          <a
            href={branch.maps_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[13px] font-bold transition-colors hover:border-primary hover:text-primary"
          >
            <Navigation className="h-4 w-4" />
            الاتجاهات
          </a>
        ) : null}
      </div>
    </article>
  );
}