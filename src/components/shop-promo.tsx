import Image from "next/image";
import Link from "next/link";
import { bannerText, bannerTextStyle } from "@/lib/banner-style";
import type { StorefrontBanner } from "@/lib/catalog-api";

/**
 * The banner at the top of the shop page. The heading and text use the colour chosen in the
 * admin; without one they are light, to read on the photo's dark shading. Text left empty in the
 * admin is not shown; with none at all there is just the image, which is then the link.
 */
export function ShopPromo({ banner }: { banner: StorefrontBanner }) {
  const textStyle = bannerTextStyle(banner.textColor);
  const heading = bannerText(banner.heading);
  const copy = bannerText(banner.copy);
  const imageOnly = !heading && !copy;
  const alt = heading || banner.name;

  return (
    <section className={`shopPromo container${imageOnly ? " shopPromoImageOnly" : ""}`}>
      {/* shopPromoDesktop is hidden on phones, so only when there is a mobile image to show instead. */}
      <Image className={banner.mobileImagePath ? "shopPromoDesktop" : undefined} src={banner.imagePath} alt={alt} fill sizes="(max-width: 1240px) 100vw, 1200px" />
      {banner.mobileImagePath && <Image className="shopPromoMobile" src={banner.mobileImagePath} alt={alt} fill sizes="(max-width: 1240px) 100vw, 1200px" />}
      {imageOnly ? (
        banner.linkUrl && <Link className="bannerImageLink" href={banner.linkUrl} aria-label={banner.name} />
      ) : (
        <div className="shopPromoContent">
          {heading && <span className="eyebrow">Featured collection</span>}
          {heading && <h2 style={textStyle}>{heading}</h2>}
          {copy && <p style={textStyle}>{copy}</p>}
          {banner.linkUrl && <Link className="button buttonLight" href={banner.linkUrl}>Explore now</Link>}
        </div>
      )}
    </section>
  );
}
