import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/image", () => ({ default: () => null }));

import { CategoryCarousel, type CategorySlide } from "./category-carousel";

function slides(...names: string[]): CategorySlide[] {
  return names.map((name) => ({ slug: name.toLowerCase(), name, image: `/media/categories/${name.toLowerCase()}.jpg` }));
}

function cardNames() {
  return Array.from(document.querySelectorAll("a")).map((link) => link.textContent);
}

function middleCard() {
  return document.querySelector(".categoryFlowActive")?.textContent;
}

describe("Shop by category", () => {
  it("is the 3D carousel even with two categories, each shown once", () => {
    render(<CategoryCarousel categories={slides("Bracelets", "Pendants")} />);

    expect(document.querySelector(".categoryFlow")).not.toBeNull();
    expect(cardNames()).toEqual(["Bracelets", "Pendants"]);
    expect(screen.getByRole("button", { name: "Next category" })).toBeTruthy();
  });

  it("does not repeat four categories", () => {
    render(<CategoryCarousel categories={slides("Rings", "Earrings", "Necklaces", "Pendants")} />);

    expect(cardNames()).toEqual(["Rings", "Earrings", "Necklaces", "Pendants"]);
  });

  it("does not repeat five or more categories", () => {
    render(<CategoryCarousel categories={slides("Rings", "Earrings", "Bracelets", "Pendants", "Chains")} />);

    expect(cardNames()).toEqual(["Rings", "Earrings", "Bracelets", "Pendants", "Chains"]);
  });

  it("wraps round with the arrows", () => {
    render(<CategoryCarousel categories={slides("Rings", "Earrings", "Necklaces")} />);

    expect(middleCard()).toBe("Rings");
    fireEvent.click(screen.getByRole("button", { name: "Next category" }));
    expect(middleCard()).toBe("Earrings");
    fireEvent.click(screen.getByRole("button", { name: "Previous category" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous category" }));
    expect(middleCard()).toBe("Necklaces");
  });

  it("shows a single category without arrows", () => {
    render(<CategoryCarousel categories={slides("Rings")} />);

    expect(cardNames()).toEqual(["Rings"]);
    expect(screen.queryByRole("button", { name: "Next category" })).toBeNull();
  });

  it("links every card to its category in the shop", () => {
    render(<CategoryCarousel categories={slides("Bracelets", "Pendants")} />);

    expect(screen.getByText("Pendants").closest("a")?.getAttribute("href")).toBe("/shop?category=pendants");
  });
});
