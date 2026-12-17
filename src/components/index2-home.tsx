"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState, Suspense, type CSSProperties } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Product } from "@/types/commerce";
import type {
  StorefrontBanner,
  StorefrontBlogPost,
  StorefrontTestimonial,
} from "@/lib/catalog-api";
import { formatINR, getProductPrice } from "@/lib/pricing";
import { bannerText, bannerTextStyle, cssImageUrl } from "@/lib/banner-style";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useStore } from "@/components/store-provider";
import { NewsletterForm } from "@/components/newsletter-form";
import { CategoryCarousel } from "@/components/category-carousel";
import { CollectionShowcase } from "@/components/collection-showcase";
import type { CollectionCard } from "@/lib/home-showcase";

interface CategoryCard {
  slug: string;
  name: string;
  image: string;
  count: number;
}

interface Index2HomeProps {
  banners: StorefrontBanner[];
  categories: CategoryCard[];
  /** Active collections that have pieces; optional so older callers keep working. */
  collections?: CollectionCard[];
  featured: Product[];
  newArrivals: Product[];
  trending: Product[];
  journal: StorefrontBlogPost[];
  testimonials: StorefrontTestimonial[];
}

/** Stars from approved reviews only; nothing until a product has its first approved review. */
export function ProductRating({ rating }: { rating?: Product["rating"] }) {
  if (!rating?.count || rating.average === null) return null;
  return (
    <div
      className="productRatingRow"
      title={`${rating.average} out of 5 from ${rating.count} review${rating.count === 1 ? "" : "s"}`}
    >
      <div
        className="cs_rating"
        aria-label={`Rated ${rating.average} out of 5`}
      >
        <div
          className="cs_rating_percentage"
          style={{ width: `${(rating.average / 5) * 100}%` }}
        />
      </div>
      <span>({rating.count})</span>
    </div>
  );
}

const FALLBACK_TESTIMONIAL: StorefrontTestimonial = {
  id: 0,
  name: "A valued customer",
  location: null,
  body: "The craftsmanship is beautiful and the entire order experience felt considered from start to finish. My piece arrived exactly as expected and is already a treasured favourite.",
  rating: null,
  photoPath: null,
};

