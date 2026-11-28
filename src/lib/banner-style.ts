import type { CSSProperties } from "react";

const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

/**
 * Inline style for a banner's heading and short text, from the colour chosen in the admin.
 * Only an exact #rrggbb is used; anything else keeps the theme's colours.
 */
export function bannerTextStyle(color: string | null | undefined): CSSProperties | undefined {
  return color && HEX_COLOUR.test(color) ? { color } : undefined;
}
