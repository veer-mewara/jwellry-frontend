import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));

import { ProductReviews } from "./product-reviews";

const reviews = {
  data: [],
  meta: { current_page: 1, last_page: 1 },
  summary: { average: null, count: 0, breakdown: {} },
  viewer: { signed_in: true, can_review: true, review: null },
};

function json(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_API_URL = "https://api.test";
  window.localStorage.setItem("sonaro_customer_token_v1", "expired-token");
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (url.includes("/reviews?page=")) return json(reviews);
    if (url.endsWith("/api/account/reviews") && init?.method === "POST") return json({ message: "Unauthenticated." }, 401);
    return json({}, 404);
  }));
});

afterEach(() => vi.unstubAllGlobals());

const SUCCESS = "Thank you! Your review has been submitted successfully.";
const pendingReview = { rating: 5, title: null, body: "Lovely finish and shine.", status: "pending" as const };

function serve(viewerReview: typeof pendingReview | { rating: number; title: null; body: string; status: "approved" | "rejected" } | null) {
  let current = viewerReview;
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (url.includes("/reviews?page=")) return json({ ...reviews, viewer: { ...reviews.viewer, review: current } });
    if (url.endsWith("/api/account/reviews") && init?.method === "POST") {
      current = pendingReview;
      // An older API still sends the approval wording; the page must not show it.
      return json({ message: "Thank you! Your review will appear once our team has checked it." }, 201);
    }
    return json({}, 404);
  }));
}

async function writeAndSubmit() {
  fireEvent.click(await screen.findByRole("button", { name: /review/ }));
  fireEvent.click(screen.getByRole("button", { name: "5 stars" }));
  fireEvent.change(document.querySelector('textarea[name="body"]')!, { target: { value: "Lovely finish and shine." } });
  fireEvent.submit(document.querySelector('textarea[name="body"]')!.closest("form")!);
}

function mentionsApproval() {
  return /approv|checked|waiting/i.test(document.body.textContent ?? "");
}

describe("after a review is submitted", () => {
  it("shows only a green 'submitted successfully' message, with no approval wording", async () => {
    serve(null);
    render(<ProductReviews productId={7} slug="ring" />);
    await writeAndSubmit();

    const notice = await screen.findByText(SUCCESS);
    expect(notice.className).toContain("isSuccess");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(mentionsApproval()).toBe(false);
  });

  it("does not mention approval in the form", async () => {
    serve(null);
    render(<ProductReviews productId={7} slug="ring" />);
    fireEvent.click(await screen.findByRole("button", { name: "Write a review" }));

    expect(mentionsApproval()).toBe(false);
    expect(screen.getByText("Your first name and last initial are shown.")).toBeTruthy();
  });
});

describe("a customer coming back to a product they reviewed", () => {
  it("is not told their review is waiting for approval", async () => {
    serve(pendingReview);
    render(<ProductReviews productId={7} slug="ring" />);

    await screen.findByRole("button", { name: "Edit your review" });
    expect(mentionsApproval()).toBe(false);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("is still told when a review was not published, so they can fix it", async () => {
    serve({ rating: 2, title: null, body: "Not as shown.", status: "rejected" });
    render(<ProductReviews productId={7} slug="ring" />);

    expect(await screen.findByText("Your review was not published. You can edit it and send it again.")).toBeTruthy();
  });
});

describe("a review that cannot be sent", () => {
  it("shows the problem in the error style, not green", async () => {
    serve(null);
    render(<ProductReviews productId={7} slug="ring" />);
    fireEvent.click(await screen.findByRole("button", { name: "Write a review" }));
    fireEvent.submit(document.querySelector('textarea[name="body"]')!.closest("form")!);

    const notice = await screen.findByText("Please choose a star rating.");
    expect(notice.className).not.toContain("isSuccess");
    expect(notice.getAttribute("role")).toBe("alert");
  });
});

describe("posting a review with an expired sign-in", () => {
  it("asks the customer to sign in again and forgets the dead token", async () => {
    render(<ProductReviews productId={7} slug="ring" />);
    fireEvent.click(await screen.findByRole("button", { name: "Write a review" }));
    fireEvent.click(screen.getByRole("button", { name: "5 stars" }));
    fireEvent.change(document.querySelector('textarea[name="body"]')!, { target: { value: "Lovely finish and shine." } });
    fireEvent.submit(document.querySelector('textarea[name="body"]')!.closest("form")!);

    await waitFor(() => expect(screen.getByText("Your sign-in has expired. Please sign in again to post your review.")).toBeTruthy());
    expect(window.localStorage.getItem("sonaro_customer_token_v1")).toBeNull();
    expect(screen.queryByText("Unauthenticated.")).toBeNull();
  });
});
