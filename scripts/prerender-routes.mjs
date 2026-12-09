/** Build one crawlable HTML file for every canonical route and redirect legacy paths. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const shellPath = join(dist, "index.html");
const seoPath = join(root, "src/content/seo.json");
const SITE_URL = "https://www.eurofisk.se";
const PHONE = "+46 79 016 48 13";
const ORDER_URL = "https://order.site/eurofisk/sv/swe/malmo/restaurant/eurofisk-rosengrd";
const LANGUAGES = JSON.parse(readFileSync(seoPath, "utf8")).languages;
const SEO = JSON.parse(readFileSync(seoPath, "utf8"));
const LANGUAGE_ORDER = ["sv", "en", "ar"];
const SUBPAGES = ["/menu", "/seafood-boil", "/om-oss", "/hitta-hit"];
const REMOVED_PAGES = ["/reviews"];
const PAGE_PATHS = ["/", ...SUBPAGES];
const shell = existsSync(shellPath) ? readFileSync(shellPath, "utf8") : "";
const seoMarker = /<!-- SEO_META_START[\s\S]*?SEO_META_END -->/;

if (!shell || !seoMarker.test(shell)) {
  console.error("dist/index.html or its SEO markers are missing — run the Vite build first.");
  process.exit(1);
}

const { render, heroImage, menuSections } = await import(pathToFileURL(join(root, "dist-ssr/entry-server.js")).href);

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
function escapeXml(value) { return escapeHtml(value).replaceAll("'", "&apos;"); }
function safeJson(value) { return JSON.stringify(value).replaceAll("<", "\\u003c"); }
function localizedPath(lang, logicalPath) {
  const prefix = LANGUAGES[lang].prefix;
  if (logicalPath === "/") return prefix || "/";
  return `${prefix}${logicalPath}`;
}
function canonicalUrl(lang, logicalPath) {
  const path = localizedPath(lang, logicalPath);
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
}
function branchPath(pagePath) { return pagePath === "/" ? "/" : `/rosengard${pagePath}`; }
function pageTitle(lang, pagePath) {
  const locale = LANGUAGES[lang];
  if (pagePath === "/") return locale.homeTitle;
  // A page can have its whole title written out in seo.json ("fullTitles"). The other pages get the shared ending.
  return locale.fullTitles?.[pagePath] ?? `${locale.pageTitles[pagePath]} — EuroFisk Rosengård | Malmö`;
}
/** The menu as structured data: one section for each headline on the menu page and one item for each dish, without prices. */
function menuData(lang) {
  return {
    "@type": "Menu", url: canonicalUrl(lang, "/rosengard/menu"), inLanguage: lang,
    hasMenuSection: menuSections(lang).map((section) => ({
      "@type": "MenuSection", name: section.name,
      hasMenuItem: section.items.map((item) => ({ "@type": "MenuItem", name: item.name, description: item.description })),
    })),
  };
}
function pageDescription(lang, pagePath) { return LANGUAGES[lang].descriptions[pagePath]; }
function pageName(lang, pagePath) { return LANGUAGES[lang].pages[pagePath]; }

