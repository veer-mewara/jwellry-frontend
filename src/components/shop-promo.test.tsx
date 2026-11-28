import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBanner } from "@/lib/catalog-api";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/image", () => ({ default: () => null }));

import { ShopPromo } from "./shop-promo";

function banner(overrides: Partial<StorefrontBanner> = {}): StorefrontBanner {
  return {
    id: 5, name: "Celeste shop collection", placement: "shop_top", heading: "The Celeste collection",
    copy: "Modern heirlooms for the moments that stay with you.", textColor: null,
    imagePath: "/media/banners/celeste.jpg", mobileImagePath: null, linkUrl: "/shop?collection=celeste",
    ...overrides,
  };
}

describe("shop page banner", () => {
  it("shows the heading, text and link", () => {
    render(<ShopPromo banner={banner()} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" })).toBeTruthy();
    expect(screen.getByText("Featured collection")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Explore now" }).getAttribute("href")).toBe("/shop?collection=celeste");
  });

  it("uses the text colour chosen in the admin for the heading and text", () => {
    render(<ShopPromo banner={banner({ textColor: "#b8962e" })} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" }).style.color).toBe("rgb(184, 150, 46)");
    expect(screen.getByText(/Modern heirlooms/).style.color).toBe("rgb(184, 150, 46)");
  });

  it("keeps the readable default colours when none was chosen", () => {
    render(<ShopPromo banner={banner()} />);

    expect(screen.getByRole("heading", { name: "The Celeste collection" }).getAttribute("style")).toBeNull();
  });
});
