import { Link } from "@tanstack/react-router";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";

export default function BranchTeaser({ branches }) {
  if (!branches?.length) return null;

  return (
    <section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {branches.slice(0, 4).map((branch) => (
          <div key={branch.id} className="monolith flex flex-col p-5 transition-shadow hover:shadow-[0_28px_60px_-40px_rgba(15,23,42,0.5)]">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
              <MapPin className="h-3 w-3 text-primary" />
              {branch.city}
            </span>
            <h3 className="mt-3 text-[15px] font-extrabold leading-snug">{branch.name}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{branch.address}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {branch.working_hours}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-4">
              <a
                href={`tel:${(branch.phone || "").replace(/\s/g, "")}`}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[12px] font-bold transition-colors hover:border-primary hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5" />
                اتصل
              </a>
              {branch.whatsapp ? (
                <a
                  href={`https://wa.me/${branch.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500/10 text-[12px] font-bold text-emerald-700 transition-colors hover:bg-emerald-500/15"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  واتساب
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <Link to="/branches" className="text-sm font-bold text-primary hover:underline">
          شوف كل الفروع والمواعيد
        </Link>
      </div>
    </section>
  );
}