/** "What Our Customers Say": active testimonials from the admin, one at a time with arrows and dots. */
function TestimonialsSection({
  testimonials,
}: {
  testimonials: StorefrontTestimonial[];
}) {
  const items = testimonials.length ? testimonials : [FALLBACK_TESTIMONIAL];
  const [index, setIndex] = useState(0);
  const current = items[index % items.length];
  const go = (step: number) =>
    setIndex((value) => (value + step + items.length) % items.length);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % items.length),
      8000,
    );
    return () => window.clearInterval(timer);
  }, [items.length]);

  return (
    <section
      className="cs_testimonial_section pb-0 cs_section_padding"
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
    >
      <div className="container">
        <div className="cs_section_heading_style_1 text-center mx-auto">
          <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
            What Our Customers Say
          </h2>
        </div>
        <div className="cs_testimonial_style_1">
          <div className="cs_testimonial_thumb cs_testimonial_thumb_left">
            <Image
              src={current.photoPath || "/assets/img/testimonial-1.jpg"}
              alt={current.photoPath ? current.name : "Happy customer"}
              width={360}
              height={450}
            />
          </div>
          <div className="cs_testimonial_body" aria-live="polite">
            <span className="cs_testimonial_quote">
              <Image
                src="/assets/img/icons/quote.svg"
                alt=""
                width={45}
                height={38}
              />
            </span>
            {current.rating ? (
              <div
                className="cs_rating testimonialStars"
                aria-label={`${current.rating} out of 5 stars`}
              >
                <div
                  className="cs_rating_percentage"
                  style={{ width: `${(current.rating / 5) * 100}%` }}
                />
              </div>
            ) : null}
            <blockquote>&quot;{current.body}&quot;</blockquote>
            <p className="cs_testimonial_name cs_medium cs_primary_color mb-0">
              {current.name}
              {current.location ? (
                <span className="testimonialLocation">
                  , {current.location}
                </span>
              ) : null}
            </p>
            {items.length > 1 && (
              <div className="testimonialNav">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous testimonial"
                >
                  <i className="ri-arrow-left-s-line" />
                </button>
                <div className="testimonialDots">
                  {items.map((item, dot) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndex(dot)}
                      aria-label={`Show testimonial ${dot + 1}`}
                      aria-current={dot === index % items.length}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next testimonial"
                >
                  <i className="ri-arrow-right-s-line" />
                </button>
              </div>
            )}
          </div>
          <div className="cs_testimonial_thumb cs_testimonial_thumb_right">
            <Image
              src="/assets/img/testimonial-2.jpg"
              alt=""
              width={360}
              height={450}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Index2ProductTile({ product }: { product: Product }) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [added, setAdded] = useState(false);
  const wished = isWishlisted(product.id);
  const price = getProductPrice(product).total;

  function addProduct() {
    if (!product.stock) return;
    const success = addToCart(product);
    if (!success) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
    import("sweetalert2").then(({ default: Swal }) => {
      Swal.fire({
        toast: true,
        position: "bottom",
        icon: "success",
        title: "Added to your bag!",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: "#201611",
        color: "#ded4ca",
        iconColor: "#a87932",
        customClass: {
          popup: "premium-toast",
        },
        didOpen: (toast) => {
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        },
      });
    });
  }

  return (
    <article className="cs_product_style_1">
      <div className="cs_product_thumb cs_gray_bg">
        <Link href={`/products/${product.slug}`} aria-label={product.name}>
          <Image
            className="cs_product_img"
            src={product.images[0]}
            alt={product.name}
            width={560}
            height={560}
            sizes="(max-width: 575px) 50vw, (max-width: 991px) 33vw, 25vw"
          />
          {product.images[1] && (
            <Image
              className="cs_product_img"
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              width={560}
              height={560}
              sizes="(max-width: 575px) 50vw, (max-width: 991px) 33vw, 25vw"
            />
          )}
        </Link>
        {(product.newArrival || product.discountPercentage > 0) && (
          <div className="cs_product_badges">
            <span className="cs_product_badge cs_accent_bg cs_fs_12 cs_white_color">
              {product.newArrival
                ? "New"
                : `${product.discountPercentage}% Off`}
            </span>
          </div>
        )}
        {/* Shop grid on phones: hover buttons cannot be reached there, so the heart always shows. */}
        <button
          type="button"
          className={wished ? "tileHeart tileHeartOn" : "tileHeart"}
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
        >
          <i className={wished ? "ri-heart-3-fill" : "ri-heart-3-line"} />
        </button>
        <div className="cs_action_btns cs_center">
          <button
            type="button"
            className={
              wished
                ? "cs_product_action cs_action_selected"
                : "cs_product_action"
            }
            onClick={() => toggleWishlist(product.id)}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wished}
          >
            <i className={wished ? "ri-heart-3-fill" : "ri-heart-3-line"} />
          </button>
          <Link
            className="cs_product_action"
            href={`/products/${product.slug}`}
            aria-label={`View ${product.name}`}
          >
            <i className="ri-eye-line" />
          </Link>
          <button
            type="button"
            className="cs_product_action"
            onClick={addProduct}
            disabled={product.stock === 0}
            aria-label={
              product.stock === 0
                ? "Out of stock"
                : `Add ${product.name} to cart`
            }
          >
            <i
              className={added ? "ri-check-line" : "ri-shopping-cart-2-line"}
            />
          </button>
        </div>
      </div>
      <div className="cs_product_info text-center">
        <h3 className="cs_product_title cs_fs_22 cs_medium mb-0">
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <ProductRating rating={product.rating} />
        <p className="cs_product_price cs_primary_color mb-0">
          {formatINR(price)}
        </p>
        <div className="tileBuyRow">
          <span className="tilePrice">{formatINR(price)}</span>
          <button
            type="button"
            className="tileAdd"
            onClick={addProduct}
            disabled={product.stock === 0}
            aria-label={
              product.stock === 0
                ? "Out of stock"
                : `Add ${product.name} to cart`
            }
          >
            <i className={added ? "ri-check-line" : "ri-add-line"} />
          </button>
        </div>
        {product.discountPercentage > 0 && (
          <p className="tileOffer">Flat {product.discountPercentage}% off</p>
        )}
      </div>
    </article>
  );
}

interface NavItem {
  href: string;
  label: string;
}

