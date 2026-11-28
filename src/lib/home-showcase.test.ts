import { describe, expect, it } from "vitest";
import type { Product } from "@/types/commerce";
import { collectionsFromCatalog, shopHeading } from "./home-showcase";

function product(overrides: Partial<Product>): Product {
  return { id: 1, slug: "ring", name: "Ring", category: "rings", categoryName: "Rings", collection: "", ...overrides } as Product;
}

describe("collectionsFromCatalog", () => {
  it("lists each collection once, with its photo and how many pieces it has", () => {
    const catalog = [
      product({ id: 1, collection: "Aurelia", collectionSlug: "aurelia", collectionImage: "/media/collections/aurelia.jpg" }),
      product({ id: 2, collection: "Luna", collectionSlug: "luna", collectionImage: "/media/collections/luna.jpg" }),
      product({ id: 3, collection: "Aurelia", collectionSlug: "aurelia", collectionImage: "/media/collections/aurelia.jpg" }),
    ];

    expect(collectionsFromCatalog(catalog)).toEqual([
      { slug: "aurelia", name: "Aurelia", image: "/media/collections/aurelia.jpg", count: 2 },
      { slug: "luna", name: "Luna", image: "/media/collections/luna.jpg", count: 1 },
    ]);
  });

  it("leaves out products without a collection and collections without a photo", () => {
    const catalog = [
      product({ id: 1 }),
      product({ id: 2, collection: "Celeste", collectionSlug: "celeste", collectionImage: null }),
    ];

    expect(collectionsFromCatalog(catalog)).toEqual([]);
  });
});

describe("shopHeading", () => {
  const lists = {
    categories: [{ slug: "rings", name: "Rings" }],
    collections: [{ slug: "aurelia", name: "Aurelia" }],
  };

  it("names the chosen collection", () => {
    expect(shopHeading({ ...lists, collection: "aurelia" })).toBe("Aurelia collection");
  });

  it("keeps the existing headings", () => {
    expect(shopHeading({ ...lists, search: "gold" })).toBe("Results for “gold”");
    expect(shopHeading({ ...lists, category: "rings" })).toBe("Rings");
    expect(shopHeading({ ...lists, onlyNew: true })).toBe("New arrivals");
    expect(shopHeading(lists)).toBe("Fine jewellery");
  });

  it("prefers the category when both are chosen, and falls back for an unknown collection", () => {
    expect(shopHeading({ ...lists, category: "rings", collection: "aurelia" })).toBe("Rings");
    expect(shopHeading({ ...lists, collection: "gone" })).toBe("Fine jewellery");
  });
});
