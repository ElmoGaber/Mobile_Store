import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Search } from "lucide-react";
import { listBranches } from "@/lib/server-fns";
import BranchCard from "@/components/site/BranchCard";

export const Route = createFileRoute("/_site/branches")({
  head: () => ({
    meta: [
      { title: "الفروع | مدار تِك" },
      { name: "description", content: "فروع مدار تِك في القاهرة والجيزة والإسكندرية — عناوين، مواعيد، أرقام واتساب وخرائط." },
    ],
  }),
  loader: () => listBranches(),
  component: BranchesPage,
});

function BranchesPage() {
  const branches = Route.useLoaderData();
  const [term, setTerm] = useState("");

  const cities = useMemo(() => [...new Set(branches.map((branch) => branch.city))], [branches]);
  const filtered = branches.filter((branch) => {
    const haystack = `${branch.name} ${branch.city} ${branch.area || ""} ${branch.address}`;
    return haystack.toLowerCase().includes(term.trim().toLowerCase());
  });

  return (
    <div className="shell py-10">
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">الفروع</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-[40px]">فروعنا القريبة منك</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
          كل فرع له مخزونه وأسعاره. اختار الفرع الأقرب واسأله مباشرة عن أي منتج.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="ابحث بالمدينة أو المنطقة…"
            aria-label="ابحث عن فرع"
            className="h-12 w-full rounded-full border border-border bg-white ps-11 pe-4 text-sm font-semibold outline-none transition-colors focus:border-primary/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setTerm(city)}
              className="rounded-full border border-border px-3.5 py-2 text-xs font-bold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="monolith mt-8 flex flex-col items-center gap-2 px-6 py-16 text-center">
          <MapPin className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-lg font-extrabold">مفيش فرع مطابق للبحث</h2>
          <p className="text-sm text-muted-foreground">جرّب تكتب اسم مدينة أو منطقة تانية.</p>
        </div>
      ) : (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((branch) => (
            <BranchCard key={branch.id} branch={branch} />
          ))}
        </div>
      )}
    </div>
  );
}