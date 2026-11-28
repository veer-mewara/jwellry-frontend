import { describe, expect, it } from "vitest";
import { bannerTextStyle } from "./banner-style";

describe("bannerTextStyle", () => {
  it("uses a six-digit colour chosen in the admin", () => {
    expect(bannerTextStyle("#ffffff")).toEqual({ color: "#ffffff" });
    expect(bannerTextStyle("#B8962E")).toEqual({ color: "#B8962E" });
  });

  it("keeps the theme colours when no colour was chosen", () => {
    expect(bannerTextStyle(null)).toBeUndefined();
    expect(bannerTextStyle(undefined)).toBeUndefined();
    expect(bannerTextStyle("")).toBeUndefined();
  });

  it("ignores anything that is not exactly #rrggbb", () => {
    for (const value of ["red", "#fff", "#ffffff;background:url(x)", "url(https://evil.example)", "#ffffff\n", "expression(alert(1))"]) {
      expect(bannerTextStyle(value)).toBeUndefined();
    }
  });
});
