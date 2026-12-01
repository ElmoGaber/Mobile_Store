import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { discountPercent, formatPrice, stockDot, stockLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProductCard({ product, className }) {
  const hasDiscount = product.discount_price && product.discount_price < product.price;
  const off = discountPercent(product.price, product.discount_price);
  const price = hasDiscount ? product.discount_price : product.price;

  return (
    <article className={cn("monolith lift group flex flex-col overflow-hidden", className)}>
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden bg-surface"
      >
        <Image
          src={(product.images || [])[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute start-3 top-3 flex flex-col gap-1.5">
          {off > 0 ? (
            <span className="rounded-full bg-destructive px-2.5 py-1 text-[11px] font-extrabold text-destructive-foreground shadow-sm">
              خصم {off}%
            </span>
          ) : null}
          {product.is_new ? (
            <span className="rounded-full bg-spark px-2.5 py-1 text-[11px] font-extrabold text-foreground shadow-sm">
              جديد
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{product.brand}</span>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="transition-colors hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground">{product.specs_summary}</p>

        <div className="mt-3 flex items-end gap-2">
          <span className="num text-lg font-extrabold tracking-tight">{formatPrice(price)}</span>
          {hasDiscount ? (
            <span className="num mb-0.5 text-xs font-semibold text-muted-foreground line-through">
              {formatPrice(product.price)}
            </span>
          ) : null}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
          <span className={cn("h-1.5 w-1.5 rounded-full", stockDot(product.stock_status))} />
          {stockLabel(product.stock_status)}
        </div>

        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="mt-4 inline-flex h-10 items-center justify-center rounded-full border border-border text-[13px] font-bold transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
        >
          عرض التفاصيل
        </Link>
      </div>
    </article>
  );
}