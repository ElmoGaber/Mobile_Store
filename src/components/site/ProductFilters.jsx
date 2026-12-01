import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

const AVAILABILITY = [
  { value: "", label: "كل الحالات" },
  { value: "in_stock", label: "متوفر" },
  { value: "low_stock", label: "كمية محدودة" },
  { value: "out_of_stock", label: "غير متوفر" },
];

const SORTS = [
  { value: "newest", label: "الأحدث" },
  { value: "price_asc", label: "السعر: الأقل أولًا" },
  { value: "price_desc", label: "السعر: الأعلى أولًا" },
];

const fieldClass =
  "h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-semibold outline-none transition-colors focus:border-primary/50";

export default function ProductFilters({ search, categories, brands, onChange, total }) {
  const [term, setTerm] = useState(search.q || "");

  const patch = (values) => onChange(values);

  return (
    <div className="monolith p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-extrabold">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          تصفية النتائج
          <span className="num rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
            {total} منتج
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            setTerm("");
            patch({ q: undefined, brand: undefined, category: undefined, availability: undefined, minPrice: undefined, maxPrice: undefined, sort: undefined });
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground transition-colors hover:text-destructive"
        >
          <X className="h-3.5 w-3.5" />
          مسح الفلاتر
        </button>
      </div>

      <form
        className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          patch({ q: term.trim() || undefined });
        }}
      >
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="ابحث بالاسم…"
            aria-label="بحث"
            className={`${fieldClass} ps-9`}
          />
        </div>

        <select
          value={search.category || ""}
          onChange={(event) => patch({ category: event.target.value || undefined })}
          aria-label="التصنيف"
          className={fieldClass}
        >
          <option value="">كل التصنيفات</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={search.brand || ""}
          onChange={(event) => patch({ brand: event.target.value || undefined })}
          aria-label="الماركة"
          className={fieldClass}
        >
          <option value="">كل الماركات</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.name}>
              {brand.name}
            </option>
          ))}
        </select>

        <select
          value={search.availability || ""}
          onChange={(event) => patch({ availability: event.target.value || undefined })}
          aria-label="التوفر"
          className={fieldClass}
        >
          {AVAILABILITY.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={search.sort || "newest"}
          onChange={(event) => patch({ sort: event.target.value })}
          aria-label="الترتيب"
          className={fieldClass}
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-2">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            defaultValue={search.minPrice ?? ""}
            onBlur={(event) => patch({ minPrice: event.target.value ? Number(event.target.value) : undefined })}
            placeholder="أقل سعر"
            aria-label="أقل سعر"
            className={fieldClass}
          />
          <span className="text-muted-foreground">—</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            defaultValue={search.maxPrice ?? ""}
            onBlur={(event) => patch({ maxPrice: event.target.value ? Number(event.target.value) : undefined })}
            placeholder="أعلى سعر"
            aria-label="أعلى سعر"
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          className="h-11 rounded-xl bg-foreground px-5 text-sm font-extrabold text-background transition-opacity hover:opacity-90 lg:col-span-1"
        >
          تطبيق البحث
        </button>
      </form>
    </div>
  );
}