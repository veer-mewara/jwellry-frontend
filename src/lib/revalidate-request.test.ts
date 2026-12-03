// @vitest-environment node
import { describe, expect, it } from "vitest";
import { authorizeRevalidate, parseRevalidateTags } from "./revalidate-request";

const SECRET = "s".repeat(32);

describe("authorizeRevalidate", () => {
  it("accepts the shared secret as a bearer token", () => {
    expect(authorizeRevalidate(`Bearer ${SECRET}`, SECRET)).toEqual({ ok: true });
  });

  it("is switched off (503) when no secret is configured", () => {
    expect(authorizeRevalidate(`Bearer ${SECRET}`, undefined)).toMatchObject({ ok: false, status: 503 });
    expect(authorizeRevalidate("Bearer ", "")).toMatchObject({ ok: false, status: 503 });
  });

  it("is switched off (503) when the configured secret is too short to be safe", () => {
    const short = "short-secret";
    expect(authorizeRevalidate(`Bearer ${short}`, short)).toMatchObject({ ok: false, status: 503 });
  });

  it.each([
    ["no header", null],
    ["empty header", ""],
    ["wrong secret", `Bearer ${"x".repeat(32)}`],
    ["secret with extra characters", `Bearer ${SECRET}x`],
    ["secret prefix only", `Bearer ${SECRET.slice(0, 31)}`],
    ["missing Bearer scheme", SECRET],
    ["other scheme", `Basic ${SECRET}`],
  ])("rejects %s with 401", (_label, header) => {
    expect(authorizeRevalidate(header, SECRET)).toMatchObject({ ok: false, status: 401 });
  });
});

describe("parseRevalidateTags", () => {
  it("returns the known tags it was asked for, once each", () => {
    expect(parseRevalidateTags('{"tags":["catalog","settings","catalog"]}')).toEqual({
      ok: true,
      tags: ["catalog", "settings"],
    });
  });

  it.each([
    ["not JSON", "tags=catalog"],
    ["JSON that is not an object", '["catalog"]'],
    ["no tags", "{}"],
    ["empty tag list", '{"tags":[]}'],
    ["tags not a list", '{"tags":"catalog"}'],
    ["unknown tag", '{"tags":["catalog","orders"]}'],
    ["non-string tag", '{"tags":[1]}'],
    ["Next internal tag", '{"tags":["_N_T_/"]}'],
    ["path instead of tag", '{"tags":["/shop"]}'],
  ])("rejects %s with 400", (_label, body) => {
    expect(parseRevalidateTags(body)).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects an oversized body with 413", () => {
    const body = JSON.stringify({ tags: ["catalog"], padding: "x".repeat(2048) });
    expect(parseRevalidateTags(body)).toMatchObject({ ok: false, status: 413 });
  });
});
