// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getPublicSettings } from "./public-settings";
import { siteConfig } from "./site";

const fetchMock = vi.fn();

describe("store address in public settings", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("uses the address saved in Admin → Settings", async () => {
    fetchMock.mockResolvedValue(Response.json({ store: { address: "Showroom 4,\nJaipur 302001" } }));

    const { site } = await getPublicSettings();

    expect(site.address).toBe("Showroom 4,\nJaipur 302001");
  });

  it.each([
    ["nothing is saved", { store: { address: null } }],
    ["the saved address is blank", { store: { address: "   " } }],
    ["the address is not text", { store: { address: 42 } }],
  ])("falls back to the default address when %s", async (_case, payload) => {
    fetchMock.mockResolvedValue(Response.json(payload));

    const { site } = await getPublicSettings();

    expect(site.address).toBe(siteConfig.address);
    expect(site.address.trim()).not.toBe("");
  });

  it("falls back to the default address when the API is down", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));

    const { site } = await getPublicSettings();

    expect(site.address).toBe(siteConfig.address);
  });
});
