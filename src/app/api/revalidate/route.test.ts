// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }));

const { POST } = await import("./route");

const SECRET = "a-long-shared-secret-for-the-tests-0123456789";

function request(body: string, authorization: string | null = `Bearer ${SECRET}`, extraHeaders: Record<string, string> = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...extraHeaders };
  if (authorization !== null) headers.Authorization = authorization;
  return new Request("http://localhost/api/revalidate", { method: "POST", headers, body });
}

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    revalidateTag.mockReset();
    vi.stubEnv("REVALIDATE_SECRET", SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("expires the cached catalog and settings straight away", async () => {
    const response = await POST(request('{"tags":["catalog","settings"]}'));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: ["catalog", "settings"] });
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(revalidateTag).toHaveBeenCalledWith("catalog", { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledWith("settings", { expire: 0 });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("refuses a caller without the secret and expires nothing", async () => {
    const response = await POST(request('{"tags":["catalog"]}', "Bearer wrong-secret-wrong-secret-wrong-secret"));

    expect(response.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("refuses a caller with no Authorization header", async () => {
    const response = await POST(request('{"tags":["catalog"]}', null));

    expect(response.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("is switched off when the storefront has no secret", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    const response = await POST(request('{"tags":["catalog"]}'));

    expect(response.status).toBe(503);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("checks the secret before reading the body", async () => {
    const response = await POST(request("not json", "Bearer nope"));

    expect(response.status).toBe(401);
  });

  it("rejects unknown tags and expires nothing", async () => {
    const response = await POST(request('{"tags":["catalog","users"]}'));

    expect(response.status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects a body that declares itself too large without reading it", async () => {
    const response = await POST(request('{"tags":["catalog"]}', `Bearer ${SECRET}`, { "Content-Length": "999999" }));

    expect(response.status).toBe(413);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
