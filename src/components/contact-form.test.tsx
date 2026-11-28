import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fire = vi.fn((...args: unknown[]) => { void args; return Promise.resolve({}); });
vi.mock("sweetalert2", () => ({ default: { fire: (...args: unknown[]) => fire(...args) } }));

import { ContactForm } from "./contact-form";

const THANKS = "Thank you for reaching out to us. We truly appreciate your interest and look forward to assisting you. Our team will be in touch with you shortly.";

function fillAndSend() {
  fireEvent.change(document.querySelector('input[name="first_name"]')!, { target: { value: "Asha" } });
  fireEvent.change(document.querySelector('input[name="last_name"]')!, { target: { value: "Mehta" } });
  fireEvent.change(document.querySelector('input[name="email"]')!, { target: { value: "asha@example.com" } });
  fireEvent.change(document.querySelector('textarea[name="message"]')!, { target: { value: "Do you resize rings?" } });
  fireEvent.submit(document.querySelector("form")!);
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_API_URL = "https://api.test";
  fire.mockClear();
});

afterEach(() => vi.unstubAllGlobals());

describe("contact form", () => {
  it("thanks the sender in a styled popup and clears the form", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ message: "Message sent." }), { status: 201 }))));
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    render(<ContactForm />);

    await act(async () => fillAndSend());

    expect(fire).toHaveBeenCalledWith(expect.objectContaining({ icon: "success", text: THANKS }));
    expect(alert).not.toHaveBeenCalled();
    expect((document.querySelector('input[name="first_name"]') as HTMLInputElement).value).toBe("");
    expect(screen.queryByText("Message sent.")).toBeNull();
  });

  it("keeps a failed send on the page so the message can be fixed", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ message: "The email field must be a valid email address." }), { status: 422 }))));
    render(<ContactForm />);

    await act(async () => fillAndSend());

    expect(fire).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("The email field must be a valid email address.");
    expect((document.querySelector('textarea[name="message"]') as HTMLTextAreaElement).value).toBe("Do you resize rings?");
  });
});
