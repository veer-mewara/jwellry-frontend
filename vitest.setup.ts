import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  // Server-side tests (route handlers) opt into the node environment, which has no DOM.
  if (typeof window === "undefined") return;
  cleanup();
  window.localStorage.clear();
});