function structuredData(meta) {
  const organizationId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const businessId = `${SITE_URL}/#restaurant`;
  const graph = [
    { "@type": "Organization", "@id": organizationId, name: "EuroFisk", url: `${SITE_URL}/`, logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-touch-icon.png`, width: 180, height: 180 }, telephone: PHONE },
    { "@type": "WebSite", "@id": websiteId, url: `${SITE_URL}/`, name: "EuroFisk", inLanguage: meta.lang, publisher: { "@id": organizationId } },
    {
      "@type": "Restaurant", "@id": businessId, name: "EuroFisk (Rosengård)", description: meta.description, inLanguage: meta.lang,
      url: canonicalUrl(meta.lang, "/"), image: [
        `${SITE_URL}${SEO.og.image}`, `${SITE_URL}${SEO.og.portrait}`, `${SITE_URL}${SEO.og.square}`,
      ], telephone: PHONE, priceRange: "150–300 kr", currenciesAccepted: "SEK", paymentAccepted: "Cash, Card, Swish",
      address: { "@type": "PostalAddress", streetAddress: SEO.branches.rosengard.streetAddress, postalCode: SEO.branches.rosengard.postalCode, addressLocality: SEO.branches.rosengard.addressLocality, addressCountry: SEO.branches.rosengard.addressCountry },
      geo: { "@type": "GeoCoordinates", latitude: SEO.branches.rosengard.latitude, longitude: SEO.branches.rosengard.longitude },
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday"], opens: "10:00", closes: "19:00" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "10:00", closes: "20:00" },
      ],
      hasMap: "https://maps.app.goo.gl/ER9JojtcB5f3izCW6", hasMenu: meta.pagePath === "/menu" ? menuData(meta.lang) : canonicalUrl(meta.lang, "/rosengard/menu"), servesCuisine: ["Seafood", "Fish"],
      sameAs: ["https://www.instagram.com/euro.fisk/", "https://www.facebook.com/Eurofisk", "https://www.tiktok.com/@eurofisk"], parentOrganization: { "@id": organizationId },
      potentialAction: { "@type": "OrderAction", target: ORDER_URL }, areaServed: { "@type": "City", name: "Malmö" },
    },
    { "@type": "WebPage", "@id": `${meta.url}#webpage`, url: meta.url, name: meta.title, description: meta.description, inLanguage: meta.lang, isPartOf: { "@id": websiteId }, about: { "@id": businessId }, primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${SEO.og.image}`, width: SEO.og.width, height: SEO.og.height } },
  ];
  const breadcrumbItems = [{ name: pageName(meta.lang, "/"), item: canonicalUrl(meta.lang, "/") }];
  if (meta.pagePath !== "/") breadcrumbItems.push({ name: pageName(meta.lang, meta.pagePath), item: meta.url });
  graph.push({ "@type": "BreadcrumbList", itemListElement: breadcrumbItems.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.item })) });
  return { "@context": "https://schema.org", "@graph": graph };
}

function seoBlock(meta, { redirect = false, noCanonical = false, redirectTo = "", heroPreload = false } = {}) {
  redirect = redirect || Boolean(redirectTo);
  // Reviewed picture descriptions for Swedish and English canonical pages.
  const shareImageAlt = !redirect && !noCanonical && meta.lang === "sv"
    ? "Laxfilé och räkor grillas över glödande kol hos EuroFisk i Rosengård, Malmö"
    : !redirect && !noCanonical && meta.lang === "en"
      ? "Salmon fillet and shrimp grilling over glowing charcoal at EuroFisk in Rosengård, Malmö"
      : "EuroFisk in Rosengård, Malmö";
  const locale = LANGUAGES[meta.lang];
  const alternates = LANGUAGE_ORDER.map((lang) => `      <link rel="alternate" hreflang="${lang}" href="${escapeHtml(canonicalUrl(lang, meta.logicalPath))}" />`).join("\n");
  const xDefault = `      <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl("sv", meta.logicalPath))}" />`;
  const robots = redirect ? "index, follow" : meta.indexable ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" : "noindex, follow";
  const canonical = noCanonical ? "" : `      <link rel="canonical" href="${escapeHtml(meta.url)}" />`;
  const jsonLd = redirect || noCanonical ? "" : `      <script type="application/ld+json">${safeJson(structuredData(meta))}</script>`;
  return `<!-- SEO_META_START — generated for ${meta.logicalPath} (${meta.lang}) -->
      <title>${escapeHtml(meta.title)}</title>
      <meta name="description" content="${escapeHtml(meta.description)}" />
      <meta name="robots" content="${robots}" />
${canonical}
${alternates}
${xDefault}
      <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="EuroFisk" />
      <meta property="og:locale" content="${locale.ogLocale}" />
      <meta property="og:url" content="${escapeHtml(meta.url)}" />
      <meta property="og:title" content="${escapeHtml(meta.title)}" />
      <meta property="og:description" content="${escapeHtml(meta.description)}" />
      <meta property="og:image" content="${SITE_URL}${SEO.og.image}" />
      <meta property="og:image:secure_url" content="${SITE_URL}${SEO.og.image}" />
      <meta property="og:image:type" content="${SEO.og.imageType}" />
      <meta property="og:image:width" content="${SEO.og.width}" />
      <meta property="og:image:height" content="${SEO.og.height}" />
      <meta property="og:image:alt" content="${escapeHtml(shareImageAlt)}" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="${escapeHtml(meta.title)}" />
      <meta name="twitter:description" content="${escapeHtml(meta.description)}" />
      <meta name="twitter:image" content="${SITE_URL}${SEO.og.image}" />
      <meta name="twitter:image:alt" content="${escapeHtml(shareImageAlt)}" />
${jsonLd}
${heroPreload ? `      <link rel="preload" as="image" href="${escapeHtml(heroImage)}" type="image/webp" fetchpriority="high" />` : ""}
      <!-- SEO_META_END -->`;
}

