/** An amount in the order's currency (the old screens always wrote "$"). Falls back to dollars for an unknown code. */
export function money(
  amount: string | number | null | undefined,
  currency?: string | null,
): string {
  const value = Number(amount ?? 0);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "USD").toUpperCase(),
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

/** Shown when a product has no picture, or its picture cannot be loaded. */
export const NO_IMAGE = "/images/noimage.jpg";

/**
 * A stored time as the old admin showed it (Angular `date: 'short'`, e.g. "10/16/26, 6:25 AM"). The server's
 * "YYYY-MM-DD HH:MM:SS" has no zone; like the old screens it is shown as written.
 */
export function shortDate(stamp: string | null | undefined): string {
  if (!stamp) return "—";
  const when = new Date(stamp.replace(" ", "T"));
  return Number.isNaN(when.getTime())
    ? stamp
    : when.toLocaleString("en-US", { dateStyle: "short", timeStyle: "short" });
}
