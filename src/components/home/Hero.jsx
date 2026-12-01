import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Search, ShieldCheck, Sparkles, Truck, Wallet } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { HERO_IMAGE } from "@/lib/media";

const CHIPS = ["آيفون تحت 50 ألف", "أفضل كاميرا", "سماعات لاسلكية", "شاحن سريع"];

const TRUST = [
  { icon: ShieldCheck, label: "ضمان الوكيل" },
  { icon: Truck, label: "توصيل سريع" },
  { icon: Wallet, label: "تقسيط 0%" },
];

export default function Hero({ productCount = 0, branchCount = 0 }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  const submit = (event) => {
    event.preventDefault();
    navigate({ to: "/products", search: term.trim() ? { q: term.trim() } : {} });
  };

  return (
    <section className="relative overflow-hidden aurora">
      <div className="pointer-events-none absolute inset-0 grid-fade opacity-60" aria-hidden="true" />
      <div className="shell relative grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
        <div className="rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-primary backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            {productCount ? `${productCount} منتج أصلي متاح الآن في ${branchCount} فروع` : "إصدارات 2026 متوفرة الآن"}
          </span>

          <h1 className="mt-6 text-[40px] font-extrabold leading-[1.08] tracking-tight sm:text-[56px] lg:text-[62px]">
            موبايلك القادم
            <br />
            <span className="bg-gradient-to-l from-primary via-primary to-spark bg-clip-text text-transparent">
              من غير أي تخمين
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted-foreground">
            قارن المواصفات، اعرف المتوفر فعليًا في أقرب فرع، واسأل مساعدنا الذكي يرشّح لك الجهاز المناسب لميزانيتك.
          </p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="ابحث عن جهاز، ماركة، أو أكسسوار…"
                aria-label="ابحث في المتجر"
                className="h-[54px] w-full rounded-full border border-border bg-white ps-12 pe-4 text-[15px] shadow-[0_10px_30px_-24px_rgba(15,23,42,0.5)] outline-none transition-shadow focus:border-primary/40 focus:shadow-[0_0_0_4px_hsl(var(--primary)/0.10)]"
              />
            </div>
            <Button type="submit" className="h-[54px] rounded-full px-7 text-[15px] font-bold shadow-[0_18px_36px_-20px_hsl(var(--primary))]">
              ابحث
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-[54px] rounded-full border-border bg-white/80 px-5 text-[15px] font-bold backdrop-blur hover:border-primary hover:text-primary"
            >
              <Link to="/assistant">
                <Sparkles className="me-2 h-4 w-4 text-primary" />
                اسأل AI
              </Link>
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {CHIPS.map((chip) => (
              <Link
                key={chip}
                to="/assistant"
                className="rounded-full border border-border/80 bg-white/60 px-3 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur transition-colors hover:border-primary/40 hover:text-primary"
              >
                {chip}
              </Link>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            {TRUST.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 text-[13px] font-bold text-foreground/80">
                <Icon className="h-4 w-4 text-primary" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative rise" style={{ animationDelay: "120ms" }}>
          <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-primary/15 via-transparent to-spark/20 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2.2rem] border border-white/70 bg-white shadow-[0_40px_90px_-50px_rgba(15,23,42,0.55)]">
            <Image src={HERO_IMAGE} alt="هاتف ذكي فاخر بإضاءة استوديو" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 rounded-2xl border border-white/25 bg-white/15 p-3.5 backdrop-blur-xl">
              <div className="text-white">
                <p className="text-[11px] font-semibold text-white/80">ضمان الوكيل على كل الأجهزة</p>
                <p className="text-[15px] font-extrabold">أجهزة أصلية 100%</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-foreground">
                فاتورة ضريبية
              </span>
            </div>
          </div>
          <div className="absolute -start-3 top-8 hidden rounded-2xl border border-border bg-white/90 px-4 py-3 shadow-[0_20px_40px_-28px_rgba(15,23,42,0.6)] backdrop-blur sm:block">
            <p className="text-[10px] font-bold text-muted-foreground">متوفر في</p>
            <p className="text-lg font-extrabold leading-none">{branchCount || 4} فروع</p>
          </div>
        </div>
      </div>
    </section>
  );
}