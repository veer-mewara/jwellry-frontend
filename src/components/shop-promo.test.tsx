import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBanner } from "@/lib/catalog-api";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => <img src={src} alt={alt} className={className} />,
}));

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

describe("shop page banner optional text", () => {
  it("shows only the image, linked and without the dark shading, when the heading and text are empty", () => {
    const { container } = render(<ShopPromo banner={banner({ heading: null, copy: "  " })} />);

    expect(container.textContent).toBe("");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Celeste shop collection" }).getAttribute("href")).toBe("/shop?collection=celeste");
    expect(container.querySelector(".shopPromo")?.classList.contains("shopPromoImageOnly")).toBe(true);
  });

  it("is not a link when there is no text and no link", () => {
    render(<ShopPromo banner={banner({ heading: null, copy: null, linkUrl: null })} />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "Celeste shop collection" })).toBeTruthy();
  });

  it("never shows the internal name as the heading", () => {
    const { container } = render(<ShopPromo banner={banner({ heading: null })} />);

    expect(screen.queryByRole("heading")).toBeNull();
    expect(container.textContent).not.toContain("Celeste shop collection");
    expect(screen.getByText(/Modern heirlooms/)).toBeTruthy();
    expect(container.querySelector(".shopPromo")?.classList.contains("shopPromoImageOnly")).toBe(false);
  });

  it("lets phones show the desktop image when there is no mobile image", () => {
    const { container, rerender } = render(<ShopPromo banner={banner()} />);
    // globals.css hides shopPromoDesktop on phones.
    expect(container.querySelector("img.shopPromoDesktop")).toBeNull();

    rerender(<ShopPromo banner={banner({ mobileImagePath: "/media/banners/celeste-mobile.jpg" })} />);
    expect(container.querySelector("img.shopPromoDesktop")).toBeTruthy();
    expect(container.querySelector("img.shopPromoMobile")).toBeTruthy();
  });
});
