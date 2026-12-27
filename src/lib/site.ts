export const siteConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Sonaaro",
  description:
    "Fine jewellery crafted with certified metals, transparent pricing and timeless design.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "manipreciousllp@gmail.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "9251155011",
  tollFreeNumber: process.env.NEXT_PUBLIC_TOLL_FREE_NUMBER || "",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+91 9251155011",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  /** Contact Us page address; each line break starts a new line there. */
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS || "Shop no 1, opp Aishwarya college,\nNaya Goan Road Pali 306401",
};
