import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

const PROMPTS = [
  "عايز موبايل بكاميرا حلوة تحت ٣٠ ألف",
  "قارن بين S24 ألترا و آيفون 16 برو",
  "إيه أفضل شاحن سريع لآيفون؟",
];

export default function AssistantCta() {
  return (
    <section className="shell">
      <div className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-bl from-primary/[0.07] via-white to-spark/[0.10] p-7 sm:p-12">
        <div className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              المساعد الذكي
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[36px]">
              قولنا ميزانيتك واستخدامك… وإحنا نختار لك
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              المساعد بيقرأ كتالوج المتجر الحقيقي فقط — أسعار ومواصفات وتوفر الفروع من قاعدة البيانات، من غير أي تخمين.
            </p>
            <Link
              to="/assistant"
              className="group mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-extrabold text-primary-foreground shadow-[0_18px_36px_-20px_hsl(var(--primary))] transition-transform hover:-translate-y-0.5"
            >
              ابدأ المحادثة
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {PROMPTS.map((prompt, index) => (
              <Link
                key={prompt}
                to="/assistant"
                className="flex items-center gap-3 rounded-2xl border border-border bg-white/80 p-3.5 text-sm font-semibold backdrop-blur transition-all hover:border-primary/40 hover:shadow-[0_18px_36px_-28px_rgba(245,158,11,0.6)]"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="leading-snug">{prompt}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}