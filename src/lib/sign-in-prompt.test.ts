import { afterEach, describe, expect, it, vi } from "vitest";

const fire = vi.fn();
vi.mock("sweetalert2", () => ({ default: { fire: (...args: unknown[]) => fire(...args) } }));

import { promptSignIn, signInHref } from "./sign-in-prompt";

afterEach(() => {
  fire.mockReset();
  window.history.replaceState(null, "", "/");
});

describe("sign-in prompt", () => {
  it("sends the shopper back to the page they were on after signing in", () => {
    window.history.replaceState(null, "", "/shop?category=rings");

    expect(signInHref()).toBe("/account?next=%2Fshop%3Fcategory%3Drings");
  });

  it("shows a styled popup and opens sign-in when they agree", async () => {
    window.history.replaceState(null, "", "/products/ring");
    fire.mockResolvedValue({ isConfirmed: true });
    const go = vi.fn();

    await promptSignIn("Sign in to save pieces to your wishlist.", go);

    expect(fire).toHaveBeenCalledWith(expect.objectContaining({ text: "Sign in to save pieces to your wishlist.", confirmButtonText: "Sign in", showCancelButton: true }));
    expect(go).toHaveBeenCalledWith("/account?next=%2Fproducts%2Fring");
  });

  it("stays on the page when they choose not now", async () => {
    fire.mockResolvedValue({ isConfirmed: false });
    const go = vi.fn();

    await promptSignIn("Sign in to save pieces to your wishlist.", go);

    expect(go).not.toHaveBeenCalled();
  });
});
