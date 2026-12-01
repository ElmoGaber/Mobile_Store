import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Image } from "@/components/ui/image";
import { BRAND_LOGO } from "@/lib/media";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "الرئيسية", to: "/" },
  { label: "المتجر", to: "/products" },
  { label: "العروض", to: "/offers" },
  { label: "الفروع", to: "/branches" },
  { label: "المساعد الذكي", to: "/assistant" },
];

export function BrandMark({ className }) {
  return (
    <span
      className={cn(
        "grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-[0_12px_26px_-14px_rgba(245,158,11,0.55)] ring-1 ring-border/60",
        className,
      )}
    >
      <Image src={BRAND_LOGO} alt="مدار تِك" className="h-full w-full object-cover" />
    </span>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5" aria-label="مدار تِك">
          <BrandMark />
          <span className="leading-none">
            <span className="block font-heading text-lg font-extrabold tracking-tight">مدار تِك</span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.22em] text-muted-foreground">
              MADAR TECH
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-full px-4 py-2 text-[15px] font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="hidden rounded-full sm:inline-flex" aria-label="ابحث في المتجر">
            <Link to="/products">
              <Search className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild className="hidden h-11 rounded-full px-5 text-[15px] font-bold shadow-[0_14px_30px_-16px_hsl(var(--primary))] sm:inline-flex">
            <Link to="/assistant">
              <Sparkles className="me-2 h-4 w-4" />
              اسأل المساعد
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-full lg:hidden" aria-label="القائمة">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-xs">
              <SheetTitle className="text-start font-heading text-lg font-extrabold">القائمة</SheetTitle>
              <nav className="mt-6 flex flex-col gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    activeProps={{ className: "bg-secondary text-foreground" }}
                    activeOptions={{ exact: item.to === "/" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Button asChild className="mt-6 h-12 w-full rounded-full text-base font-bold">
                <Link to="/assistant" onClick={() => setOpen(false)}>
                  <Sparkles className="me-2 h-4 w-4" />
                  اسأل المساعد الذكي
                </Link>
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}