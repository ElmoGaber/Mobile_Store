import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, Percent, Tag } from "lucide-react";
import { listOffers } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_site/offers")({
  head: () => ({
    meta: [
      { title: "العروض | مدار تِك" },
      { name: "description", content: "كل عروض وخصومات مدار تِك الحالية على الموبايلات والأكسسوارات مع تواريخ الصلاحية." },
    ],
  }),
  loader: () => listOffers(),
  component: OffersPage,
});

function offerPrice(product, percent) {
  if (product.discount_price && product.discount_price < product.price) return product.discount_price;
  return Math.round((product.price * (100 - percent)) / 100);
}

function OffersPage() {
  const offers = Route.useLoaderData();

  return (
    <div className="shell py-10">
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">العروض</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-[40px]">عروض سارية دلوقتي</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
          كل عرض موضّح فيه السعر قبل وبعد، ونسبة الخصم، ومدة الصلاحية.
        </p>
      </header>

      {offers.length === 0 ? (
        <div className="monolith flex flex-col items-center gap-3 px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Tag className="h-6 w-6" />
          </span>
          <h2 className="text-lg font-extrabold">مفيش عروض نشطة حاليًا</h2>
          <p className="max-w-sm text-sm text-muted-foreground">تابعنا قريبًا، أو تصفح المتجر بالأسعار العادية.</p>
          <Link to="/products" className="mt-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">
            تصفح المتجر
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {offers.map((offer) => (
            <section key={offer.id} className="monolith overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 bg-surface p-5 sm:p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-extrabold text-primary-foreground">
                    <Percent className="h-3 w-3" />
                    خصم حتى {offer.discount_percent}%
                  </span>
                  <h2 className="mt-3 text-xl font-extrabold sm:text-2xl">{offer.title}</h2>
                  {offer.description ? (
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{offer.description}</p>
                  ) : null}
                </div>
                <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5 text-primary" />
                  {formatDate(offer.start_date)} — {formatDate(offer.end_date)}
                </p>
              </div>

              {offer.products.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">لم تُضف منتجات لهذا العرض بعد.</p>
              ) : (
                <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
                  {offer.products.map((product) => {
                    const now = offerPrice(product, offer.discount_percent);
                    const pct = Math.round(((product.price - now) / product.price) * 100);
                    return (
                      <Link
                        key={product.id}
                        to="/products/$slug"
                        params={{ slug: product.slug }}
                        className="group flex gap-3 rounded-2xl border border-border/80 p-3 transition-colors hover:border-primary/40"
                      >
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                          <Image
                            src={(product.images || [])[0]}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{product.brand}</p>
                          <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug">{product.name}</p>
                          <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="num text-base font-extrabold">{formatPrice(now)}</span>
                            <span className="num text-[11px] font-semibold text-muted-foreground line-through">
                              {formatPrice(product.price)}
                            </span>
                          </div>
                          <span className="mt-1 inline-block rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-extrabold text-destructive">
                            وفّر {pct}%
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}