import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import { listProducts } from "@/lib/server-fns";
import ProductFilters from "@/components/site/ProductFilters";
import ProductCard from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";

const SORT_VALUES = ["newest", "price_asc", "price_desc"];
const AVAILABILITY_VALUES = ["in_stock", "low_stock", "out_of_stock"];

const toNumber = (value) => {
  const parsed = Number(value);
  return value !== undefined && value !== "" && !Number.isNaN(parsed) ? parsed : undefined;
};

export const Route = createFileRoute("/_site/products/")({
  head: () => ({
    meta: [
      { title: "المتجر | مدار تِك" },
      { name: "description", content: "كل الموبايلات والتابلت والأكسسوارات المتوفرة في مدار تِك بأسعار وتوفر حقيقي." },
    ],
  }),
  validateSearch: (search) => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q.trim() : undefined,
    brand: typeof search.brand === "string" && search.brand ? search.brand : undefined,
    category: typeof search.category === "string" && search.category ? search.category : undefined,
    availability: AVAILABILITY_VALUES.includes(search.availability) ? search.availability : undefined,
    minPrice: toNumber(search.minPrice),
    maxPrice: toNumber(search.maxPrice),
    sort: SORT_VALUES.includes(search.sort) ? search.sort : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => listProducts({ data: deps }),
  component: ProductsPage,
});

function ProductsPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();

  const [extra, setExtra] = useState([]);
  const [cursor, setCursor] = useState(data.nextCursor);
  const [loading, setLoading] = useState(false);
  const filterKey = JSON.stringify(search);

  useEffect(() => {
    setExtra([]);
    setCursor(data.nextCursor);
  }, [filterKey, data.nextCursor]);

  const items = [...data.items, ...extra];

  const patch = (values) => {
    navigate({ to: "/products", search: (prev) => ({ ...prev, ...values }) });
  };

  const loadMore = async () => {
    if (!cursor || loading) return;
    setLoading(true);
    try {
      const next = await listProducts({ data: { ...search, cursor } });
      setExtra((prev) => [...prev, ...next.items]);
      setCursor(next.nextCursor);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shell py-10">
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">المتجر</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-[40px]">كل الأجهزة والأكسسوارات</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
          فلتر بالميزانية أو الماركة، وشوف المتوفر فعليًا في فروعنا.
        </p>
      </header>

      <ProductFilters
        search={search}
        categories={data.categories}
        brands={data.brands}
        total={data.total}
        onChange={patch}
      />

      {items.length === 0 ? (
        <div className="monolith mt-8 flex flex-col items-center gap-3 px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-secondary text-muted-foreground">
            <PackageSearch className="h-6 w-6" />
          </span>
          <h2 className="text-lg font-extrabold">مفيش نتائج مطابقة</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            جرّب توسّع نطاق السعر أو تشيل بعض الفلاتر، أو اسأل المساعد الذكي يرشّح لك بديل.
          </p>
          <Button variant="outline" className="mt-2 rounded-full" onClick={() => patch({ q: undefined, brand: undefined, category: undefined, availability: undefined, minPrice: undefined, maxPrice: undefined })}>
            مسح الفلاتر
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {cursor ? (
            <div className="mt-9 flex justify-center">
              <Button
                onClick={loadMore}
                disabled={loading}
                variant="outline"
                className="h-11 rounded-full px-7 text-sm font-bold"
              >
                {loading ? "بيحمّل…" : "عرض المزيد"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}