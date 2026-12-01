export const inputClass =
  "h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-semibold outline-none transition-colors focus:border-primary/60";

export const textareaClass =
  "w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary/60";

export function Field({ label, hint, children, className }) {
  return (
    <label className={`block ${className || ""}`}>
      <span className="mb-1.5 block text-xs font-extrabold text-foreground">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}