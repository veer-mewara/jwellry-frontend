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
