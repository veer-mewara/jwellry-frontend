// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getCatalogResult } from "./catalog-api";
import { CATALOG_TAG, REVALIDATABLE_TAGS, SETTINGS_TAG } from "./cache-tags";
import { getPublicSettings } from "./public-settings";

// The cached fetches must carry the tags POST /api/revalidate expires, or an admin change
// would still wait for the time-based refresh.

const fetchMock = vi.fn();

function nextOptions(call: number): { revalidate?: number; tags?: string[] } | undefined {
  return (fetchMock.mock.calls[call][1] as { next?: { revalidate?: number; tags?: string[] } }).next;
}

describe("cache tags on cached API fetches", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("tags the products list with the catalog tag", async () => {
    fetchMock.mockResolvedValue(Response.json({ data: [], last_page: 1 }));

    await getCatalogResult();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(nextOptions(0)?.tags).toEqual([CATALOG_TAG]);
    expect(nextOptions(0)?.revalidate).toBeGreaterThan(0);
  });

  it("tags the public settings with the settings tag", async () => {
    fetchMock.mockResolvedValue(Response.json({}));

    await getPublicSettings();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(nextOptions(0)?.tags).toEqual([SETTINGS_TAG]);
  });

  it("only allows the tags the storefront uses", () => {
    expect([...REVALIDATABLE_TAGS].sort()).toEqual([CATALOG_TAG, SETTINGS_TAG].sort());
  });
});
