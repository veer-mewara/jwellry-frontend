import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The phone images are picked by CSS (jsdom does not apply media queries), so check the rules
// themselves: inside the phone media query the home banners must switch to their mobile image.
const css = readFileSync(path.resolve(__dirname, "globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** The body of every top-level block whose header matches, e.g. "@media (max-width: 650px)". */
function blocks(source: string, header: string): string[] {
  const found: string[] = [];
  let depth = 0;
  let start = -1;
  let current = "";
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") {
      if (depth === 0) {
        current = source.slice(source.lastIndexOf("}", i) + 1, i).trim();
        start = i + 1;
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && current === header) found.push(source.slice(start, i));
    }
  }
  return found;
}

/** The declarations of a rule whose selector list includes the selector. */
function rule(source: string, selector: string): string {
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  let declarations = "";
  for (const match of source.matchAll(pattern)) {
    const selectors = match[1].split(",").map((part) => part.trim());
    if (selectors.includes(selector)) declarations += match[2];
  }
  return declarations.replace(/\s+/g, " ");
}

const phone = blocks(css, "@media (max-width: 650px)").join("\n");
const topLevel = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");

describe("home banner images on phones", () => {
  it("the hero uses its desktop image, and on phones the mobile image when there is one", () => {
    expect(rule(topLevel, ".index2HeroSlide")).toContain("background-image: var(--hero-image)");
    expect(rule(phone, ".index2HeroSlide")).toContain("background-image: var(--hero-image-mobile, var(--hero-image))");
  });

  it("the phone rule for the hero comes after the general one, so it wins on phones", () => {
    // Same selector, same specificity: whichever is later in the file applies.
    const generalInFile = css.indexOf("background-image: var(--hero-image);");
    const phoneInFile = css.lastIndexOf("background-image: var(--hero-image-mobile, var(--hero-image));");
    expect(generalInFile).toBeGreaterThan(-1);
    expect(phoneInFile).toBeGreaterThan(generalInFile);
  });

  it("the promo hides its mobile image on large screens and swaps on phones", () => {
    expect(rule(topLevel, ".index2PromoMobile")).toContain("display: none");
    expect(rule(phone, ".index2PromoDesktop")).toContain("display: none");
    expect(rule(phone, ".index2PromoMobile")).toContain("display: block");
  });
});

describe("banners without text", () => {
  it("the hero keeps the shape of its image instead of shrinking to nothing", () => {
    const general = rule(topLevel, ".index2Home .index2HeroImageOnly .cs_hero_content");
    expect(general).toContain("height: auto");
    expect(general).toContain("padding: 0");
    expect(general).toContain("aspect-ratio: 1600 / 750");
    expect(rule(phone, ".index2Home .index2HeroPortrait .cs_hero_content")).toContain("aspect-ratio: 900 / 1200");
  });

  it("the shop banner is not darkened", () => {
    expect(rule(topLevel, ".shopPromoImageOnly::after")).toContain("content: none");
  });
});
