import "server-only";
import { cache } from "react";
import { SETTINGS_TAG } from "@/lib/cache-tags";
import { siteConfig } from "@/lib/site";

// Shape served by GET /api/settings/public. Every value may be null.
interface ApiPublicSettings {
  store?: {
    name?: string | null;
    support_email?: string | null;
    support_phone?: string | null;
    toll_free_number?: string | null;
    whatsapp_number?: string | null;
    instagram_url?: string | null;
    facebook_url?: string | null;
    /** Shop address, else the registered address; may contain line breaks. */
    address?: string | null;
  } | null;
  analytics?: {
    ga_measurement_id?: string | null;
    google_site_verification?: string | null;
  } | null;
  auth?: {
    firebase?: Partial<FirebaseWebConfig> | null;
    providers?: { google?: boolean | null; facebook?: boolean | null } | null;
  } | null;
  popup?: {
    enabled?: boolean | null;
    heading?: string | null;
    text?: string | null;
    button?: string | null;
    fine_print?: string | null;
    delay_seconds?: number | null;
    has_coupon?: boolean | null;
  } | null;
}

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId?: string;
}

export interface SiteSettings {
  name: string;
  description: string;
  url: string;
  supportEmail: string;
  supportPhone: string;
  /** Empty when no toll-free number is set; the top bar then shows supportPhone. */
  tollFreeNumber: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  /** Shown on the Contact Us page; each line break starts a new line. */
  address: string;
  gaMeasurementId: string;
  googleSiteVerification: string;
}

export interface AuthSettings {
  firebase: FirebaseWebConfig | null;
  providers: { google: boolean; facebook: boolean };
}

/** The newsletter sign-up popup (Admin → Settings → Newsletter popup). */
export interface PopupSettings {
  enabled: boolean;
  heading: string;
  text: string;
  button: string;
  finePrint: string;
  delaySeconds: number;
  hasCoupon: boolean;
}

export interface PublicSettings {
  site: SiteSettings;
  auth: AuthSettings;
  popup: PopupSettings;
}

const REVALIDATE_SECONDS = 60;
const TIMEOUT_MS = 3000;

/** Raw settings from the API, or null on any failure (API down, bad JSON, not configured). */
async function fetchPublicSettings(): Promise<ApiPublicSettings | null> {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!base) return null;
  try {
    const response = await fetch(`${base}/api/settings/public`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      // Admin → Settings changes expire this at once (POST /api/revalidate); the time limit is the fallback.
      next: { revalidate: REVALIDATE_SECONDS, tags: [SETTINGS_TAG] },
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    return payload && typeof payload === "object" ? (payload as ApiPublicSettings) : null;
  } catch {
    return null;
  }
}

function pick(apiValue: unknown, fallback: string): string {
  return typeof apiValue === "string" && apiValue.trim() ? apiValue.trim() : fallback;
}

function firebaseConfig(value: Partial<FirebaseWebConfig> | null | undefined): FirebaseWebConfig | null {
  if (!value) return null;
  const { apiKey, authDomain, projectId, appId, messagingSenderId } = value;
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return { apiKey, authDomain, projectId, appId, ...(messagingSenderId ? { messagingSenderId } : {}) };
}

/**
 * Admin-managed settings merged over the env defaults in siteConfig:
 * non-empty API values win, env values are the fallback, so the site
 * still renders when the API is unreachable or nothing is configured.
 */
export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  const api = await fetchPublicSettings();
  const store = api?.store ?? {};
  const analytics = api?.analytics ?? {};
  const firebase = firebaseConfig(api?.auth?.firebase);
  const popup = api?.popup ?? {};

  return {
    site: {
      name: pick(store.name, siteConfig.name),
      description: siteConfig.description,
      url: siteConfig.url,
      supportEmail: pick(store.support_email, siteConfig.supportEmail),
      supportPhone: pick(store.support_phone, siteConfig.supportPhone),
      tollFreeNumber: pick(store.toll_free_number, siteConfig.tollFreeNumber),
      whatsappNumber: pick(store.whatsapp_number, siteConfig.whatsappNumber),
      instagramUrl: pick(store.instagram_url, siteConfig.instagramUrl),
      facebookUrl: pick(store.facebook_url, siteConfig.facebookUrl),
      address: pick(store.address, siteConfig.address),
      gaMeasurementId: pick(analytics.ga_measurement_id, process.env.NEXT_PUBLIC_GA_ID || ""),
      googleSiteVerification: pick(
        analytics.google_site_verification,
        process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
      ),
    },
    auth: {
      firebase,
      providers: {
        google: Boolean(firebase && api?.auth?.providers?.google),
        facebook: Boolean(firebase && api?.auth?.providers?.facebook),
      },
    },
    popup: {
      enabled: popup.enabled === true,
      heading: pick(popup.heading, "Join the Insider List"),
      text: pick(popup.text, "Be the first to hear about new collections, festive offers and gold rate updates."),
      button: pick(popup.button, "Subscribe"),
      finePrint: pick(popup.fine_print, "By subscribing you agree to receive offers and updates from us by email, SMS or WhatsApp. You can unsubscribe at any time."),
      delaySeconds: typeof popup.delay_seconds === "number" && popup.delay_seconds >= 0 ? popup.delay_seconds : 8,
      hasCoupon: popup.has_coupon === true,
    },
  };
});
