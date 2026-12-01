export function formatPrice(value) {
  const n = Number(value) || 0;
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 0 })} ج.م`;
}

export function discountPercent(price, discounted) {
  const base = Number(price) || 0;
  const now = Number(discounted) || 0;
  if (!base || !now || now >= base) return 0;
  return Math.round(((base - now) / base) * 100);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const STOCK_LABELS = {
  in_stock: "متوفر",
  low_stock: "كمية محدودة",
  out_of_stock: "غير متوفر",
};

export const STOCK_DOTS = {
  in_stock: "bg-emerald-500",
  low_stock: "bg-amber-500",
  out_of_stock: "bg-rose-400",
};

export function stockLabel(status) {
  return STOCK_LABELS[status] || "غير متوفر";
}

export function stockDot(status) {
  return STOCK_DOTS[status] || "bg-rose-400";
}

export const BRANCH_STOCK_LABELS = {
  available: "متوفر",
  low: "كمية محدودة",
  out: "غير متوفر",
};