function renderHtml(meta, body = "", options = {}) {
  const head = seoBlock(meta, options);
  const redirect = options.redirectTo ? `<meta http-equiv="refresh" content="0;url=${escapeHtml(options.redirectTo)}" />` : "";
  return shell.replace(seoMarker, head).replace(/<html lang="[^"]+"(?: dir="[^"]+")?>/, `<html lang="${meta.lang}" dir="${meta.dir}">`).replace('<div id="root"></div>', `<div id="root">${body}</div>`).replace("</head>", `${redirect}</head>`);
}
function writeRoute(routePath, html) {
  if (routePath === "/") writeFileSync(shellPath, html);
  else { const directory = join(dist, routePath); mkdirSync(directory, { recursive: true }); writeFileSync(join(directory, "index.html"), html); }
}
function metaFor(lang, pagePath, logicalPath = branchPath(pagePath), indexable = true) {
  return { lang, dir: LANGUAGES[lang].dir, pagePath, logicalPath, url: canonicalUrl(lang, logicalPath), title: pageTitle(lang, pagePath), description: pageDescription(lang, pagePath), indexable };
}

const indexablePages = [];
for (const lang of LANGUAGE_ORDER) {
  const rootMeta = metaFor(lang, "/", "/");
  const rootPath = localizedPath(lang, "/");
  // Only the three start pages show the top picture, so only they preload it.
  writeRoute(rootPath, renderHtml(rootMeta, await render(rootPath), { heroPreload: true }));
  indexablePages.push(rootMeta);

  for (const pagePath of SUBPAGES) {
    const canonicalMeta = metaFor(lang, pagePath);
    const canonicalPath = localizedPath(lang, canonicalMeta.logicalPath);
    writeRoute(canonicalPath, renderHtml(canonicalMeta, await render(canonicalPath)));
    indexablePages.push(canonicalMeta);

    const shortPath = localizedPath(lang, pagePath);
    const shortMeta = { ...canonicalMeta, logicalPath: pagePath, url: canonicalUrl(lang, canonicalMeta.logicalPath) };
    writeRoute(shortPath, renderHtml(shortMeta, "", { redirectTo: shortMeta.url }));
  }

  for (const removedPage of REMOVED_PAGES) {
    const removedMeta = metaFor(lang, "/", "/");
    const shortPath = localizedPath(lang, removedPage);
    const branchRemovedPath = localizedPath(lang, branchPath(removedPage));
    writeRoute(shortPath, renderHtml(removedMeta, "", { redirectTo: canonicalUrl(lang, "/") }));
    writeRoute(branchRemovedPath, renderHtml(removedMeta, "", { redirectTo: canonicalUrl(lang, "/") }));
  }

  const branchRoot = localizedPath(lang, "/rosengard");
  const branchMeta = metaFor(lang, "/", "/");
  writeRoute(branchRoot, renderHtml(branchMeta, "", { redirectTo: canonicalUrl(lang, "/") }));

  for (const retiredPage of PAGE_PATHS) {
    const retiredPath = `/ostra-sorgenfri${retiredPage === "/" ? "" : retiredPage}`;
    const targetLogical = retiredPage === "/" ? "/" : branchPath(retiredPage);
    const retiredMeta = metaFor(lang, retiredPage, targetLogical);
    writeRoute(localizedPath(lang, retiredPath), renderHtml(retiredMeta, "", { redirectTo: canonicalUrl(lang, targetLogical) }));
  }

  for (const removedPage of REMOVED_PAGES) {
    const retiredPath = `/ostra-sorgenfri${removedPage}`;
    const removedMeta = metaFor(lang, "/", "/");
    writeRoute(localizedPath(lang, retiredPath), renderHtml(removedMeta, "", { redirectTo: canonicalUrl(lang, "/") }));
  }
}

