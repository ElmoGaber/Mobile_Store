export default function BrandRow({ brands }) {
  if (!brands?.length) return null;

  return (
    <section className="border-y border-border/70 bg-white">
      <div className="shell flex flex-wrap items-center justify-center gap-x-10 gap-y-4 py-6">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">ماركات موثوقة</span>
        {brands.map((brand) => (
          <span
            key={brand.id}
            className="text-sm font-extrabold tracking-tight text-foreground/45 transition-colors hover:text-foreground"
          >
            {brand.name}
          </span>
        ))}
      </div>
    </section>
  );
}