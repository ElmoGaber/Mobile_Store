import { Link } from "@tanstack/react-router";
import { Percent, Timer } from "lucide-react";
import { discountPercent, formatPrice } from "@/lib/format";

function offerPrice(product, percent) {
  if (product.discount_price && product.discount_price < product.price) return product.discount_price;
  return Math.round((product.price * (100 - percent)) / 100);
}

export default function OfferBanner({ offers }) {
  const visible = (offers || []).slice(0, 3);
  if (visible.length === 0) return null;

  return (
    <section className="shell">
      <div className="relative overflow-hidden rounded-[2rem] bg-foreground px-6 py-10 text-background sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -start-16 h-64 w-64 rounded-full bg-spark/20 blur-3xl" aria-hidden="true" />

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
              <Percent className="h-3.5 w-3.5" />
              عروض الأسبوع
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[38px]">خصومات حقيقية على أجهزة مختارة</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
              الأسعار مخفّضة على الكاش والتقسيط، والكمية محدودة لكل فرع.
            </p>
          </div>
          <Link
            to="/offers"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-foreground transition-colors hover:bg-spark"
          >
            كل العروض
          </Link>
        </div>

        <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
          {visible.map((offer) => {
            const product = offer.products?.[0];
            const price = product ? offerPrice(product, offer.discount_percent) : null;
            const off = product ? discountPercent(product.price, price) : offer.discount_percent;

            return (
              <Link
                key={offer.id}
                to="/offers"
                className="group rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur transition-colors hover:border-white/30 hover:bg-white/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-sm font-bold leading-snug">{offer.title}</p>
                  <span className="num shrink-0 rounded-full bg-spark px-2 py-0.5 text-[11px] font-extrabold text-foreground">
                    -{off}%
                  </span>
                </div>
                {product ? (
                  <div className="mt-3 flex items-end gap-2">
                    <span className="num text-lg font-extrabold">{formatPrice(price)}</span>
                    <span className="num mb-0.5 text-xs text-white/50 line-through">{formatPrice(product.price)}</span>
                  </div>
                ) : null}
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/60">
                  <Timer className="h-3.5 w-3.5" />
                  {offer.products?.length || 0} منتجات في العرض
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}