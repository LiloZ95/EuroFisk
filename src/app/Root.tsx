import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useT } from "@/app/lib/branchCopy";
import { useBranch } from "@/app/lib/BranchContext";
import { branchPath, getBranchIdFromPath, phoneDisplayFor, stripBranchFromPath } from "@/app/lib/branches";
import { LANGS, pathForLang, stripLangFromPath, useLang, type Lang } from "@/app/lib/LangContext";
import { LOGO_SIZE } from "@/app/lib/images";
import { SiteLink, useSiteLocation, type SiteDestination } from "@/app/lib/siteRouter";
import { fmt } from "@/app/lib/translations";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { ROSENGARD_ASSETS } from "@/app/lib/rosengardAssets";
import { ORDER_URL } from "@/app/lib/ordering";
import { loadMotion, scrollToTop, startSmoothScroll } from "@/app/lib/motionRuntime";
import SEO_DATA from "@/content/seo.json";
import CookieConsent, { useConsentCopy } from "@/app/components/CookieConsent";
import { openConsentSettings } from "@/app/lib/consent";
import { startOrderClickTracking } from "@/app/lib/orderTracking";
import { metaPageView } from "@/app/lib/metaPixel";

const SITE_URL = "https://www.eurofisk.se";
const SEO_LANGS: Lang[] = ["sv", "en", "ar"];

function absoluteSiteUrl(lang: Lang, logicalPath: string) {
  const path = pathForLang(logicalPath, lang);
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
}

/** The pages that exist. Every other address shows the 404 page. */
const KNOWN_PAGES = ["/", "/menu", "/seafood-boil", "/om-oss", "/about", "/hitta-hit", "/find"];

function LanguageButtons() {
  const { lang, setLang } = useLang();
  const copy = useRosengardCopy();
  const { pathname } = useSiteLocation();
  // On the 404 page the buttons open the start page in that language, not the same missing address.
  const notFound = !KNOWN_PAGES.includes(stripBranchFromPath(pathname));
  const logicalPath = notFound ? "/" : stripLangFromPath(pathname);
  return <div className="langs" role="group" aria-label={copy.chooseLanguage}>
    {LANGS.map((option) => { const raw = pathForLang(logicalPath, option.code); const href = raw === "/" ? "/" : `${raw}/`; return <a key={option.code} className="lang-btn" lang={option.code} href={href} hrefLang={option.code} aria-current={option.code === lang ? "true" : undefined} onClick={notFound ? undefined : (event) => { event.preventDefault(); setLang(option.code); }}>{option.code === "ar" ? "عربي" : option.code.toUpperCase()}</a>; })}
  </div>;
}

