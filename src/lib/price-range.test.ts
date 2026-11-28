import { describe, expect, it } from "vitest";
import { inPriceRange, priceBounds, readPriceParam } from "./price-range";

describe("priceBounds", () => {
  it("rounds the cheapest piece down and the dearest up to a whole step", () => {
    expect(priceBounds([1053.74, 63867.96, 195509.51])).toEqual({ min: 1000, max: 196000, step: 1000 });
  });

  it("uses a finer step when every piece is cheap", () => {
    expect(priceBounds([450, 1960])).toEqual({ min: 400, max: 2000, step: 100 });
  });

  it("still gives a usable range for a single price", () => {
    expect(priceBounds([30000])).toEqual({ min: 30000, max: 31000, step: 1000 });
  });

  it("gives nothing when there are no prices", () => {
    expect(priceBounds([])).toBeNull();
  });
});

describe("readPriceParam", () => {
  const bounds = { min: 1000, max: 196000, step: 1000 };

  it("reads a price inside the range", () => {
    expect(readPriceParam("25000", bounds)).toBe(25000);
  });

  it("ignores missing, junk, and out-of-range values", () => {
    expect(readPriceParam(undefined, bounds)).toBeNull();
    expect(readPriceParam("abc", bounds)).toBeNull();
    expect(readPriceParam("-5", bounds)).toBeNull();
    expect(readPriceParam("999999999", bounds)).toBe(196000);
    expect(readPriceParam("10", bounds)).toBe(1000);
  });
});

describe("inPriceRange", () => {
  it("keeps prices between the chosen minimum and maximum", () => {
    expect(inPriceRange(20000, 10000, 30000)).toBe(true);
    expect(inPriceRange(9999, 10000, 30000)).toBe(false);
    expect(inPriceRange(30001, 10000, 30000)).toBe(false);
  });

  it("has no limit on a side that was not chosen", () => {
    expect(inPriceRange(500, null, 30000)).toBe(true);
    expect(inPriceRange(900000, 10000, null)).toBe(true);
  });
});
