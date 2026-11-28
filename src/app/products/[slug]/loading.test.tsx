import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Loading from "./loading";

describe("opening a product", () => {
  it("shows an animated placeholder straight away while the piece loads", () => {
    render(<Loading />);

    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toContain("Bringing your piece into the light");
    expect(document.querySelector(".productLoadingGem")).not.toBeNull();
    expect(document.querySelectorAll(".productLoadingLine").length).toBeGreaterThan(2);
  });
});