export default function Root({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const t = useT();
  const copy = useRosengardCopy();
  const consentCopy = useConsentCopy();
  const location = useSiteLocation();
  const { branch, branchId, pathFor } = useBranch();
  const [navOpen, setNavOpen] = useState(false);
  const navButtonRef = useRef<HTMLButtonElement>(null);
  const currentPage = stripBranchFromPath(location.pathname);

  useEffect(() => {
    setNavOpen(false);
    if (!location.hash) scrollToTop();
  }, [location.hash, location.pathname]);

  // One document-wide listener counts every click to the ordering site (GA4 event "bestall_klick").
  useEffect(() => { startOrderClickTracking(); }, []);
  // Meta Pixel page views for page changes without a reload (does nothing until ad measurement is allowed).
  useEffect(() => { metaPageView(); }, [location.pathname]);

  // Load the animation runtime only once the browser is idle, so it never competes with the first paint.
  useEffect(() => {
    let stopSmoothScroll = () => {};
    const start = () => {
      loadMotion().catch(() => {}); // pages animate once it arrives; until then they switch instantly
      stopSmoothScroll = startSmoothScroll();
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 2500 });
      return () => { window.cancelIdleCallback(id); stopSmoothScroll(); };
    }
    const id = window.setTimeout(start, 1200);
    return () => { window.clearTimeout(id); stopSmoothScroll(); };
  }, []);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setNavOpen(false);
      navButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);

  useEffect(() => {
    const pathBranch = getBranchIdFromPath(location.pathname);
    const currentLogicalPath = stripLangFromPath(location.pathname);
    const logicalPage = currentPage === "/about" ? "/om-oss" : currentPage === "/find" ? "/hitta-hit" : currentPage;
    const validPage = ["/", "/menu", "/seafood-boil", "/om-oss", "/hitta-hit"].includes(logicalPage);
    const locale = SEO_DATA.languages[lang];
    const indexable = validPage;
    // A page can have its whole title written out in seo.json ("fullTitles"). The other pages get the shared ending.
    const fullTitle = (locale as { fullTitles?: Record<string, string> }).fullTitles?.[logicalPage];
    const title = !validPage ? `${t.notFoundTitle} | EuroFisk` : logicalPage === "/" ? locale.homeTitle : fullTitle ?? `${locale.pageTitles[logicalPage as keyof typeof locale.pageTitles]} — EuroFisk Rosengård | Malmö`;
    const description = !validPage ? t.notFoundSub : locale.descriptions[logicalPage as keyof typeof locale.descriptions];
    const canonicalLogicalPath = !validPage ? currentLogicalPath : logicalPage === "/" ? "/" : branchPath(branchId, logicalPage);
    const canonical = absoluteSiteUrl(lang, canonicalLogicalPath);
    const image = `${SITE_URL}${SEO_DATA.og.image}`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", indexable ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" : "noindex, follow");
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    for (const alternateLang of SEO_LANGS) document.querySelector(`link[rel="alternate"][hreflang="${alternateLang}"]`)?.setAttribute("href", absoluteSiteUrl(alternateLang, canonicalLogicalPath));
    document.querySelector('link[rel="alternate"][hreflang="x-default"]')?.setAttribute("href", absoluteSiteUrl("sv", canonicalLogicalPath));
    const socialTags: Array<[string, string]> = [
      ['meta[property="og:url"]', canonical], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description], ['meta[property="og:image"]', image], ['meta[property="og:image:secure_url"]', image], ['meta[property="og:image:type"]', SEO_DATA.og.imageType], ['meta[property="og:image:width"]', String(SEO_DATA.og.width)], ['meta[property="og:image:height"]', String(SEO_DATA.og.height)], ['meta[name="twitter:title"]', title], ['meta[name="twitter:description"]', description], ['meta[name="twitter:image"]', image],
    ];
    for (const [selector, value] of socialTags) document.querySelector(selector)?.setAttribute("content", value);
  }, [branch, branchId, copy, currentPage, lang, location.pathname, t]);

  const navItems: Array<{ label: string; page: string; to: SiteDestination }> = [
    { label: copy.home, page: "/", to: pathFor() },
    { label: copy.menu, page: "/menu", to: pathFor("/menu") },
    { label: copy.about, page: "/om-oss", to: pathFor("/om-oss") },
    { label: copy.find, page: "/hitta-hit", to: pathFor("/hitta-hit") },
  ];

  return <>
    <a className="skip" href="#content">{t.skipToContent}</a>
    <header className="site-header">
      <div className="wrap hrow">
        <SiteLink to={pathFor()} className="brand" aria-label={`EuroFisk ${branch.area}`}><img src={ROSENGARD_ASSETS.logo} alt="EuroFisk" width={LOGO_SIZE.width} height={LOGO_SIZE.height} /></SiteLink>
        <nav className="mainnav" aria-label={t.navHome}>{navItems.map((item) => <SiteLink key={item.page} to={item.to} aria-current={currentPage === item.page ? "page" : undefined}>{item.label}</SiteLink>)}</nav>
        <div className="grow" />
        <LanguageButtons />
        <a className="btn btn-primary btn-sm hdr-cta" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.order}<span aria-hidden="true">↗</span></a>
        <button ref={navButtonRef} type="button" className="menu-btn" aria-expanded={navOpen} aria-controls="mobile-navigation" aria-label={navOpen ? t.navClose : t.navOpen} onClick={() => setNavOpen((open) => !open)}>{navOpen ? <X /> : <Menu />}</button>
      </div>
      {navOpen && <div id="mobile-navigation" className="mnav"><div className="wrap"><nav aria-label={t.navHome}>{navItems.map((item) => <SiteLink key={item.page} to={item.to} aria-current={currentPage === item.page ? "page" : undefined} onClick={() => setNavOpen(false)}>{item.label}</SiteLink>)}</nav><LanguageButtons /></div></div>}
    </header>
    <main id="content">{children}</main>
    <footer className="site-footer"><div className="wrap fgrid"><div><img className="flogo" src={ROSENGARD_ASSETS.logoW} alt="EuroFisk" width={LOGO_SIZE.width} height={LOGO_SIZE.height} /><p className="ftag">{fmt(t.footerTagline, { area: branch.area })}</p></div><div><h2>{t.footerContact}</h2><p><a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">{branch.address}</a></p><p>{branch.hours.summary[lang]}</p><p><a href={branch.phoneHref} dir="ltr">{phoneDisplayFor(branch, lang)}</a></p><p className="social-links"><a href="https://www.instagram.com/euro.fisk/" target="_blank" rel="noopener noreferrer">Instagram</a> · <a href="https://www.facebook.com/Eurofisk" target="_blank" rel="noopener noreferrer">Facebook</a> · <a href="https://www.tiktok.com/@eurofisk" target="_blank" rel="noopener noreferrer">TikTok</a></p></div><div><h2>{t.footerNav}</h2><ul>{navItems.map((item) => <li key={item.page}><SiteLink to={item.to}>{item.label}</SiteLink></li>)}</ul></div><div><h2>{copy.order}</h2><a className="btn btn-primary btn-sm" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.order}<span aria-hidden="true">↗</span></a><p className="small">{copy.menuNote}</p></div></div><div className="wrap fbottom"><span><bdi>© 2026 Svensk Fiskhandel AB · Org.nr 559392-7345</bdi></span><button type="button" className="cc-footer-link" onClick={openConsentSettings}>{consentCopy.settings}</button><LanguageButtons /></div></footer>
    <CookieConsent />
  </>;
}
