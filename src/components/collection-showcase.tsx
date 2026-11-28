import Image from "next/image";
import Link from "next/link";
import type { CollectionCard } from "@/lib/home-showcase";

/** "Shop by Collection" on the home page: each collection's photo, opening its pieces in the shop. */
export function CollectionShowcase({ collections }: { collections: CollectionCard[] }) {
  if (!collections.length) return null;

  return (
    <section className="collectionShowcase pb-0 cs_section_padding">
      <div className="container">
        <div className="cs_section_heading_style_1 text-center mx-auto">
          <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">Shop by Collection</h2>
        </div>
        <div className="collectionShowcaseGrid">
          {collections.map((collection) => (
            <Link key={collection.slug} href={`/shop?collection=${collection.slug}`} className="collectionShowcaseCard">
              <Image src={collection.image} alt={`${collection.name} collection`} fill sizes="(max-width: 749px) 100vw, (max-width: 1199px) 50vw, 33vw" />
              <span className="collectionShowcaseText">
                <span className="collectionShowcaseName">{collection.name}</span>
                <span className="collectionShowcaseMeta">
                  {collection.count} {collection.count === 1 ? "piece" : "pieces"} · Explore
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
