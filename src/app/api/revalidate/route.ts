import { revalidateTag } from "next/cache";
import {
  authorizeRevalidate,
  MAX_BODY_BYTES,
  parseRevalidateTags,
  type RevalidateFailure,
} from "@/lib/revalidate-request";

// Called by the admin backend after a change to products, collections, categories, metal rates,
// reviews or settings, so the storefront drops its cached copy and shows the change at once.

const NO_STORE = { "Cache-Control": "no-store" };

function fail({ status, error }: RevalidateFailure): Response {
  return Response.json({ error }, { status, headers: NO_STORE });
}

export async function POST(request: Request): Promise<Response> {
  // The secret is checked before the body is read.
  const authorized = authorizeRevalidate(request.headers.get("authorization"), process.env.REVALIDATE_SECRET);
  if (!authorized.ok) return fail(authorized);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return fail({ ok: false, status: 413, error: "Request body is too large." });
  }

  const parsed = parseRevalidateTags(await request.text());
  if (!parsed.ok) return fail(parsed);

  for (const tag of parsed.tags) {
    // { expire: 0 }: the next visitor gets fresh data, never the stale copy (Next 16 webhook form).
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: parsed.tags }, { headers: NO_STORE });
}
