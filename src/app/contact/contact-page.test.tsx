import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/components/contact-form", () => ({ ContactForm: () => null }));

const settings = vi.hoisted(() => ({
  site: { supportPhone: "+91 98765 43210", supportEmail: "care@example.com", address: "" },
}));
vi.mock("@/lib/public-settings", () => ({ getPublicSettings: () => Promise.resolve(settings) }));

import ContactPage from "./page";

describe("Contact Us page", () => {
  beforeEach(() => {
    settings.site.address = "Showroom 4, MG Road,\nJaipur 302001";
  });

  it("uses the new description", async () => {
    render(await ContactPage());

    expect(screen.getByText(
      "Whether you're looking for the perfect piece, have questions about our jewelry, or need assistance with an order, we're here to help. Our team is always happy to assist you.",
    )).toBeTruthy();
    expect(screen.queryByText(/just want to say hello/)).toBeNull();
  });

  it("shows the address from Admin → Settings, one line per line", async () => {
    const { container } = render(await ContactPage());

    const visit = screen.getByText("Visit Us").nextElementSibling as HTMLElement;
    expect(visit.textContent).toBe("Showroom 4, MG Road,Jaipur 302001");
    expect(visit.querySelectorAll("br")).toHaveLength(1);
    expect(container.textContent).not.toContain("Aishwarya");
  });

  it("escapes markup in the address instead of rendering it", async () => {
    settings.site.address = "<img src=x onerror=alert(1)>Shop 1";

    const { container } = render(await ContactPage());

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("<img src=x onerror=alert(1)>Shop 1")).toBeTruthy();
  });

  it("skips blank lines and trims each line", async () => {
    settings.site.address = "  Shop 1  \r\n\r\n  Pali 306401 ";

    render(await ContactPage());

    const visit = screen.getByText("Visit Us").nextElementSibling as HTMLElement;
    expect(visit.textContent).toBe("Shop 1Pali 306401");
    expect(visit.querySelectorAll("br")).toHaveLength(1);
  });
});
