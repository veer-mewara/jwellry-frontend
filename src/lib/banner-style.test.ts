import { describe, expect, it } from "vitest";
import { bannerTextStyle, cssImageUrl } from "./banner-style";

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

describe("cssImageUrl", () => {
  it("wraps an image address in a quoted CSS url()", () => {
    expect(cssImageUrl("/media/banners/celeste.jpg")).toBe('url("/media/banners/celeste.jpg")');
    expect(cssImageUrl("https://api.example.com/media/banners/a b.jpg")).toBe('url("https://api.example.com/media/banners/a b.jpg")');
  });

  it("escapes quotes, backslashes and line breaks so the address cannot end the url() early", () => {
    expect(cssImageUrl('/x.jpg");background:url("https://evil.example/y')).toBe(
      'url("/x.jpg\\");background:url(\\"https://evil.example/y")',
    );
    expect(cssImageUrl("/x\\.jpg")).toBe('url("/x\\\\.jpg")');
    expect(cssImageUrl("/x\n.jpg")).toBe('url("/x\\a .jpg")');
  });

  it("gives nothing for a missing image", () => {
    expect(cssImageUrl(null)).toBeUndefined();
    expect(cssImageUrl(undefined)).toBeUndefined();
    expect(cssImageUrl("")).toBeUndefined();
  });
});
