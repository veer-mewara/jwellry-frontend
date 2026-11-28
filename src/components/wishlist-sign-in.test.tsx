import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const promptSignIn = vi.fn();
vi.mock("@/lib/sign-in-prompt", () => ({ promptSignIn: (...args: unknown[]) => promptSignIn(...args) }));

import { StoreProvider, useStore } from "./store-provider";

function LikeButton() {
  const { toggleWishlist, isWishlisted, wishlist } = useStore();
  return (
    <>
      <button onClick={() => toggleWishlist(7)}>{isWishlisted(7) ? "Unlike" : "Like"}</button>
      <span data-testid="count">{wishlist.length}</span>
    </>
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("{}", { status: 200 }))));
  window.localStorage.clear();
  promptSignIn.mockClear();
});

afterEach(() => vi.unstubAllGlobals());

describe("Like (wishlist) needs a signed-in customer", () => {
  it("asks a signed-out shopper to sign in instead of saving the piece", async () => {
    render(<StoreProvider><LikeButton /></StoreProvider>);

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Like" })));

    expect(promptSignIn).toHaveBeenCalledWith("Sign in to save pieces to your wishlist.");
    expect(screen.getByTestId("count").textContent).toBe("0");
    expect(window.localStorage.getItem("sonaro_wishlist_v1") ?? "[]").toBe("[]");
  });

  it("saves and removes the piece for a signed-in customer", async () => {
    window.localStorage.setItem("sonaro_customer_token_v1", "token-1");
    render(<StoreProvider><LikeButton /></StoreProvider>);
    // The provider reads the saved wishlist just after it mounts; click once it has.
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Like" })));
    expect(screen.getByTestId("count").textContent).toBe("1");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Unlike" })));
    expect(screen.getByTestId("count").textContent).toBe("0");
    expect(promptSignIn).not.toHaveBeenCalled();
  });
});
