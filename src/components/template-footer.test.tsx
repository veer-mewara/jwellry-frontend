import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/store-provider", () => ({ useStore: () => ({}) }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));

const site = { name: "Sonaaro", supportPhone: "+91 98765 43210", supportEmail: "care@example.com", facebookUrl: "", instagramUrl: "" };
vi.mock("@/components/site-settings-provider", () => ({ useSiteSettings: () => site }));

import { TemplateFooter } from "./index2-home";

describe("footer copyright", () => {
  it("names the store as Sonaaro", () => {
    render(<TemplateFooter />);

    const year = new Date().getFullYear();
    expect(screen.getByText(`© ${year} SONAARO. All rights reserved.`)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/SONAARAA/i);
  });

  it("follows the store name from the settings", () => {
    site.name = "Acme Jewels";
    render(<TemplateFooter />);

    expect(screen.getByText(/© \d{4} ACME JEWELS\. All rights reserved\./)).toBeTruthy();
    site.name = "Sonaaro";
  });
});
