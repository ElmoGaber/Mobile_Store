import { Link } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/site/SiteHeader";

const CATEGORIES = [
  { label: "موبايلات", to: "/products" },
  { label: "تابلت", to: "/products" },
  { label: "شواحن", to: "/products" },
  { label: "سماعات", to: "/products" },
  { label: "جرابات", to: "/products" },
];

const LINKS = [
  { label: "العروض", to: "/offers" },
  { label: "الفروع", to: "/branches" },
  { label: "المساعد الذكي", to: "/assistant" },
  { label: "لوحة التحكم", to: "/admin" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 bg-surface">
      <div className="shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-heading text-lg font-extrabold">مدار تِك</span>
          </div>
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-muted-foreground">
            موبايلات وأكسسوارات أصلية بضمان الوكيل، وأسعار واضحة، وفروع تقدر تلمس فيها الجهاز قبل ما تشتريه.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide">تسوّق</h3>
          <ul className="mt-4 space-y-2.5">
            {CATEGORIES.map((c) => (
              <li key={c.label}>
                <Link to={c.to} className="text-[15px] text-muted-foreground transition-colors hover:text-primary">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide">المتجر</h3>
          <ul className="mt-4 space-y-2.5">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-[15px] text-muted-foreground transition-colors hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold tracking-wide">تواصل معنا</h3>
          <ul className="mt-4 space-y-3 text-[15px] text-muted-foreground">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <span dir="ltr" className="num">16888</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>القاهرة · الجيزة · الإسكندرية</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="shell flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} مدار تِك. جميع الحقوق محفوظة.</p>
          <p>ضمان الوكيل · استبدال خلال ١٤ يومًا · فاتورة ضريبية</p>
        </div>
      </div>
    </footer>
  );
}