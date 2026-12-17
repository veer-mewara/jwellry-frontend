import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBanner } from "@/lib/catalog-api";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/components/store-provider", () => ({ useStore: () => ({}) }));
vi.mock("@/components/site-settings-provider", () => ({ useSiteSettings: () => ({ name: "Sonaro" }) }));

import { HeroSlider } from "./index2-home";

function hero(overrides: Partial<StorefrontBanner> = {}): StorefrontBanner {
  return {
    id: 1,
    name: "Celeste shop collection",
    placement: "homepage_hero",
    heading: "The Celeste collection",
    copy: "Modern heirlooms for the moments that stay with you.",
    textColor: null,
    imagePath: "/media/banners/celeste.jpg",
    mobileImagePath: null,
    linkUrl: "/shop",
    ...overrides,
  };
}

describe("HeroSlider text colour", () => {
  it("shows the heading and short text in the colour chosen in the admin", () => {
    render(<HeroSlider banners={[hero({ textColor: "#ffffff" })]} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" }).style.color).toBe("rgb(255, 255, 255)");
    expect(screen.getByText("Modern heirlooms for the moments that stay with you.").style.color).toBe("rgb(255, 255, 255)");
  });

  it("keeps the theme colours when none was chosen", () => {
    render(<HeroSlider banners={[hero()]} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" }).getAttribute("style")).toBeNull();
  });

  it("ignores a colour that is not #rrggbb", () => {
    render(<HeroSlider banners={[hero({ textColor: "red;background:url(https://evil.example/x)" })]} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" }).getAttribute("style")).toBeNull();
  });
});

describe("HeroSlider images", () => {
  function slide(container: HTMLElement): HTMLElement {
    return container.querySelector(".index2HeroSlide") as HTMLElement;
  }

  it("gives phones the mobile image chosen in the admin", () => {
    const { container } = render(<HeroSlider banners={[hero({ mobileImagePath: "/media/banners/celeste-mobile.jpg" })]} />);

    expect(slide(container).style.getPropertyValue("--hero-image")).toBe('url("/media/banners/celeste.jpg")');
    expect(slide(container).style.getPropertyValue("--hero-image-mobile")).toBe('url("/media/banners/celeste-mobile.jpg")');
  });

  it("leaves phones on the desktop image when there is no mobile image", () => {
    const { container } = render(<HeroSlider banners={[hero()]} />);

    expect(slide(container).style.getPropertyValue("--hero-image")).toBe('url("/media/banners/celeste.jpg")');
    expect(slide(container).style.getPropertyValue("--hero-image-mobile")).toBe("");
  });

  it("shows the theme picture when there is no hero banner", () => {
    const { container } = render(<HeroSlider banners={[]} />);

    expect(slide(container).style.getPropertyValue("--hero-image")).toBe('url("/assets/img/hero-bg-1.jpg")');
    expect(slide(container).style.getPropertyValue("--hero-image-mobile")).toBe("");
  });

  it("does not let an image address add other styles", () => {
    const { container } = render(<HeroSlider banners={[hero({ imagePath: '/x.jpg");color:red;background:url("https://evil.example/y' })]} />);

    expect(slide(container).style.color).toBe("");
    expect(slide(container).style.getPropertyValue("--hero-image")).toContain('\\"');
  });
});

describe("HeroSlider optional text", () => {
  it.each([
    ["missing", null],
    ["empty", ""],
    ["only spaces", "   "],
  ])("shows only the image when the heading and text are %s", (_, empty) => {
    const { container } = render(<HeroSlider banners={[hero({ heading: empty, copy: empty })]} />);

    expect(container.textContent).toBe("");
    expect(screen.queryByRole("heading")).toBeNull();
    expect((container.querySelector(".index2HeroSlide") as HTMLElement).style.getPropertyValue("--hero-image")).toBe('url("/media/banners/celeste.jpg")');
  });

  it("takes its height from the image, not the text, when there is no text", () => {
    const { container, rerender } = render(<HeroSlider banners={[hero({ heading: null, copy: null })]} />);
    const classes = () => [...(container.querySelector(".index2HeroSlide") as HTMLElement).classList];
    expect(classes()).toContain("index2HeroImageOnly");
    expect(classes()).not.toContain("index2HeroPortrait");

    rerender(<HeroSlider banners={[hero({ heading: null, copy: null, mobileImagePath: "/media/banners/celeste-mobile.jpg" })]} />);
    expect(classes()).toContain("index2HeroPortrait");

    rerender(<HeroSlider banners={[hero({ mobileImagePath: "/media/banners/celeste-mobile.jpg" })]} />);
    expect(classes()).not.toContain("index2HeroImageOnly");
    expect(classes()).not.toContain("index2HeroPortrait");
  });

  it("makes the whole image the link when there is no text", () => {
    render(<HeroSlider banners={[hero({ heading: null, copy: null, linkUrl: "/collections/bridal" })]} />);

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("/collections/bridal");
    expect(links[0].getAttribute("aria-label")).toBe("Celeste shop collection");
  });

  it("is a plain described image when there is no text and no link", () => {
    render(<HeroSlider banners={[hero({ heading: null, copy: null, linkUrl: null })]} />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "Celeste shop collection" })).toBeTruthy();
  });

  it("shows no heading or name when only the short text is filled in", () => {
    render(<HeroSlider banners={[hero({ heading: null })]} />);

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByText("Celeste shop collection")).toBeNull();
    expect(screen.getByText("Modern heirlooms for the moments that stay with you.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Shop Now" })).toBeTruthy();
  });

  it("shows no stand-in text when only the heading is filled in", () => {
    const { container } = render(<HeroSlider banners={[hero({ copy: null })]} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" })).toBeTruthy();
    expect(screen.getByText("Celeste shop collection")).toBeTruthy();
    expect(container.querySelector(".cs_hero_subtitle")).toBeNull();
  });

  it("keeps the theme text when there is no hero banner at all", () => {
    render(<HeroSlider banners={[]} />);

    expect(screen.getByRole("heading", { name: "Timeless Elegance in Every Piece" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Shop Now" })).toBeTruthy();
  });
});
