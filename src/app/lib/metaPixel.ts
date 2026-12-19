/**
 * Meta Pixel, loaded only after the visitor turns on "Annonsmätning" in the cookie banner.
 *
 * Nothing from Meta is fetched before that: no script, no request, no cookie. Meta's own GDPR
 * guide pauses a pixel that is already loaded with fbq('consent', 'revoke'); this site goes one
 * step further and does not load it at all until consent. If the visitor later withdraws,
 * fbq('consent', 'revoke') stops all further sends for the rest of the visit.
 * https://developers.facebook.com/docs/meta-pixel/implementation/gdpr
 */
export const META_PIXEL_ID = "1661811008966953";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

let loaded = false;
/** False again after a withdrawal, so no further events are even handed to the pixel. */
let granted = false;
let lastPath = "";

/** Meta's standard base code, written out so it runs under this site's Content-Security-Policy. */
function installBaseCode() {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

/** Starts the pixel and records the current page. Safe to call more than once. */
export function enableMetaPixel() {
  if (!META_PIXEL_ID || typeof window === "undefined") return;
  if (loaded) {
    window.fbq?.("consent", "grant");
    granted = true;
    return;
  }
  installBaseCode();
  window.fbq!("consent", "grant");
  window.fbq!("init", META_PIXEL_ID);
  lastPath = window.location.pathname;
  window.fbq!("track", "PageView");
  loaded = true;
  granted = true;
}

/** Stops every further send in this visit. The script stays in memory until the next page load. */
export function disableMetaPixel() {
  if (!loaded || typeof window === "undefined") return;
  granted = false;
  window.fbq?.("consent", "revoke");
}

/** The site changes page without a reload, so each new page is reported here. */
export function metaPageView() {
  if (!granted || window.location.pathname === lastPath) return;
  lastPath = window.location.pathname;
  window.fbq?.("track", "PageView");
}

/**
 * InitiateCheckout is counted once per visit (Meta should see one checkout start per visitor,
 * not one per click). A visit is the browser tab's session: sessionStorage survives page
 * changes and reloads in the same tab and is cleared when the tab closes. The flag is only
 * written after the visitor allowed ad measurement. If storage is blocked, the in-memory flag
 * still stops repeats until the next page load.
 */
const CHECKOUT_SENT_KEY = "eurofisk_meta_checkout_sent";
let checkoutSent = false;

function checkoutAlreadySent(): boolean {
  if (checkoutSent) return true;
  try {
    return window.sessionStorage.getItem(CHECKOUT_SENT_KEY) === "1";
  } catch {
    return false;
  }
}

function markCheckoutSent() {
  checkoutSent = true;
  try {
    window.sessionStorage.setItem(CHECKOUT_SENT_KEY, "1");
  } catch {
    // Storage blocked: the in-memory flag above is enough for this page load.
  }
}

/** A click on an order button: Meta's standard "InitiateCheckout", since checkout continues on Wolt. */
export function metaOrderClick(params: { dish: string; placement: string; language: string }) {
  if (!granted || checkoutAlreadySent() ||
      typeof window.fbq !== "function") return;
  window.fbq("track", "InitiateCheckout", {
    content_name: params.dish,
    content_category: params.placement,
    language: params.language,
  });
  markCheckoutSent();
}
