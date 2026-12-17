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

  it("shows the desktop image on phones too when there is no mobile image", () => {
    const { container } = render(<HomePromo promo={promo()} />);

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/media/banners/festive.jpg");
    // globals.css hides index2PromoDesktop on phones, so it must not be set without a mobile image.
    expect(container.querySelector("img.index2PromoDesktop")).toBeNull();
  });

  it("shows the heading, text and link from the admin", () => {
    render(<HomePromo promo={promo()} />);

    expect(screen.getByRole("link", { name: "Festive gold, 15% off making" }).getAttribute("href")).toBe("/shop?collection=festive");
    expect(screen.getByText("Until Diwali.")).toBeTruthy();
  });

  it("shows only the image, linked, when the heading and text are empty", () => {
    const { container } = render(<HomePromo promo={promo({ heading: null, copy: " " })} />);

    expect(container.textContent).toBe("");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Festive offer" }).getAttribute("href")).toBe("/shop?collection=festive");
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/media/banners/festive.jpg");
  });

  it("is not a link when there is no text and no link", () => {
    render(<HomePromo promo={promo({ heading: null, copy: null, linkUrl: null })} />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "Festive offer" })).toBeTruthy();
  });

  it("leaves out just the part that is empty", () => {
    const { container, rerender } = render(<HomePromo promo={promo({ heading: null })} />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryByText("Special Offer")).toBeNull();
    expect(screen.getByText("Until Diwali.")).toBeTruthy();

    rerender(<HomePromo promo={promo({ copy: null })} />);
    expect(screen.getByRole("heading", { name: "Festive gold, 15% off making" })).toBeTruthy();
    expect(container.querySelector(".cs_promo_desc")).toBeNull();
  });

  it("falls back to the theme offer when there is no promo banner", () => {
    const { container } = render(<HomePromo promo={undefined} />);

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/assets/img/offer-banner-1.jpg");
    expect(screen.getByRole("link", { name: "Up to 20% Off" }).getAttribute("href")).toBe("/shop");
  });
});
