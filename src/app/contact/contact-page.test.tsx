import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/components/contact-form", () => ({ ContactForm: () => null }));
vi.mock("@/lib/public-settings", () => ({
  getPublicSettings: () => Promise.resolve({ site: { supportPhone: "+91 98765 43210", supportEmail: "care@example.com" } }),
}));

import ContactPage from "./page";

describe("Contact Us page", () => {
  it("uses the new description", async () => {
    render(await ContactPage());

    expect(screen.getByText(
      "Whether you're looking for the perfect piece, have questions about our jewelry, or need assistance with an order, we're here to help. Our team is always happy to assist you.",
    )).toBeTruthy();
    expect(screen.queryByText(/just want to say hello/)).toBeNull();
  });
});
