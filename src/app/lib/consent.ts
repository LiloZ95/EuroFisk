import { readStored, writeStored } from "./storage";

/**
 * Cookie consent and Google Consent Mode v2.
 *
 * index.html sets every consent signal to "denied" before GTM loads, then applies a saved
 * choice from the same storage key. This module saves the visitor's choice and sends the
 * matching consent update, so tags in GTM follow it without a page reload.
 *
 * Keep STORAGE_KEY, CONSENT_VERSION and MAX_AGE_DAYS in step with the inline script in index.html.
 */
export const STORAGE_KEY = "eurofisk-consent";
export const CONSENT_VERSION = 1;
const MAX_AGE_DAYS = 365;

/** The footer link fires this to open the settings again. */
export const OPEN_CONSENT_EVENT = "eurofisk:open-consent";

export interface ConsentChoice {
  /** Google Analytics: how the site is used. */
  analytics: boolean;
  /** Ad measurement (Google, and Meta once its pixel is added). */
  marketing: boolean;
}

interface StoredConsent extends ConsentChoice {
  v: number;
  ts: number;
}

type Gtag = (...args: unknown[]) => void;

function gtag(..._args: unknown[]) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[] };
  if (typeof w.gtag === "function") {
    w.gtag(..._args);
    return;
  }
  // Same shape as the gtag() stub in index.html: Google reads the arguments object, not an array.
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/** The saved choice, or null when the visitor has not chosen yet, or the choice is too old. */
export function readConsent(): ConsentChoice | null {
  const raw = readStored(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.v !== CONSENT_VERSION || typeof parsed.ts !== "number") return null;
    if (Date.now() - parsed.ts > MAX_AGE_DAYS * 24 * 60 * 60 * 1000) return null;
    return { analytics: parsed.analytics === true, marketing: parsed.marketing === true };
  } catch {
    return null;
  }
}

function signals(choice: ConsentChoice) {
  const ads = choice.marketing ? "granted" : "denied";
  return {
    analytics_storage: choice.analytics ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

/** Removes Google's first-party cookies when the visitor withdraws a consent they gave earlier. */
function clearCookies(prefixes: string[]) {
  if (typeof document === "undefined") return;
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host];
  for (let i = 1; i < parts.length - 1; i += 1) domains.push(`.${parts.slice(i).join(".")}`);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!prefixes.some((prefix) => name.startsWith(prefix))) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

/** Which button the visitor used: "Godkänn alla", "Endast nödvändiga" or "Spara val" under "Anpassa". */
export type ConsentButton = "alla" | "nodvandiga" | "anpassa";

export function saveConsent(choice: ConsentChoice, button: ConsentButton = "anpassa") {
  const previous = readConsent();
  const stored: StoredConsent = { v: CONSENT_VERSION, ts: Date.now(), ...choice };
  writeStored(STORAGE_KEY, JSON.stringify(stored));
  gtag("consent", "update", signals(choice));
  // Counted in GA4 only when the visitor allowed statistics, so a "no" is never sent anywhere.
  if (choice.analytics) {
    gtag("event", "cookie_val", {
      send_to: "G-3HQ2XX05YR",
      knapp: button,
      statistik: "ja",
      annonsmatning: choice.marketing ? "ja" : "nej",
      andrat_val: previous ? "ja" : "nej",
    });
  }
  if (previous?.analytics && !choice.analytics) clearCookies(["_ga", "_gid"]);
  if (previous?.marketing && !choice.marketing) clearCookies(["_gcl", "_fbp", "_fbc"]);
}

export function openConsentSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
