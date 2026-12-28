export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const inrShort = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)} L` : inr(n);

export function fmtDate(iso: string | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Sensitive identifiers are always masked in the interface. */
export function mask(value: string): string {
  if (!value) return "-";
  if (value.length <= 4) return "••••";
  return `${value.slice(0, 2)}${"•".repeat(value.length - 4)}${value.slice(-2)}`;
}