function TemplateNavList({
  setMenuOpen,
  navItems,
}: {
  setMenuOpen: (open: boolean) => void;
  navItems: NavItem[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <ul className="cs_nav_list cs_mp_0">
      {navItems.map((item) => {
        const itemPath = item.href.split("?")[0];
        const itemQuery = item.href.includes("?")
          ? new URLSearchParams(item.href.split("?")[1])
          : new URLSearchParams();

        let isActive = false;
        if (item.href === "/") {
          isActive = pathname === "/";
        } else {
          isActive = pathname === itemPath;
          if (isActive && itemQuery.toString()) {
            // If item has a specific query param (e.g. new=true), ensure it matches
            for (const [key, value] of Array.from(itemQuery.entries())) {
              if (searchParams?.get(key) !== value) {
                isActive = false;
                break;
              }
            }
          }
        }

        return (
          <li className={isActive ? "cs_active" : ""} key={item.href}>
            <Link href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function TemplateHeader() {
  const site = useSiteSettings();
  const topbarPhone = site.tollFreeNumber || site.supportPhone;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cartCount, wishlist } = useStore();

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget)
      .get("search")
      ?.toString()
      .trim();
    window.location.assign(
      value ? `/shop?search=${encodeURIComponent(value)}` : "/shop",
    );
  }

  const navItems: NavItem[] = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/shop?new=true", label: "New Arrivals" },
    { href: "/custom-jewellery", label: "Custom Jewellery" },
    { href: "/journal", label: "Journal" },
    { href: "/contact", label: "Contact Us" },
  ];

  return (
    <header className="cs_site_header cs_style_1">
      <div className="cs_topbar">
        <div className="container-fluid">
          <div className="cs_topbar_in">
            <div className="cs_topbar_social">
              {site.facebookUrl && (
                <a
                  href={site.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <i className="ri-facebook-fill" />
                </a>
              )}
              {site.instagramUrl && (
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <i className="ri-instagram-line" />
                </a>
              )}
            </div>
            <div className="cs_topbar_links">
              {topbarPhone && (
                <a
                  href={`tel:${topbarPhone.replace(/[^\d+]/g, "")}`}
                  aria-label={`${site.tollFreeNumber ? "Toll-free" : "Call Support"}: ${topbarPhone}`}
                >
                  <i className="ri-phone-line" />
                  <span>
                    {site.tollFreeNumber ? "Toll-free:" : "Call Support:"}
                  </span>
                  {topbarPhone}
                </a>
              )}
              <Link href="/account#orders">
                <i className="ri-truck-line" />
                Track Your Order
              </Link>
              <Link href="/custom-jewellery" className="cs_topbar_hide_sm">
                <i className="ri-chat-1-line" />
                Custom Enquiry
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="cs_main_header position-relative">
        <div className="container-fluid">
          <div className="cs_main_header_in">
            <div className="cs_main_header_left">
              <Link
                className="cs_site_branding"
                href="/"
                aria-label={`${site.name} home`}
              >
                <Image
                  src="/assets/img/sonaro-logo.png"
                  alt={site.name}
                  width={1559}
                  height={480}
                  style={{ height: "44px", width: "auto", maxHeight: "100%" }}
                  priority
                />
              </Link>
            </div>
            <div className="cs_main_header_center">
              <nav className="cs_nav cs_medium cs_primary_color">
                <div
                  className={
                    menuOpen
                      ? "cs_nav_list_wrapper active"
                      : "cs_nav_list_wrapper"
                  }
                >
                  <button
                    className="cs_close_nav"
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation"
                  >
                    <i className="ri-close-line" />
                  </button>
                  <Suspense
                    fallback={
                      <ul className="cs_nav_list cs_mp_0">
                        {navItems.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setMenuOpen(false)}
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    }
                  >
                    <TemplateNavList
                      setMenuOpen={setMenuOpen}
                      navItems={navItems}
                    />
                  </Suspense>
                </div>
              </nav>
            </div>
            <div className="cs_main_header_right">
              <button
                type="button"
                className="cs_header_action mobile_hide"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
              >
                <i className="ri-search-line" />
              </button>
              <Link
                href="/cart"
                className="cs_header_action cs_has_badge"
                aria-label="Cart"
              >
                <i className="ri-shopping-cart-2-line" />
                <span className="cs_action_badge">{cartCount}</span>
              </Link>
              <Link
                href="/wishlist"
                className="cs_header_action cs_has_badge mobile_hide"
                aria-label="Wishlist"
              >
                <i className="ri-heart-3-line" />
                <span className="cs_action_badge">{wishlist.length}</span>
              </Link>
              <Link
                href="/account"
                className="cs_header_action"
                aria-label="My Account"
              >
                <i className="ri-user-3-line" />
              </Link>
              <button
                className={
                  menuOpen ? "cs_menu_toggle active" : "cs_menu_toggle"
                }
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Toggle navigation"
              >
                <span />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div
        className={searchOpen ? "cs_header_search active" : "cs_header_search"}
      >
        <div className="cs_header_search_in">
          <form className="cs_search_form" onSubmit={submitSearch}>
            <input
              type="search"
              name="search"
              placeholder="Search for jewellery..."
              autoFocus={searchOpen}
            />
            <button type="submit" aria-label="Search">
              <i className="ri-search-line" />
            </button>
          </form>
          <button
            className="cs_close"
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
          >
            <i className="ri-close-line" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function TemplateFooter() {
  const site = useSiteSettings();
  const currentYear = new Date().getFullYear();
  const instagramImages = [1, 2, 3, 4, 5, 6];

  return (
    <footer className="cs_footer_style_2 cs_black_bg cs_gray2_color">
      <div className="cs_footer_main">
        <div className="container">
          <div className="cs_footer_grid">
            <div className="cs_footer_widget cs_text_widget">
              <Link className="cs_footer_logo" href="/">
                <Image
                  src="/assets/img/sonaro-logo-white.png"
                  alt={site.name}
                  width={1559}
                  height={480}
                  style={{ height: "48px", width: "auto" }}
                />
              </Link>
              <p>
                Heirloom-quality jewellery crafted with intention. Each gemstone
                tells a story, each setting is a promise.
              </p>
              {(site.facebookUrl || site.instagramUrl) && (
                <>
                  <h3 className="cs_footer_widget_title cs_fs_22 cs_semibold cs_white_color">
                    Join Us
                  </h3>
                  <div className="cs_social_btns_style_1 cs_mp_0">
                    {site.facebookUrl && (
                      <a
                        href={site.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Facebook"
                      >
                        <i className="ri-facebook-fill" />
                      </a>
                    )}
                    {site.instagramUrl && (
                      <a
                        href={site.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                      >
                        <i className="ri-instagram-line" />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="cs_footer_widget">
              <h3 className="cs_footer_widget_title cs_fs_22 cs_semibold cs_white_color">
                Discover
              </h3>
              <ul className="cs_footer_links cs_mp_0">
                <li>
                  <Link href="/shop?new=true">New Arrivals</Link>
                </li>
                <li>
                  <Link href="/shop?sort=popular">Bestsellers</Link>
                </li>
                <li>
                  <Link href="/shop?category=rings">Rings</Link>
                </li>
                <li>
                  <Link href="/shop?category=necklaces">
                    Necklaces & Pendants
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=earrings">Earrings</Link>
                </li>
              </ul>
            </div>
            <div className="cs_footer_widget">
              <h3 className="cs_footer_widget_title cs_fs_22 cs_semibold cs_white_color">
                About
              </h3>
              <ul className="cs_footer_links cs_mp_0">
                <li>
                  <Link href="/#our-story">Our Story</Link>
                </li>
                <li>
                  <Link href="/journal">Journal</Link>
                </li>
                <li>
                  <Link href="/account">My Account</Link>
                </li>
                <li>
                  <Link href="/privacy-policy">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/terms-and-conditions">Terms & Conditions</Link>
                </li>
              </ul>
            </div>
            <div className="cs_footer_widget">
              <h3 className="cs_footer_widget_title cs_fs_22 cs_semibold cs_white_color">
                Contact Us
              </h3>
              <ul className="cs_footer_contact cs_mp_0">
                <li>
                  <span>Phone:</span>{" "}
                  <a href={`tel:${site.supportPhone.replace(/\s/g, "")}`}>
                    {site.supportPhone}
                  </a>
                </li>
                <li>
                  <span>Email:</span>{" "}
                  <a href={`mailto:${site.supportEmail}`}>
                    {site.supportEmail}
                  </a>
                </li>
                <li>
                  <span>Opening:</span> Mon - Sat, 10:00 AM - 7:00 PM
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="cs_instagram_style_1 position-relative z-1">
        <div className="container-fluid">
          <div className="cs_section_heading_style_1 cs_center_column text-center">
            <p className="cs_section_subtitle">Exclusive Insider</p>
            <h2 className="cs_section_title cs_fs_36 cs_semibold cs_white_color mb-0">
              {site.name} Moments
            </h2>
          </div>
          <div className="index2InstagramGrid">
            {instagramImages.map((image) => {
              const tile = (
                <>
                  <Image
                    src={`/assets/img/instagram-img-${image}.jpg`}
                    alt="Jewellery inspiration"
                    width={420}
                    height={420}
                  />
                  {site.instagramUrl && (
                    <span className="cs_instagram_icon">
                      <i className="ri-instagram-line" />
                    </span>
                  )}
                </>
              );
              return site.instagramUrl ? (
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs_instagram_link position-relative"
                  aria-label="Instagram"
                  key={image}
                >
                  {tile}
                </a>
              ) : (
                <div
                  className="cs_instagram_link position-relative"
                  key={image}
                >
                  {tile}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="cs_footer_bottom">
        <div className="container">
          <div className="cs_footer_bottom_in">
            <p className="cs_footer_copyright mb-0">
              © {currentYear} {site.name.toUpperCase()}. All rights reserved.
            </p>
            <div className="cs_footer_payments">
              <Image
                src="/assets/img/payment_logo.png"
                alt="Secure payment methods"
                width={248}
                height={28}
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function HeroSlider({ banners }: Pick<Index2HomeProps, "banners">) {
  const slides = banners.filter(
    (banner) => banner.placement === "homepage_hero",
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const slideCount = slides.length;
  const currentIndex = slideCount ? activeIndex % slideCount : 0;
  const hero = slides[currentIndex];
  // The theme's own text is only for a home page without any hero banner; a banner shows just
  // what was filled in, and only its image when that is nothing.
  const heading = hero ? bannerText(hero.heading) : "Timeless Elegance in Every Piece";
  const copy = hero
    ? bannerText(hero.copy)
    : "Handcrafted masterpieces with brilliant diamonds and hallmarked gold.";
  const imageOnly = !heading && !copy;
  // The theme sizes the hero by its text; without any, globals.css gives it the image's shape.
  const imageOnlyClass = imageOnly
    ? ` index2HeroImageOnly${hero.mobileImagePath ? " index2HeroPortrait" : ""}`
    : "";

  useEffect(() => {
    if (slideCount < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slideCount);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [slideCount]);

  return (
    <section
      className="cs_hero_style_1 cs_gray5_bg position-relative"
      aria-roledescription="carousel"
      aria-label="Featured jewellery collections"
    >
      <div
        className={`cs_hero_content_wrap cs_bg_filed index2HeroSlide${imageOnlyClass}`}
        key={hero?.id || "default-hero"}
        // globals.css shows --hero-image, and on phones --hero-image-mobile when the banner has one.
        style={
          {
            "--hero-image": cssImageUrl(hero?.imagePath || "/assets/img/hero-bg-1.jpg"),
            "--hero-image-mobile": cssImageUrl(hero?.mobileImagePath),
          } as CSSProperties
        }
      >
        {/* Kept when there is only an image: it gives the banner its height (globals.css). */}
        <div className="cs_hero_content">
          {!imageOnly && (
            <div className="container-fluid">
              <div className="cs_hero_slide_in">
                <div className="cs_hero_text">
                  {heading && (
                    <>
                      <p className="cs_hero_label cs_fs_14">
                        {hero?.name || "New Heirloom Collection"}
                      </p>
                      <h1
                        className="cs_hero_title cs_fs_90 cs_semibold"
                        style={bannerTextStyle(hero?.textColor)}
                      >
                        {heading}
                      </h1>
                    </>
                  )}
                  {copy && (
                    <p
                      className="cs_hero_subtitle cs_fs_18"
                      style={bannerTextStyle(hero?.textColor)}
                    >
                      {copy}
                    </p>
                  )}
                  <div className="cs_hero_btns">
                    <Link
                      href={hero?.linkUrl || "/shop"}
                      className="cs_btn_style_1 cs_primary_bg cs_white_color"
                    >
                      Shop Now
                    </Link>
                    <Link
                      href="/shop"
                      className="cs_btn_style_1 cs_hero_btn_outline"
                    >
                      Explore Collection
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {imageOnly &&
          (hero.linkUrl ? (
            <Link className="bannerImageLink" href={hero.linkUrl} aria-label={hero.name} />
          ) : (
            <div className="bannerImageLink" role="img" aria-label={hero.name} />
          ))}
      </div>
    </section>
  );
}

/** The offer banner on the home page: the admin's "Homepage promo" banner, or the theme's offer. */
export function HomePromo({ promo }: { promo: StorefrontBanner | undefined }) {
  // As in the hero: the theme's text only without a promo banner, otherwise just what was filled in.
  const heading = promo ? bannerText(promo.heading) : "Up to 20% Off";
  const copy = promo
    ? bannerText(promo.copy)
    : "Exclusive collection for your forever moment. Complimentary engraving.";
  const imageOnly = !heading && !copy;
  const alt = promo ? heading || promo.name : "Jewellery special offer";

  return (
    <section className="cs_offer_section pb-0 cs_section_padding">
      <div className="container">
        <div className={`cs_product_promo_2${imageOnly ? " index2PromoImageOnly" : ""}`}>
          <div className="cs_promo_bg">
            <Image
              // Hidden on phones by globals.css, so only when there is a mobile image to show instead.
              className={promo?.mobileImagePath ? "index2PromoDesktop" : undefined}
              src={promo?.imagePath || "/assets/img/offer-banner-1.jpg"}
              alt={alt}
              width={1320}
              height={480}
              sizes="100vw"
            />
            {/* globals.css swaps to this one on phones. */}
            {promo?.mobileImagePath && (
              <Image
                className="index2PromoMobile"
                src={promo.mobileImagePath}
                alt={alt}
                width={900}
                height={1200}
                sizes="100vw"
              />
            )}
          </div>
          {imageOnly ? (
            promo?.linkUrl && (
              <Link className="bannerImageLink" href={promo.linkUrl} aria-label={promo.name} />
            )
          ) : (
            <div className="cs_promo_content">
              {heading && (
                <>
                  <span className="cs_promo_label cs_fs_22 cs_medium cs_primary_font cs_primary_color">
                    Special Offer
                  </span>
                  <h2 className="cs_promo_title cs_fs_36 cs_semibold">
                    <Link
                      href={promo?.linkUrl || "/shop"}
                      style={bannerTextStyle(promo?.textColor)}
                    >
                      {heading}
                    </Link>
                  </h2>
                </>
              )}
              {copy && (
                <p
                  className="cs_promo_desc cs_fs_18 mb-0"
                  style={bannerTextStyle(promo?.textColor)}
                >
                  {copy}
                </p>
              )}
              <Link
                href={promo?.linkUrl || "/shop"}
                className="cs_promo_btn cs_medium"
              >
                Shop Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Index2Home({
  banners,
  categories,
  collections = [],
  featured,
  newArrivals,
  trending,
  journal,
  testimonials,
}: Index2HomeProps) {
  const site = useSiteSettings();
  const promo = banners.find((banner) => banner.placement === "homepage_promo");
  const allNew = newArrivals.length ? newArrivals : featured;
  const allTrending = trending.length ? trending : featured;

  return (
    <div className="index2Home">
      <HeroSlider banners={banners} />

      {categories.length > 0 && (
        <section className="cs_shop_category pb-0 cs_section_padding">
          <div className="container">
            <div className="cs_section_heading_style_1 text-center mx-auto">
              <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                Shop by Category
              </h2>
            </div>
            <CategoryCarousel categories={categories.slice(0, 12)} />
          </div>
        </section>
      )}

      <CollectionShowcase collections={collections.slice(0, 6)} />

      <section
        id="our-story"
        className="cs_about_style_1 pb-0 cs_section_padding"
        style={{ scrollMarginTop: "90px" }}
      >
        <div className="container">
          <div className="cs_about_in">
            <div className="cs_about_thumb">
              <Image
                src="/assets/img/our-story-1.png"
                alt="Handcrafted jewellery"
                width={662}
                height={738}
              />
            </div>
            <div className="cs_about_content">
              <div className="cs_section_heading_style_1">
                <p className="cs_section_subtitle cs_fs_14">Our story</p>
                <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                  Where Timeless Craft Meets Modern Soul
                </h2>
              </div>
              <div className="cs_about_band">
                <div className="cs_about_band_text">
                  <p className="cs_about_desc">
                    Every piece is made with care by skilled artisans. We pair
                    transparent pricing with certified metals so that every
                    celebration begins with confidence.{" "}
                    <span className="cs_primary_color">
                      We don&apos;t just make jewellery — we preserve memories.
                    </span>
                  </p>
                  <Link
                    href="/custom-jewellery"
                    className="cs_about_link cs_medium cs_primary_color"
                  >
                    <span>View Our Story</span>
                  </Link>
                </div>
                <div className="cs_about_band_thumb">
                  <Image
                    src="/assets/img/our-story-2.png"
                    alt="Fine gold jewellery detail"
                    width={262}
                    height={293}
                  />
                </div>
              </div>
              <div className="cs_about_features">
                <div className="cs_iconbox_style_1">
                  <span className="cs_iconbox_icon cs_center cs_gray_bg rounded-circle">
                    <Image
                      src="/assets/img/icons/ethically-sourced.svg"
                      alt="Ethically sourced"
                      width={32}
                      height={32}
                    />
                  </span>
                  <div className="cs_iconbox_info">
                    <h3 className="cs_iconbox_title cs_fs_22 cs_medium">
                      Ethically Sourced
                    </h3>
                    <p className="mb-0">
                      Certified metals & thoughtfully chosen gems
                    </p>
                  </div>
                </div>
                <div className="cs_iconbox_style_1">
                  <span className="cs_iconbox_icon cs_center cs_gray_bg rounded-circle">
                    <Image
                      src="/assets/img/icons/lifetime-warranty.svg"
                      alt="Lifetime support"
                      width={32}
                      height={32}
                    />
                  </span>
                  <div className="cs_iconbox_info">
                    <h3 className="cs_iconbox_title cs_fs_22 cs_medium">
                      Lifetime Support
                    </h3>
                    <p className="mb-0">
                      Care guidance for every special piece
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="cs_featured_section pb-0 cs_section_padding">
          <div className="container">
            <div className="cs_section_heading_style_1 text-center mx-auto">
              <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                Best Seller
              </h2>
            </div>
            <div className="cs_grid_col_4">
              {featured.slice(0, 4).map((product) => (
                <Index2ProductTile product={product} key={product.id} />
              ))}
            </div>
          </div>
        </section>
      )}

      <HomePromo promo={promo} />

      {allNew.length > 0 && (
        <section className="cs_new_collection pb-0 cs_section_padding">
          <div className="container">
            <div className="cs_section_heading_style_1 text-center mx-auto">
              <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                New Collection
              </h2>
            </div>
            <div className="cs_grid_col_4">
              {allNew.slice(0, 3).map((product) => (
                <Index2ProductTile product={product} key={product.id} />
              ))}
              <article className="cs_product_style_1 cs_card_banner">
                <Link href="/shop" className="cs_card_banner_link">
                  <div className="cs_promo_bg">
                    <Image
                      src="/assets/img/product-img-41.jpg"
                      alt="Special celebrations"
                      width={560}
                      height={560}
                    />
                  </div>
                  <div className="cs_card_banner_content">
                    <h3 className="cs_card_banner_title cs_fs_22 cs_medium">
                      Special Celebrations
                    </h3>
                    <p className="cs_card_banner_sub cs_fs_18">15% Off</p>
                    <span className="cs_card_banner_btn cs_medium">
                      Shop Now
                    </span>
                  </div>
                </Link>
              </article>
              {allNew.slice(3, 6).map((product) => (
                <Index2ProductTile product={product} key={product.id} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="cs_why_different pb-0 cs_section_padding">
        <div className="container">
          <div className="cs_why_different_in cs_gray_bg">
            <div className="cs_why_different_content">
              <div className="cs_section_heading_style_1 mb-0">
                <h2 className="cs_section_title cs_fs_36 cs_semibold">
                  Why {site.name} is Different
                </h2>
                <p className="cs_why_different_desc mb-0">
                  At {site.name}, every piece is more than jewellery — it&apos;s
                  a reflection of your style, your emotions, and your special
                  moments. Discover thoughtfully designed jewellery crafted to
                  make every occasion unforgettable.
                </p>
              </div>
              <div className="cs_why_different_cards">
                <div className="cs_why_different_card cs_white_bg">
                  <h3 className="cs_card_title cs_fs_22 cs_medium">
                    Timeless Designs
                  </h3>
                  <p className="cs_card_text cs_fs_14 mb-0">
                    Elegant jewellery designed to complement your unique style,
                    from everyday elegance to special celebrations.
                  </p>
                </div>
                <div className="cs_why_different_card cs_white_bg">
                  <h3 className="cs_card_title cs_fs_22 cs_medium">
                    Crafted with Care
                  </h3>
                  <p className="cs_card_text cs_fs_14 mb-0">
                    Every detail is thoughtfully considered, bringing together
                    beautiful craftsmanship and a premium finish.
                  </p>
                </div>
              </div>
              <div
                className="cs_why_different_card cs_white_bg"
                style={{ maxWidth: "648px" }}
              >
                <h3 className="cs_card_title cs_fs_22 cs_medium">
                  Our Promise to You
                </h3>
                <p className="cs_card_text cs_fs_14 mb-0">
                  We believe in transparency, quality, and a shopping experience
                  that makes choosing your jewellery truly special.
                </p>
              </div>
              <div className="cs_funfact_list cs_border_bg">
                <div className="cs_funfact">
                  <div>
                    <span
                      className="cs_funfact_number cs_fs_22 cs_semibold cs_primary_font"
                      style={{ whiteSpace: "normal", lineHeight: 1.2 }}
                    >
                      New Beginnings
                    </span>
                    <p className="cs_funfact_label cs_fs_14 mb-0">
                      Discover Our Collection
                    </p>
                  </div>
                </div>
                <div className="cs_funfact">
                  <div>
                    <span
                      className="cs_funfact_number cs_fs_22 cs_semibold cs_primary_font"
                      style={{ whiteSpace: "normal", lineHeight: 1.2 }}
                    >
                      Quality First
                    </span>
                    <p className="cs_funfact_label cs_fs_14 mb-0">
                      Made with Care
                    </p>
                  </div>
                </div>
                <div className="cs_funfact">
                  <div>
                    <span
                      className="cs_funfact_number cs_fs_22 cs_semibold cs_primary_font"
                      style={{ whiteSpace: "normal", lineHeight: 1.2 }}
                    >
                      Your Style, Your Story
                    </span>
                    <p className="cs_funfact_label cs_fs_14 mb-0">
                      Jewellery That Feels Personal
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="cs_why_different_thumb">
              <Image
                src="/assets/img/why-sonaaro.png"
                alt="Woman wearing fine jewellery"
                width={620}
                height={665}
              />
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection testimonials={testimonials} />

      {allTrending.length > 0 && (
        <section className="cs_trending_section pb-0 cs_section_padding">
          <div className="container">
            <div className="cs_section_heading_style_1 text-center mx-auto">
              <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                Trending Products
              </h2>
            </div>
            <div className="cs_grid_col_4">
              <div className="cs_product_promo_3">
                <div className="cs_promo_bg">
                  <Image
                    src="/assets/img/trending-baner.png"
                    alt="Jewellery offer"
                    width={560}
                    height={560}
                  />
                </div>
                <div className="cs_promo_content">
                  <span className="cs_promo_label cs_fs_22 cs_medium cs_primary_font cs_primary_color">
                    Signature Edit
                  </span>
                  <p className="cs_promo_price cs_primary_color mb-0">
                    <span className="cs_fs_18">Discover</span>
                    <span className="cs_fs_36 cs_semibold cs_primary_font">
                      New
                    </span>
                    <span className="cs_fs_18">Favourites</span>
                  </p>
                  <Link href="/shop" className="cs_promo_btn cs_medium">
                    Shop Now
                  </Link>
                </div>
              </div>
              {allTrending.slice(0, 3).map((product) => (
                <Index2ProductTile product={product} key={product.id} />
              ))}
            </div>
          </div>
        </section>
      )}

      {journal.length > 0 && (
        <section className="cs_blog_journal_section pb-0 cs_section_padding">
          <div className="container">
            <div className="cs_section_heading_style_1 text-center mx-auto">
              <h2 className="cs_section_title cs_fs_36 cs_semibold mb-0">
                Heartfelt Stories From The World of Fine Jewellery Curated For
                The Modern Collector
              </h2>
            </div>
            <div className="cs_blog_journal_grid">
              {journal.slice(0, 1).map((post) => (
                <article className="cs_post_style_4" key={post.id}>
                  <Link
                    href={`/journal/${post.slug}`}
                    className="cs_post_thumbnail"
                  >
                    <Image
                      src={post.featuredImage || "/assets/img/blog-16.jpg"}
                      alt={post.title}
                      width={560}
                      height={440}
                    />
                  </Link>
                  <div className="cs_post_content">
                    <ul className="cs_post_meta cs_fs_14 cs_mp_0">
                      <li>
                        <span className="cs_meta_icon">
                          <i className="ri-calendar-line" />
                        </span>
                        <span className="cs_meta_text">
                          {post.publishedAt.slice(0, 10)}
                        </span>
                      </li>
                    </ul>
                    <h2 className="cs_post_title cs_fs_22 cs_medium">
                      <Link href={`/journal/${post.slug}`}>{post.title}</Link>
                    </h2>
                  </div>
                </article>
              ))}
              <div className="cs_newsletter_style_1 cs_type_1">
                <div className="cs_newsletter_heading">
                  <h2 className="cs_newsletter_title cs_fs_22 cs_medium cs_primary_color">
                    Get the Journal
                  </h2>
                  <p className="cs_newsletter_subtitle mb-0">
                    Subscribe for weekly gems, style edits and exclusive offers.
                  </p>
                </div>
                <div className="cs_newsletter_form_wrap">
                  <NewsletterForm />
                </div>
              </div>
              {journal.slice(1, 2).map((post) => (
                <article className="cs_post_style_4" key={post.id}>
                  <Link
                    href={`/journal/${post.slug}`}
                    className="cs_post_thumbnail"
                  >
                    <Image
                      src={post.featuredImage || "/assets/img/blog-17.jpg"}
                      alt={post.title}
                      width={560}
                      height={440}
                    />
                  </Link>
                  <div className="cs_post_content">
                    <ul className="cs_post_meta cs_fs_14 cs_mp_0">
                      <li>
                        <span className="cs_meta_icon">
                          <i className="ri-calendar-line" />
                        </span>
                        <span className="cs_meta_text">
                          {post.publishedAt.slice(0, 10)}
                        </span>
                      </li>
                    </ul>
                    <h2 className="cs_post_title cs_fs_22 cs_medium">
                      <Link href={`/journal/${post.slug}`}>{post.title}</Link>
                    </h2>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="cs_feature_section cs_section_padding">
        <div className="container">
          <div className="cs_grid_col_4">
            {[
              [
                "free-shipping.svg",
                "Insured Delivery",
                "Safe delivery across India",
              ],
              [
                "secure-payment.svg",
                "Secure Payment",
                "Razorpay protected checkout",
              ],
              ["easy-return.svg", "Easy Return", "Simple return assistance"],
              [
                "certified-jewelry.svg",
                "Certified Jewellery",
                "Purity details on every piece",
              ],
            ].map(([icon, title, description]) => (
              <div className="cs_iconbox_style_1 cs_iconbox_center" key={title}>
                <span className="cs_iconbox_icon cs_center cs_gray_bg rounded-circle">
                  <Image
                    src={`/assets/img/icons/${icon}`}
                    alt={title}
                    width={32}
                    height={32}
                  />
                </span>
                <div className="cs_iconbox_info">
                  <h3 className="cs_iconbox_title cs_fs_22 cs_medium">
                    {title}
                  </h3>
                  <p className="mb-0">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
