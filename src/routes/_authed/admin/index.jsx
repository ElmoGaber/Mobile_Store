import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Boxes, Package, Percent, Store, Tags } from "lucide-react";
import { getAdminStats } from "@/lib/admin-fns";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  loader: () => getAdminStats(),
  component: AdminOverview,
});

const CARDS = [
  { key: "products", label: "المنتجات", icon: Package, to: "/admin/products" },
  { key: "categories", label: "التصنيفات", icon: Tags, to: "/admin/catalog" },
  { key: "branches", label: "الفروع", icon: Store, to: "/admin/branches" },
  { key: "activeOffers", label: "عروض نشطة", icon: Percent, to: "/admin/offers" },
];

function AdminOverview() {
  const stats = Route.useLoaderData();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold sm:text-3xl">نظرة عامة</h1>
        <p className="mt-1 text-sm text-muted-foreground">ملخص سريع لحالة المتجر وآخر التحديثات.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {CARDS.map((card) => (
          <Link
            key={card.key}
            to={card.to}
            className="monolith group p-4 transition-shadow hover:shadow-[0_24px_50px_-40px_rgba(15,23,42,0.6)] sm:p-5"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <card.icon className="h-5 w-5" />
            </span>
            <p className="num mt-3 text-2xl font-extrabold">{stats[card.key]}</p>
            <p className="text-xs font-bold text-muted-foreground">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="monolith overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
            <h2 className="text-sm font-extrabold">آخر تحديثات المنتجات</h2>
            <Link to="/admin/products" className="text-xs font-bold text-primary hover:underline">
              إدارة المنتجات
            </Link>
          </div>
          <div className="divide-y divide-border/70">
            {stats.recentProducts.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted-foreground">لا توجد منتجات بعد.</p>
            ) : (
              stats.recentProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{product.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {product.brand} · {formatDate(product.updated_date)}
                    </p>
                  </div>
                  <span className="num shrink-0 text-sm font-extrabold">{formatPrice(product.price)}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <div className="space-y-4">
          <section className="monolith p-5">
            <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              يحتاج متابعة
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="num font-extrabold text-foreground">{stats.lowStock}</span> منتج بحالة مخزون غير «متوفر».
            </p>
            <Link to="/admin/products" className="mt-3 inline-flex text-xs font-extrabold text-primary hover:underline">
              حدّث المخزون
            </Link>
          </section>

          <section className="monolith p-5">
            <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
              <Boxes className="h-4 w-4 text-primary" />
              آخر العروض
            </h2>
            <ul className="mt-2 space-y-2">
              {stats.recentOffers.length === 0 ? (
                <li className="text-sm text-muted-foreground">لا توجد عروض بعد.</li>
              ) : (
                stats.recentOffers.map((offer) => (
                  <li key={offer.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-semibold">{offer.title}</span>
                    <span className="num shrink-0 text-xs font-extrabold text-primary">{offer.discount_percent}%</span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}