const notFoundMeta = { lang: "sv", dir: "ltr", pagePath: "/", logicalPath: "/", url: `${SITE_URL}/`, title: "Sidan hittades inte | EuroFisk", description: "Sidan du sökte finns inte.", indexable: false };
writeFileSync(join(dist, "404.html"), renderHtml(notFoundMeta, "", { noCanonical: true }));
writeFileSync(join(dist, ".nojekyll"), "");

const lastModified = new Date().toISOString().slice(0, 10);
const sitemapEntries = indexablePages.map((meta) => {
  const alternates = LANGUAGE_ORDER.map((lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(canonicalUrl(lang, meta.logicalPath))}" />`).join("\n");
  return `  <url>\n    <loc>${escapeXml(meta.url)}</loc>\n    <lastmod>${lastModified}</lastmod>\n${alternates}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(canonicalUrl("sv", meta.logicalPath))}" />\n    <image:image><image:loc>${SITE_URL}${SEO.og.image}</image:loc><image:title>EuroFisk in Rosengård, Malmö</image:title></image:image>\n  </url>`;
}).join("\n");
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapEntries}\n</urlset>\n`);

writeFileSync(join(dist, "robots.txt"), `# EuroFisk public website\nUser-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

const llms = `# EuroFisk\n\n> EuroFisk is a fish and seafood restaurant in Rosengård, Malmö, Sweden.\n\n## Location\n\n- [EuroFisk Rosengård](${SITE_URL}/): Adlerfelts väg 2, 213 70 Malmö. Monday–Tuesday 10:00–19:00; Wednesday–Sunday 10:00–20:00.\n\n## Canonical pages\n\n- [Menu](${SITE_URL}/rosengard/menu/)\n- [Seafood Boil](${SITE_URL}/rosengard/seafood-boil/)\n- [About us](${SITE_URL}/rosengard/om-oss/)\n- [Find us](${SITE_URL}/rosengard/hitta-hit/)\n\n## Contact\n\nPhone: ${PHONE}. Order online: ${ORDER_URL}.\n`;
writeFileSync(join(dist, "llms.txt"), llms);
writeFileSync(join(dist, "llms-full.txt"), `${llms}\n## Menu\n\n- Kolgrillad guldsparid\n- Kolgrillad havsabborre\n- Kolgrillad laxfilé\n- Kolgrillade räkor\n- Friterade sardiner\n- Friterade räkor\n- Friterad rödmullet\n- Friterade bläckfiskringar\n- Friterad guldsparid\n- Seafood Boil med räkor, musslor, kräftor, bläckfisk och majs\n- Tillbehör och dryck finns på beställningssidan.\n`);
