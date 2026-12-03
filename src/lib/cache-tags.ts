// Tags on the cached API fetches. The admin backend calls POST /api/revalidate with these
// after a change, so the storefront shows it at once instead of after the cache runs out.

/** Products list (home, shop, related products), with their collections, categories and prices. */
export const CATALOG_TAG = "catalog";

/** Store details from /api/settings/public (name, contacts, analytics, sign-in). */
export const SETTINGS_TAG = "settings";

export const REVALIDATABLE_TAGS: readonly string[] = [CATALOG_TAG, SETTINGS_TAG];
