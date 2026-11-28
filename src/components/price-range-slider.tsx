"use client";

import { useState } from "react";
import { formatINR } from "@/lib/pricing";
import type { PriceBounds } from "@/lib/price-range";

export interface PriceRange {
  min: number | null;
  max: number | null;
}

/**
 * The shop's "Price" filter: two handles on one track for the lowest and highest price.
 * In the desktop form it sends minPrice / maxPrice as hidden fields (empty while a handle is at
 * the end of the track, so the address stays clean); the mobile sheet listens with onChange.
 */
export function PriceRangeSlider({ bounds, min, max, onChange }: {
  bounds: PriceBounds;
  min: number | null;
  max: number | null;
  onChange?: (range: PriceRange) => void;
}) {
  const [low, setLow] = useState(min ?? bounds.min);
  const [high, setHigh] = useState(max ?? bounds.max);

  const span = bounds.max - bounds.min;
  const lowPercent = ((low - bounds.min) / span) * 100;
  const highPercent = ((high - bounds.min) / span) * 100;
  const chosen = (nextLow: number, nextHigh: number): PriceRange => ({
    min: nextLow > bounds.min ? nextLow : null,
    max: nextHigh < bounds.max ? nextHigh : null,
  });

  function changeLow(value: number) {
    const next = Math.min(value, high);
    setLow(next);
    onChange?.(chosen(next, high));
  }

  function changeHigh(value: number) {
    const next = Math.max(value, low);
    setHigh(next);
    onChange?.(chosen(low, next));
  }

  const range = chosen(low, high);

  return (
    <div className="priceRange">
      <span className="priceRangeTitle">Price</span>
      <div className="priceRangeTrack" style={{ "--low": `${lowPercent}%`, "--high": `${highPercent}%` } as React.CSSProperties}>
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={bounds.step}
          value={low}
          onChange={(event) => changeLow(Number(event.target.value))}
          aria-label="Minimum price"
          aria-valuetext={formatINR(low)}
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={bounds.step}
          value={high}
          onChange={(event) => changeHigh(Number(event.target.value))}
          aria-label="Maximum price"
          aria-valuetext={formatINR(high)}
        />
      </div>
      <div className="priceRangeValues">
        <span>{formatINR(low)}</span>
        <span>{formatINR(high)}</span>
      </div>
      <input type="hidden" name="minPrice" value={range.min ?? ""} />
      <input type="hidden" name="maxPrice" value={range.max ?? ""} />
    </div>
  );
}
