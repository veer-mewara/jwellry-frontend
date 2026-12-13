import type { CSSProperties } from "react";

const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

/**
 * Inline style for a banner's heading and short text, from the colour chosen in the admin.
 * Only an exact #rrggbb is used; anything else keeps the theme's colours.
 */
export function bannerTextStyle(color: string | null | undefined): CSSProperties | undefined {
  return color && HEX_COLOUR.test(color) ? { color } : undefined;
}

/**
 * A banner image address as a quoted CSS url("..."), for background images set from the API.
 * Quotes, backslashes and line breaks are escaped so the address cannot close the url() and add
 * other styles. Empty for a missing image.
 */
export function cssImageUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  const escaped = path
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r\n|[\n\r\f]/g, "\\a ");

  return `url("${escaped}")`;
}
