import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getProductDetail } from "@/lib/server-fns";
import ProductGallery from "@/components/product/ProductGallery";
import BranchAvailability from "@/components/product/BranchAvailability";
import ProductCard from "@/components/site/ProductCard";
import { discountPercent, formatPrice, stockDot, stockLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/products/$slug")({
  loader: async ({ params }) => {
    const result = await getProductDetail({ data: { slug: params.slug } });
    if (!result) throw notFound();
    return result;
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, specs, availability, related } = Route.useLoaderData();
  const hasDiscount = product.discount_price && product.discount_price < product.price;
  const off = discountPercent(product.price, product.discount_price);
  const price = hasDiscount ? product.discount_price : product.price;
  const bestBranch = availability.find((branch) => branch.availability === "available") || availability[0];
  const askMessage = encodeURIComponent(`مرحبًا، عايز أستفسر عن ${product.name} وسعره عندكم.`);

  return (
    <div className="shell py-8">
      <nav className="mb-6 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Link to="/" className="hover:text-primary">الرئيسية</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-primary">المتجر</Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-extrabold text-muted-foreground">
              {product.brand}
            </span>
            {product.is_new ? (
              <span className="rounded-full bg-spark px-3 py-1 text-[11px] font-extrabold">جديد</span>
            ) : null}
            {off > 0 ? (
              <span className="rounded-full bg-destructive px-3 py-1 text-[11px] font-extrabold text-destructive-foreground">
                خصم {off}%
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[38px]">{product.name}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">{product.specs_summary}</p>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <span className="num text-[34px] font-extrabold leading-none">{formatPrice(price)}</span>
            {hasDiscount ? (
              <span className="num text-base font-semibold text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold">
              <span className={cn("h-1.5 w-1.5 rounded-full", stockDot(product.stock_status))} />
              {stockLabel(product.stock_status)}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {bestBranch?.whatsapp ? (
              <a
                href={`https://wa.me/${bestBranch.whatsapp}?text=${askMessage}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-extrabold text-primary-foreground shadow-[0_18px_36px_-20px_hsl(var(--primary))] transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" />
                تواصل مع الفرع
              </a>
            ) : null}
            <Link
              to="/assistant"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-5 text-[15px] font-bold transition-colors hover:border-primary hover:text-primary"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              اسأل المساعد عنه
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" />{product.warranty || "ضمان الوكيل"}</span>
            <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-primary" />توصيل لكل المحافظات</span>
          </div>

          {product.description ? (
            <div className="mt-7 border-t border-border/70 pt-6">
              <h2 className="text-sm font-extrabold">عن المنتج</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{product.description}</p>
            </div>
          ) : null}

          {specs.length ? (
            <div className="mt-7 border-t border-border/70 pt-6">
              <h2 className="text-sm font-extrabold">المواصفات التقنية</h2>
              <dl className="mt-3 overflow-hidden rounded-2xl border border-border/80">
                {specs.map((spec, index) => (
                  <div
                    key={spec.id}
                    className={cn(
                      "grid grid-cols-[38%_62%] gap-3 px-4 py-3 text-sm",
                      index % 2 === 0 ? "bg-surface" : "bg-card",
                    )}
                  >
                    <dt className="font-semibold text-muted-foreground">{spec.label}</dt>
                    <dd className="font-bold">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="mt-7 border-t border-border/70 pt-6">
            <h2 className="text-sm font-extrabold">التوفر في الفروع</h2>
            <p className="mb-3 mt-1 text-xs text-muted-foreground">
              التوفر محدّث من نظام الفروع — الأفضل تتأكد بالاتصال قبل الزيارة.
            </p>
            <BranchAvailability availability={availability} productName={product.name} />
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold">منتجات مشابهة</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}