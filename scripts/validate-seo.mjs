/** Validate the generated canonical pages, redirects and discovery files. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const siteUrl = "https://www.eurofisk.se";
const failures = [];
const fail = (message) => failures.push(message);
const read = (relativePath) => {
  const path = join(dist, relativePath);
  if (!existsSync(path)) { fail(`Missing ${relativePath}`); return ""; }
  return readFileSync(path, "utf8");
};
const count = (html, pattern) => [...html.matchAll(pattern)].length;
const routeFile = (url) => { const pathname = new URL(url).pathname; return pathname === "/" ? "index.html" : join(pathname, "index.html"); };
const textInsideRoot = (html) => { const start = html.indexOf('<div id="root">'); const end = html.lastIndexOf("</div>"); if (start < 0 || end <= start) return ""; return html.slice(start + '<div id="root">'.length, end).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); };

const sitemap = read("sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail("sitemap.xml is missing its XML declaration");
if (urls.length !== 15) fail(`Expected 15 canonical sitemap URLs, found ${urls.length}`);
if (new Set(urls).size !== urls.length) fail("sitemap.xml contains duplicate canonical URLs");
if (urls.some((url) => url.includes("ostra-sorgenfri") || url.endsWith("/rosengard/"))) fail("Sitemap contains a redirect route");

const descriptions = new Map();
for (const url of urls) {
  if (!url.startsWith(`${siteUrl}/`)) fail(`Non-canonical sitemap origin: ${url}`);
  const html = read(routeFile(url));
  if (!html) continue;
  const pathname = new URL(url).pathname;
  const expectedLang = pathname.startsWith("/en/") ? "en" : pathname.startsWith("/ar/") ? "ar" : "sv";
  const expectedDir = expectedLang === "ar" ? "rtl" : "ltr";
  if (!html.includes(`<html lang="${expectedLang}" dir="${expectedDir}">`)) fail(`${url} has the wrong html language or direction`);
  if (count(html, /<title>/g) !== 1) fail(`${url} must have exactly one title`);
  if (count(html, /<meta name="description"/g) !== 1) fail(`${url} must have exactly one description`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (title.length < 20 || title.length > 70) fail(`${url} title length is ${title.length}; expected 20–70 characters`);
  if (description.length < 70 || description.length > 180) fail(`${url} description length is ${description.length}; expected 70–180 characters`);
  const languageKey = `${expectedLang}:${description}`;
  if (descriptions.has(languageKey)) fail(`${url} duplicates the description on ${descriptions.get(languageKey)}`);
  descriptions.set(languageKey, url);
  if (count(html, /<link rel="canonical"/g) !== 1 || !html.includes(`<link rel="canonical" href="${url}"`)) fail(`${url} must self-canonicalize exactly once`);
  if (!html.includes('meta name="robots" content="index, follow')) fail(`${url} is not indexable`);
  for (const hreflang of ["sv", "en", "ar", "x-default"]) if (count(html, new RegExp(`<link rel="alternate" hreflang="${hreflang}"`, "g")) !== 1) fail(`${url} must have exactly one ${hreflang} alternate`);
  if (!html.includes(`<meta property="og:url" content="${url}"`)) fail(`${url} has a mismatched Open Graph URL`);
  if (!html.includes('<meta property="og:image" content="https://www.eurofisk.se/og/eurofisk-1200x630.jpg"')) fail(`${url} has the wrong Open Graph image`);
  if (count(html, /<h1(?:\s|>)/g) !== 1) fail(`${url} must have exactly one h1`);
  if (textInsideRoot(html).length < 300) fail(`${url} has less than 300 characters of rendered body text`);
  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (jsonLdBlocks.length !== 1) fail(`${url} must have exactly one JSON-LD block`);
  else { try { const data = JSON.parse(jsonLdBlocks[0][1]); if (data["@context"] !== "https://schema.org" || !Array.isArray(data["@graph"])) fail(`${url} has incomplete JSON-LD`); } catch (error) { fail(`${url} has invalid JSON-LD: ${error.message}`); } }
}

const redirectTargets = [
  ["menu/", "rosengard/menu/"], ["seafood-boil/", "rosengard/seafood-boil/"], ["om-oss/", "rosengard/om-oss/"], ["hitta-hit/", "rosengard/hitta-hit/"], ["rosengard/", ""],
];
const removedReviewTargets = [["reviews/", ""], ["rosengard/reviews/", ""], ["ostra-sorgenfri/reviews/", ""]];
for (const prefix of ["", "en/", "ar/"]) {
  for (const [from, to] of redirectTargets) {
    const relative = `${prefix}${from}index.html`;
    const html = read(relative);
    const target = `${siteUrl}/${prefix}${to}`;
    if (html && !html.includes(`http-equiv="refresh" content="0;url=${target}"`)) fail(`${relative} must redirect to ${target}`);
    if (html && html.includes('content="noindex')) fail(`${relative} must not contain noindex`);
  }
  for (const [from, to] of removedReviewTargets) {
    const relative = `${prefix}${from}index.html`;
    const html = read(relative);
    const target = `${siteUrl}/${prefix}${to}`;
    if (html && !html.includes(`http-equiv="refresh" content="0;url=${target}"`)) fail(`${relative} must redirect to ${target}`);
    if (html && html.includes('content="noindex')) fail(`${relative} must not contain noindex`);
  }
  for (const page of ["", "menu/", "seafood-boil/", "om-oss/", "hitta-hit/"]) {
    const relative = `${prefix}ostra-sorgenfri/${page}index.html`;
    const html = read(relative);
    const target = `${siteUrl}/${prefix}${page ? `rosengard/${page}` : ""}`;
    if (html && !html.includes(`http-equiv="refresh" content="0;url=${target}"`)) fail(`${relative} must redirect to ${target}`);
    if (html && html.includes('content="noindex')) fail(`${relative} must not contain noindex`);
  }
}

const notFound = read("404.html");
if (notFound.includes('<link rel="canonical"')) fail("404.html must not contain a canonical link");
if (!existsSync(join(dist, "og/eurofisk-1200x630.jpg"))) fail("dist/og/eurofisk-1200x630.jpg is missing");
if (!read("rosengard/menu/index.html").includes("Kolgrillad guldsparid")) fail("Menu HTML is missing Kolgrillad guldsparid");
const robots = read("robots.txt");
if (!robots.includes("User-agent: OAI-SearchBot\nAllow: /")) fail("robots.txt does not allow OAI-SearchBot");
if (!robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) fail("robots.txt does not advertise the sitemap");
for (const file of ["llms.txt", "llms-full.txt"]) if (!read(file).includes("EuroFisk")) fail(`${file} is missing the business name`);

if (failures.length) { console.error("SEO validation failed:"); for (const failure of failures) console.error(`  - ${failure}`); process.exit(1); }
console.log(`SEO validation passed for ${urls.length} canonical URLs.`);
