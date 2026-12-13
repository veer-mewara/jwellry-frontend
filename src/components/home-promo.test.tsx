import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBanner } from "@/lib/catalog-api";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
// A plain <img> so the test can see which pictures are used.
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => <img src={src} alt={alt} className={className} />,
}));
vi.mock("@/components/store-provider", () => ({ useStore: () => ({}) }));
vi.mock("@/components/site-settings-provider", () => ({ useSiteSettings: () => ({ name: "Sonaro" }) }));

import { HomePromo } from "./index2-home";

function promo(overrides: Partial<StorefrontBanner> = {}): StorefrontBanner {
  return {
    id: 7, name: "Festive offer", placement: "homepage_promo", heading: "Festive gold, 15% off making",
    copy: "Until Diwali.", textColor: null, imagePath: "/media/banners/festive.jpg", mobileImagePath: null,
    linkUrl: "/shop?collection=festive", ...overrides,
  };
}

describe("home page promo banner", () => {
  it("shows the desktop image, and the mobile image for phones", () => {
    const { container } = render(<HomePromo promo={promo({ mobileImagePath: "/media/banners/festive-mobile.jpg" })} />);

    expect(container.querySelector("img.index2PromoDesktop")?.getAttribute("src")).toBe("/media/banners/festive.jpg");
    expect(container.querySelector("img.index2PromoMobile")?.getAttribute("src")).toBe("/media/banners/festive-mobile.jpg");
  });

  it("shows only the desktop image when there is no mobile image", () => {
    const { container } = render(<HomePromo promo={promo()} />);

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img.index2PromoDesktop")?.getAttribute("src")).toBe("/media/banners/festive.jpg");
  });

  it("shows the heading, text and link from the admin", () => {
    render(<HomePromo promo={promo()} />);

    expect(screen.getByRole("link", { name: "Festive gold, 15% off making" }).getAttribute("href")).toBe("/shop?collection=festive");
    expect(screen.getByText("Until Diwali.")).toBeTruthy();
  });

  it("falls back to the theme offer when there is no promo banner", () => {
    const { container } = render(<HomePromo promo={undefined} />);

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/assets/img/offer-banner-1.jpg");
    expect(screen.getByRole("link", { name: "Up to 20% Off" }).getAttribute("href")).toBe("/shop");
  });
});
