import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <span data-image={alt} /> }));

import { CollectionShowcase } from "./collection-showcase";

const collections = [
  { slug: "aurelia", name: "Aurelia", image: "/media/collections/aurelia.jpg", count: 5 },
  { slug: "luna", name: "Luna", image: "/media/collections/luna.jpg", count: 1 },
];

describe("Shop by Collection", () => {
  it("shows each collection with its photo, linking to its pieces in the shop", () => {
    render(<CollectionShowcase collections={collections} />);

    expect(screen.getByRole("heading", { name: "Shop by Collection" })).toBeTruthy();
    const aurelia = screen.getByRole("link", { name: /Aurelia/ });
    expect(aurelia.getAttribute("href")).toBe("/shop?collection=aurelia");
    expect(aurelia.textContent).toContain("5 pieces");
    expect(screen.getByRole("link", { name: /Luna/ }).textContent).toContain("1 piece");
    expect(document.querySelectorAll("[data-image]")).toHaveLength(2);
  });

  it("is left out when there are no collections to show", () => {
    const { container } = render(<CollectionShowcase collections={[]} />);

    expect(container.innerHTML).toBe("");
  });
});
