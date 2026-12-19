/**
 * Sends a Google Analytics event, "bestall_klick", for every click on a link to the ordering
 * site (order.site). One listener on the document covers every order button and link on
 * every page, so new buttons are counted without extra code.
 *
 * Consent: the event goes through gtag(), so the Google tag applies the visitor's choice
 * from the cookie banner (Consent Mode v2). Nothing here reads or writes cookies.
 */
import { metaOrderClick } from "./metaPixel";

const GA4_ID = "G-3HQ2XX05YR";
const ORDER_HOST = "order.site";
export const ORDER_CLICK_EVENT = "bestall_klick";

type Gtag = (...args: unknown[]) => void;

function gtag(..._args: unknown[]) {
  const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[] };
  if (typeof w.gtag === "function") {
    w.gtag(..._args);
    return;
  }
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/** Readable names for the page sections that hold order links, keyed by their heading id. */
const SECTION_NAMES: Record<string, string> = {
  "qm-h": "startsida-meny",
  "sb-h": "startsida-seafood-boil",
  "h-sb": "meny-seafood-boil",
  "h-grill": "meny-kolgrillat",
  "h-fried": "meny-friterat",
  "h-sides": "meny-tillbehor",
  "h-drinks": "meny-dryck",
  "sbp-h": "seafood-boil-sida",
  "mk-h": "seafood-boil-fler-ratter",
  "c-pick": "hitta-hit-avhamtning",
  "know-title": "hitta-hit-bra-att-veta",
};

/** Where on the page the link sits, in words that make sense in a GA4 report. */
function placement(link: Element): string {
  if (link.closest(".mnav")) return "mobilmeny";
  if (link.closest(".site-header")) return "sidhuvud";
  if (link.closest(".site-footer")) return "sidfot";
  if (link.closest(".hero")) return "toppbild";
  if (link.closest(".page-head")) return "sidtopp";
  if (link.closest(".menu-more")) return "meny-slut";
  const section = link.closest("section[aria-labelledby], article[aria-labelledby]");
  const id = section?.getAttribute("aria-labelledby");
  if (id) return SECTION_NAMES[id] ?? id;
  return "ovrigt";
}

/** The dish the link opens, from the ordering site's address, or "hela-menyn" for the menu itself. */
function itemFromUrl(url: URL): string {
  const parts = url.pathname.split("/").filter(Boolean);
  const venue = parts.indexOf("eurofisk-rosengrd");
  const rest = venue >= 0 ? parts.slice(venue + 1) : [];
  if (rest.length === 0) return "hela-menyn";
  return rest.join("/").replace(/-itemid-[0-9a-f]+$/i, "");
}

function onClick(event: MouseEvent) {
  // auxclick also fires for the right button, which only opens the context menu.
  if (event.type === "auxclick" && event.button !== 1) return;
  const target = event.target as Element | null;
  const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link) return;
  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }
  if (url.hostname !== ORDER_HOST && !url.hostname.endsWith(`.${ORDER_HOST}`)) return;

  const where = placement(link);
  const dish = itemFromUrl(url);
  const language = document.documentElement.lang || "sv";
  gtag("event", ORDER_CLICK_EVENT, {
    send_to: GA4_ID,
    knapp_plats: where,
    knapp_text: (link.textContent ?? "").replace(/[↗\s]+/g, " ").trim().slice(0, 100),
    ratt: dish,
    leverans: url.searchParams.get("deliveryMethod") ?? "",
    sprak: language,
    sida: window.location.pathname,
    link_url: url.origin + url.pathname,
  });
  // Only sends when the visitor allowed ad measurement (otherwise the pixel is not loaded),
  // and only on the first order click of the visit. bestall_klick above still counts every click.
  metaOrderClick({ dish, placement: where, language });
}

let started = false;

/** Call once in the browser. Safe to call again: it only ever adds one listener. */
export function startOrderClickTracking() {
  if (started || typeof document === "undefined") return;
  started = true;
  // Capture phase, so the click is counted even if a component stops it from bubbling.
  document.addEventListener("click", onClick, true);
  // Middle-click and "open in new tab" from the keyboard arrive as auxclick.
  document.addEventListener("auxclick", onClick as EventListener, true);
}
