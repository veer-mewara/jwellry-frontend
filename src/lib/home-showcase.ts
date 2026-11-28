import type { Product } from "@/types/commerce";

export interface CollectionCard {
  slug: string;
  name: string;
  image: string;
  count: number;
}

/**
 * The collections for "Shop by Collection", taken from the products on sale: so only active
 * collections that have pieces (and a photo) are shown, in the order they first appear.
 */
export function collectionsFromCatalog(products: Product[]): CollectionCard[] {
  const collections = new Map<string, CollectionCard>();
  for (const product of products) {
    if (!product.collectionSlug || !product.collectionImage) continue;
    const current = collections.get(product.collectionSlug);
    collections.set(product.collectionSlug, current
      ? { ...current, count: current.count + 1 }
      : { slug: product.collectionSlug, name: product.collection || product.collectionSlug, image: product.collectionImage, count: 1 });
  }
  return Array.from(collections.values());
}

interface Named {
  slug: string;
  name: string;
}

/** The shop page heading for the current search or filter. */
export function shopHeading({ search, category, collection, onlyNew, categories, collections }: {
  search?: string;
  category?: string;
  collection?: string;
  onlyNew?: boolean;
  categories: Named[];
  collections: Named[];
}): string {
  if (search) return `Results for “${search}”`;
  if (category) return categories.find((item) => item.slug === category)?.name || "Fine jewellery";
  if (collection) {
    const name = collections.find((item) => item.slug === collection)?.name;
    return name ? `${name} collection` : "Fine jewellery";
  }
  return onlyNew ? "New arrivals" : "Fine jewellery";
}
