import { createHash, timingSafeEqual } from "node:crypto";
import { REVALIDATABLE_TAGS } from "./cache-tags";

// Checks for POST /api/revalidate, kept apart from the route so they can be unit tested.

/** Shorter secrets are treated as not configured, so a weak value never switches the endpoint on. */
export const MIN_SECRET_LENGTH = 32;

/** A real request is {"tags":["catalog","settings"]}: far below this. */
export const MAX_BODY_BYTES = 1024;

export type RevalidateFailure = { ok: false; status: 400 | 401 | 413 | 503; error: string };

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** The caller must send "Authorization: Bearer <REVALIDATE_SECRET>". */
export function authorizeRevalidate(
  authorization: string | null,
  secret: string | undefined,
): { ok: true } | RevalidateFailure {
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return { ok: false, status: 503, error: "Revalidation is not configured." };
  }

  const match = /^Bearer (.+)$/.exec(authorization ?? "");
  // Compare fixed-length digests so the time taken says nothing about the secret.
  if (!match || !timingSafeEqual(digest(match[1]), digest(secret))) {
    return { ok: false, status: 401, error: "Unauthorized." };
  }

  return { ok: true };
}

/** Reads {"tags": [...]} and allows only the storefront's own tags. */
export function parseRevalidateTags(body: string): { ok: true; tags: string[] } | RevalidateFailure {
  if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return { ok: false, status: 400, error: "Body must be JSON." };
  }

  const tags = payload !== null && typeof payload === "object" && !Array.isArray(payload)
    ? (payload as { tags?: unknown }).tags
    : undefined;

  if (!Array.isArray(tags) || tags.length === 0) {
    return { ok: false, status: 400, error: "tags must be a non-empty list." };
  }

  if (!tags.every((tag): tag is string => typeof tag === "string" && REVALIDATABLE_TAGS.includes(tag))) {
    return { ok: false, status: 400, error: `tags may only be: ${REVALIDATABLE_TAGS.join(", ")}.` };
  }

  return { ok: true, tags: [...new Set(tags)] };
}
