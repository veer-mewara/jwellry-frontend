import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { ShopMobileFilters } from "./shop-mobile-filters";

const groups = [
  { name: "sort", label: "Sort by", value: "", options: [{ value: "", label: "Featured" }] },
  { name: "metal", label: "Metal", value: "", options: [{ value: "", label: "Any metal" }, { value: "gold", label: "Gold" }] },
];

describe("mobile filter sheet price", () => {
  it("has a Price tab with the range slider, applied with the other filters", () => {
    render(<ShopMobileFilters groups={groups} search="" inStock={false} onlyNew={false} price={{ bounds: { min: 1000, max: 196000, step: 1000 }, min: null, max: null }} />);

    fireEvent.click(screen.getByRole("button", { name: /Filter/ }));
    fireEvent.click(screen.getByRole("tab", { name: "Price" }));
    fireEvent.change(screen.getByLabelText("Maximum price"), { target: { value: "50000" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(push).toHaveBeenLastCalledWith("/shop?maxPrice=50000");
  });

  it("counts a chosen price as an active filter", () => {
    render(<ShopMobileFilters groups={groups} search="" inStock={false} onlyNew={false} price={{ bounds: { min: 1000, max: 196000, step: 1000 }, min: 10000, max: null }} />);

    expect(screen.getByRole("button", { name: "Filter (1)" })).toBeTruthy();
  });
});
