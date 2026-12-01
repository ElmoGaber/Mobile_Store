import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUp, Bot, Loader2, MapPin, Sparkles } from "lucide-react";
import { askAssistant } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/assistant")({
  head: () => ({
    meta: [
      { title: "المساعد الذكي | مدار تِك" },
      { name: "description", content: "اسأل مساعد مدار الذكي عن أي موبايل أو أكسسوار، ورشّح لك الأنسب لميزانيتك من كتالوج المتجر الحقيقي." },
    ],
  }),
  component: AssistantPage,
});

const GREETING = {
  role: "assistant",
  content:
    "أهلًا بيك في مدار تِك 👋 أنا مساعد مدار. قوللي ميزانيتك واستخدامك (تصوير، ألعاب، شغل) وأنا أرشّح لك أنسب جهاز من المتجر — أو اسألني عن أي منتج أو عرض.",
};

const QUICK = [
  "عايز موبايل تصوير تحت ٣٠ ألف",
  "قارن بين آيفون 16 برو ماكس و S24 ألترا",
  "إيه أفضل سماعة لاسلكية عندكم؟",
  "عندكم شاحن سريع للآيفون؟",
];

function AssistantPage() {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || loading) return;

    const history = [...messages, { role: "user", content }];
    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const payload = history
        .filter((message) => message.content)
        .map((message) => ({ role: message.role, content: message.content }))
        .slice(-8);
      const result = await askAssistant({ data: { messages: payload } });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.reply, products: result.products, failed: result.failed },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "حصلت مشكلة في الاتصال بالمساعد. جرّب تاني أو تواصل مع أقرب فرع.",
          failed: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shell py-8 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">المساعد الذكي</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-[38px]">مساعد مدار</h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
            بيرد من كتالوج المتجر الحقيقي فقط — أسعار ومواصفات وتوفر الفروع من قاعدة البيانات، من غير اختراع معلومات.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          متصل بالكتالوج
        </span>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <section className="monolith flex h-[calc(100vh-320px)] min-h-[480px] flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn("flex items-start gap-2.5", message.role === "user" ? "flex-row-reverse" : "")}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full",
                    message.role === "user" ? "bg-foreground text-background" : "bg-primary/10 text-primary",
                  )}
                >
                  {message.role === "user" ? <ArrowUp className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </span>

                <div className={cn("max-w-[85%] space-y-2.5", message.role === "user" ? "items-end text-end" : "")}>
                  <div
                    className={cn(
                      "whitespace-pre-line rounded-2xl px-4 py-3 text-[14px] leading-relaxed",
                      message.role === "user"
                        ? "rounded-te-md bg-primary text-primary-foreground"
                        : "rounded-ts-md border border-border/80 bg-surface text-foreground",
                      message.failed ? "border-destructive/30 bg-destructive/5 text-destructive" : "",
                    )}
                  >
                    {message.content}
                  </div>

                  {message.products?.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {message.products.map((product) => (
                        <Link
                          key={product.slug}
                          to="/products/$slug"
                          params={{ slug: product.slug }}
                          className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-2.5 transition-colors hover:border-primary/40"
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface">
                            {product.image_url ? (
                              <Image src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-[13px] font-bold">{product.name}</p>
                            <p className="num text-[12px] font-extrabold text-primary">
                              {formatPrice(product.discount_price || product.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {message.failed ? (
                    <Link to="/branches" className="inline-flex items-center gap-1.5 text-[12px] font-bold text-primary hover:underline">
                      <MapPin className="h-3.5 w-3.5" />
                      تواصل مع أقرب فرع
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </span>
                <span className="inline-flex items-center gap-2 rounded-2xl border border-border/80 bg-surface px-4 py-3 text-xs font-bold text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  بيدور في الكتالوج…
                </span>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="border-t border-border/70 bg-card p-3 sm:p-4"
          >
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                maxLength={600}
                placeholder="اكتب سؤالك… مثال: عايز موبايل بطارية قوية تحت ٢٠ ألف"
                className="max-h-32 min-h-[48px] flex-1 resize-none rounded-2xl border border-border bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-primary/50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="إرسال"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowUp className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">
              المساعد بيستخدم بيانات المتجر فقط، ومش بيطلب أي بيانات شخصية.
            </p>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="monolith p-5">
            <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-primary" />
              جرّب تسأل
            </h2>
            <div className="mt-3 space-y-2">
              {QUICK.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => send(prompt)}
                  disabled={loading}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-start text-[12px] font-semibold leading-snug transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[1.4rem] border border-primary/15 bg-primary/[0.05] p-5">
            <h3 className="text-sm font-extrabold">محتاج تشوف الجهاز بنفسك؟</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              كل فروعنا فيها أجهزة للتجربة، وتقدر تسأل الفرع عن التوفر قبل ما تروح.
            </p>
            <Link to="/branches" className="mt-3 inline-flex text-xs font-extrabold text-primary hover:underline">
              شوف الفروع
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}