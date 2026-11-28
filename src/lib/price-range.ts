export interface PriceBounds {
  min: number;
  max: number;
  step: number;
}

/**
 * The price slider's range: the cheapest piece rounded down and the dearest rounded up to a
 * whole step (₹1,000, or ₹100 when everything costs under ₹10,000). Null with no prices.
 */
export function priceBounds(prices: number[]): PriceBounds | null {
  const valid = prices.filter((price) => Number.isFinite(price) && price >= 0);
  if (!valid.length) return null;
  const highest = Math.max(...valid);
  const step = highest < 10000 ? 100 : 1000;
  const min = Math.floor(Math.min(...valid) / step) * step;
  const max = Math.max(Math.ceil(highest / step) * step, min + step);
  return { min, max, step };
}

/** A minPrice/maxPrice from the address, kept inside the range; null when missing or junk. */
export function readPriceParam(value: string | undefined, bounds: PriceBounds): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  return Math.min(Math.max(Number(value), bounds.min), bounds.max);
}

/** Whether a price is within the chosen range; a side that was not chosen has no limit. */
export function inPriceRange(price: number, min: number | null, max: number | null): boolean {
  return (min === null || price >= min) && (max === null || price <= max);
}
