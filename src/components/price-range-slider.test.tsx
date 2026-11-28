import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PriceRangeSlider } from "./price-range-slider";

const bounds = { min: 1000, max: 196000, step: 1000 };

function hidden(name: string) {
  return document.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
}

describe("PriceRangeSlider", () => {
  it("is titled Price and shows the whole range by default", () => {
    render(<PriceRangeSlider bounds={bounds} min={null} max={null} />);

    expect(screen.getByText("Price")).toBeTruthy();
    expect((screen.getByLabelText("Minimum price") as HTMLInputElement).value).toBe("1000");
    expect((screen.getByLabelText("Maximum price") as HTMLInputElement).value).toBe("196000");
    expect(screen.getByText("₹1,000")).toBeTruthy();
    expect(screen.getByText("₹1,96,000")).toBeTruthy();
    // Nothing is sent while the whole range is chosen, so the shop address stays clean.
    expect(hidden("minPrice")?.value).toBe("");
    expect(hidden("maxPrice")?.value).toBe("");
  });

  it("sends the chosen range with the form", () => {
    render(<PriceRangeSlider bounds={bounds} min={null} max={null} />);

    fireEvent.change(screen.getByLabelText("Minimum price"), { target: { value: "10000" } });
    fireEvent.change(screen.getByLabelText("Maximum price"), { target: { value: "75000" } });

    expect(hidden("minPrice")?.value).toBe("10000");
    expect(hidden("maxPrice")?.value).toBe("75000");
    expect(screen.getByText("₹10,000")).toBeTruthy();
    expect(screen.getByText("₹75,000")).toBeTruthy();
  });

  it("never lets the minimum pass the maximum", () => {
    render(<PriceRangeSlider bounds={bounds} min={20000} max={30000} />);

    fireEvent.change(screen.getByLabelText("Minimum price"), { target: { value: "50000" } });

    expect((screen.getByLabelText("Minimum price") as HTMLInputElement).value).toBe("30000");
  });

  it("reports changes when used inside the mobile sheet", () => {
    const onChange = vi.fn();
    render(<PriceRangeSlider bounds={bounds} min={null} max={null} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Maximum price"), { target: { value: "50000" } });

    expect(onChange).toHaveBeenLastCalledWith({ min: null, max: 50000 });
  });
});
