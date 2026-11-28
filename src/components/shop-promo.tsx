import Image from "next/image";
import Link from "next/link";
import { bannerTextStyle } from "@/lib/banner-style";
import type { StorefrontBanner } from "@/lib/catalog-api";

/**
 * The banner at the top of the shop page. The heading and text use the colour chosen in the
 * admin; without one they are light, to read on the photo's dark shading.
 */
export function ShopPromo({ banner }: { banner: StorefrontBanner }) {
  const textStyle = bannerTextStyle(banner.textColor);
  const title = banner.heading || banner.name;

  return (
    <section className="shopPromo container">
      <Image className="shopPromoDesktop" src={banner.imagePath} alt={title} fill sizes="(max-width: 1240px) 100vw, 1200px" />
      {banner.mobileImagePath && <Image className="shopPromoMobile" src={banner.mobileImagePath} alt={title} fill sizes="(max-width: 1240px) 100vw, 1200px" />}
      <div className="shopPromoContent">
        <span className="eyebrow">Featured collection</span>
        <h2 style={textStyle}>{title}</h2>
        {banner.copy && <p style={textStyle}>{banner.copy}</p>}
        {banner.linkUrl && <Link className="button buttonLight" href={banner.linkUrl}>Explore now</Link>}
      </div>
    </section>
  );
}
