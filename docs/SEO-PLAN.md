# EuroFisk website: SEO and AI-search change plan

Written 29 November 2026, 21:35 (UTC+2), from the working tree as it stood then: the
uncommitted redesign on top of commit `5720577`, last source change 15:07 the same day.
It follows an audit of the live site made on 28 November.

Updated 29 November 2026, 21:47 (UTC+2) with the owner's answers. Changed: the two owner
lists, the task order, A1 (steps 1 and 8), A6, A7, A8, A10, A11, A12 and the final check.

Updated again at 21:55 with the Google Maps link and the last three facts. Changed: the
two owner lists, A7 (`mapsUrl`), A10 (step 6) and A12 (five answers). Nothing in this file
waits on the owner now, apart from two optional items.

Owner revision 29 November 2026: the standalone reviews page is removed. Customer voices now live as a responsive home-page section, and the old review URLs redirect to the home page.

Full plan with the owner's tasks and background: https://claude.ai/artifact/KzmSghTp2e1xXaA13RHVxx

## How to use this file

- Order: A2, A10, A1, A3, A4, then A5 to A13. A1 to A4 matter most for search. A10 comes
  early because the owner asked for it and it makes A1 simpler. One task per commit.
- Do not change the visual design or the page wording unless a task says so.
- Keep Swedish, English and Arabic in step.
- After each task run `npm run typecheck` and `npm run build`, then report the files changed.
- Read each file before editing it. Line numbers are left out on purpose.
- Tick the box under "Progress" when a task's "Done when" holds.
- Part B is the owner's work in Google, Cloudflare, the CMS and other accounts. Do not attempt it.

## Project facts

- Vite 6 and React 18.3 single-page app with its own router (`src/app/lib/siteRouter.tsx`). No React Router.
- Published as static files on GitHub Pages by `.github/workflows/deploy.yml`, behind Cloudflare. No server code runs in production.
- Build chain: `scripts/fetch-content.mjs` (CMS to `src/content/content.json`), then `vite build`, then `scripts/prerender-routes.mjs` (one `index.html` per route with head tags, plus sitemap, robots and llms files), then `scripts/validate-seo.mjs`.
- Pages in each language (sv, en, ar): home, menu, seafood-boil, om-oss and hitta-hit. Swedish has no prefix, English uses `/en`, Arabic uses `/ar`.
- Page copy and menu live in code: `src/app/lib/rosengardCopy.ts` and `src/app/lib/rosengardMenu.ts`. Branch facts live in `src/app/lib/branches.ts`.

## Progress

- [x] A1 Page text inside the HTML files
- [x] A2 Welcome pop-up no longer opens by itself
- [x] A3 One home page, not two
- [x] A4 Working preview picture
- [x] A5 Address written one way
- [x] A6 One source for titles and descriptions, unique per page
- [x] A7 Restaurant structured data corrected
- [x] A8 Crawlable links, prototype note removed
- [x] A9 Top picture loads fast
- [x] A10 Home customer voices section replaces the standalone reviews page
- [x] A11 No prices anywhere, menu file for AI tools corrected
- [x] A12 Question-and-answer block (five answers)
- [x] A13 Small items

## Owner decisions (29 November 2026)

| Topic | Decision | Used in |
| --- | --- | --- |
| Prices | The site shows no prices. Price range for the hidden business facts: 150–300 kr | A7, A11 |
| Reviews page | Remove the standalone route; keep a customer voices section on the home page | A10 |
| Social profiles | Confirmed: `https://www.instagram.com/euro.fisk/`, `https://www.facebook.com/Eurofisk`, `https://www.tiktok.com/@eurofisk` | A7, A8 |
| Google Maps link | `https://maps.app.goo.gl/ER9JojtcB5f3izCW6`. Checked 29 November: it opens the profile "EuroFisk (Rosengård)" | A7, A10 |
| Payment | Card, Swish and cash | A7, A12 |
| Halal | Yes, the food is halal | A12 |
| Parking | Free parking on site | A12 |
| Large orders and catering | Yes, by phone or in the online ordering menu | A12 |
| Fresh raw fish | Yes, sold at Rosengård | A12 |

## Still waiting on the owner

Nothing required. Two optional items:

| Input | Needed for |
| --- | --- |
| The Google review link from the Business Profile | A10 second button |
| A fresh copy of the Google reviews in their original language | A10 |

Where a value is pending, leave a `TODO(owner)` comment and say so in your report. Never
write an answer or a review text yourself.

## Part A: tasks

### A1. Put the page text inside the HTML files

**Why:** every built page has an empty `<div id="root"></div>`. The text exists only after
JavaScript runs. Google runs JavaScript; Bing and most AI crawlers read the raw HTML.

**Now:** `scripts/prerender-routes.mjs` writes the head tags for each route and leaves the
body empty. `src/main.tsx` uses `createRoot`.

**Change:**

1. Do A2 and A10 first. No dialog may be open while pages are rendered, and A10 removes the
   last page that uses the old animation wrappers.
2. Let the app render without a browser. `SiteRouter` (`readLocation()` in
   `src/app/lib/siteRouter.tsx`) and `LangProvider` (`src/app/lib/LangContext.tsx`) read
   `window.location` for their first state. Give `App`, `SiteRouter` and `LangProvider` an
   optional `initialPath` prop and use it when it is set.
3. Remove dates from rendering. `Hours` in `src/app/components/rosengard/RosengardShared.tsx`
   and `TodayHours` in `src/app/pages/RosengardHomePage.tsx` call `new Date()` while
   rendering. Pre-rendered HTML would freeze the build day, and hydration would mismatch on
   other days. Work out "today" in an effect after mount. The static HTML shows the full
   opening hours with no "today" marker.
4. Add `src/entry-server.tsx` exporting `render(path): Promise<string>`. Use
   `renderToPipeableStream` from `react-dom/server` and resolve in `onAllReady`, so the
   `lazy()` pages inside `<Suspense>` in `src/app/App.tsx` are included.
5. Add a second build step, `vite build --ssr src/entry-server.tsx --outDir dist-ssr`, run
   in `postbuild` before `prerender-routes.mjs`. Add `dist-ssr` to `.gitignore`.
6. In `prerender-routes.mjs`, for every route pushed to `indexablePages`, call `render()`
   and put the markup inside `<div id="root">` in `renderHtml()`. Redirect pages and
   `404.html` keep an empty root.
7. In `src/main.tsx`, use `hydrateRoot` when `#root` already has children, and `createRoot`
   otherwise.
8. Nothing may be invisible before JavaScript runs. The wrappers in
   `src/app/lib/animations.tsx` start at `opacity: 0`. After A10 and the file deletions in
   A9, nothing should import that file: delete it. If something still imports it, its
   wrappers must use `initial={false}` on the server and on the first client render.
9. In `scripts/validate-seo.mjs`, for every sitemap URL require exactly one `<h1>` and at
   least 300 characters of text inside `#root`. Also require the text
   "Kolgrillad guldsparid" in `dist/rosengard/menu/index.html`.

**Done when:** the build passes with the new checks, the browser console shows no hydration
warning on any page in the three languages, and the pages look the same as before.

### A2. Stop the welcome pop-up opening by itself

**Why:** a dialog covers the page the moment someone arrives. Google advises against
dialogs that cover the content on arrival:
https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials

**Now:** `OrderProvider` in `src/app/lib/OrderContext.tsx` starts with
`useState(shouldShowIntro)`, so `OrderChooser` (rendered in `src/app/Root.tsx`) opens on the
first visit of every session. Nothing else opens it: the only callers of `openOrder` are in
the unused `src/app/pages/HomePage.tsx`.

**Change:** start closed with `useState(false)`. If nothing opens the dialog after that,
remove `OrderChooser`, `OrderButton` and the intro logic. If the owner wants a welcome
message, build it as a small strip that does not cover the page.

**Done when:** a new private window shows the page with no dialog.

### A3. One home page, not two

**Why:** `/` and `/rosengard/` render the same `RosengardHomePage`, each with a canonical to
itself, in all three languages. `/` should be the home page, because that is the address
people type and share.

**Change:**

- In `prerender-routes.mjs`, build the page at `/` (and `/en/`, `/ar/`) with the Rosengård
  branch data, so it gets the restaurant title, description and structured data.
- Write `/rosengard/index.html` (and its `en` and `ar` versions) as a redirect page to `/`,
  the same way the `/ostra-sorgenfri/` pages are written: an instant
  `<meta http-equiv="refresh">` plus a canonical link to the target. Do not add it to
  `indexablePages`.
- Turn the short aliases (`/menu/`, `/seafood-boil/`, `/om-oss/` and `/hitta-hit/`) into the same kind of redirect page. Keep the removed `/reviews/` paths as redirects to the home page, and remove `noindex` from all redirect
  pages. Google's guidance for duplicates is redirects and canonical links, not noindex
  (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
  and it treats an instant meta refresh as a permanent redirect
  (https://developers.google.com/search/docs/crawling-indexing/301-redirects).
- Make `pathFor()` in `src/app/lib/BranchContext.tsx` return `/` for the home page, so the
  logo and "Hem" link to `/`. Sub-pages keep their `/rosengard/...` addresses.
- Breadcrumbs in the structured data become two levels: Start, then the page.
- Update the meta-tag effect in `Root.tsx` and the expectations in `validate-seo.mjs` to
  match. The sitemap goes from 21 to 15 URLs.

**Done when:** the sitemap has 18 URLs, `dist/rosengard/index.html` redirects to `/`, and
the logo links to `/`.

### A4. Fix the picture used for link previews

**Why:** a shared link should show a picture. Today the picture address returns 404, so
none appears, and the structured data points to the same missing file.

**Now:** `index.html` and `Root.tsx` fall back to
`https://media.eurofisk.se/rosengard-exterior-1400x1050.webp`, which returns 404.
`imageFor()` in `prerender-routes.mjs` takes the picture from the CMS, and the picture the
live CMS points to returns 404 too. So do `rosengard-exterior.webp` and
`rosengard-hero.webp` on the media server.

**Change:**

- Put the picture in the repository so it cannot go missing:
  `public/og/eurofisk-1200x630.jpg`, 1200x630 pixels, under 300 KB, cropped from
  `src/imports/rosengard/rgWide.jpg` or the hero. Add `eurofisk-4x3.jpg` and
  `eurofisk-1x1.jpg` for the structured data.
- Use `https://www.eurofisk.se/og/eurofisk-1200x630.jpg` for `og:image` and `twitter:image`
  on every page, with width 1200 and height 630.
- `seoBlock()` hard-codes `og:image:type` as `image/webp`. Derive it from the file
  extension.
- In `validate-seo.mjs`, fail the build when the `og:image` file is not in `dist/`.

**Done when:** `dist/og/eurofisk-1200x630.jpg` exists and every page's `og:image` points to
it.

### A5. Write the address one way

**Why:** the visible pages say "Adlerfelts väg 2". The structured data and the meta
descriptions say "Adlerfelts väg". Machines compare the two.

**Change:**

- `BRANCH_SCHEMA.rosengard.streetAddress` in `prerender-routes.mjs` becomes
  "Adlerfelts väg 2".
- Build meta descriptions and `llms-full.txt` from `BRANCHES.rosengard.address` in
  `src/app/lib/branches.ts`, not from the CMS `branch.address`, which lacks the number.
- Optional: `FindPage.tsx` hard-codes the address and `ContactFacts` uses `copy.mapLabel`.
  Both are correct today; reading them from `branch.address` keeps one source.

**Done when:** searching `dist/` for "Adlerfelts väg," without the number finds nothing.

### A6. One source for titles and descriptions, unique per page

**Why:** the title and description are the two lines shown in a search result. Each page
needs its own.

**Now:** they are defined twice, in `LANGUAGES` in `prerender-routes.mjs` and in the
effect in `Root.tsx` with `src/app/lib/translations.ts`, and the two disagree. The built
files for Seafood Boil, About and Find repeat the home description.

**Change:** move titles and descriptions into one module that both the build script and
the app read. Swedish texts:

- Home title: "EuroFisk Malmö | Kolgrillad fisk och skaldjur i Rosengård"
- Home description: "Kolgrillad och friterad fisk, räkor och Seafood Boil från fiskvagnen på
  Adlerfelts väg 2 i Rosengård, Malmö. Ät på plats, hämta eller få maten hemlevererad."
- Menu description: "Kolgrillad guldsparid, havsabborre, lax och räkor. Friterade sardiner,
  räkor, kalamari och guldsparid. Seafood Boil, tillbehör och dryck hos EuroFisk i
  Rosengård."
- Seafood Boil description: "Seafood Boil hos EuroFisk i Rosengård: räkor, musslor, kräftor
  och bläckfisk med majs i kryddig cajunsås. Välj sås och beställ för avhämtning eller
  hemleverans."
- About description: "EuroFisk är fiskvagnen på Adlerfelts väg 2 i Rosengård, Malmö. Här
  lagar vi kolgrillad fisk, friterade skaldjur och Seafood Boil. Ät på plats eller ta med."
- Find description: "Hitta till EuroFisk: Adlerfelts väg 2, 213 70 Malmö. Öppet mån–tis
  10–19 och ons–sön 10–20. Vägbeskrivning, telefon och så fungerar avhämtning."
- Reviews description: "Läs vad gäster skriver om EuroFisk i Rosengård, Malmö: kolgrillad
  fisk, friterade räkor och Seafood Boil. Ett urval av omdömen från Google."

Page titles other than the home title stay as they are. Each description above is one
line of 139 to 162 characters, inside the 70 to 180 limit in `validate-seo.mjs`. No
description names a price. Write the English and Arabic versions from the matching strings
in `rosengardCopy.ts` (`heroLead`, `seafoodContents`, `aboutLead`, `findLead`), and
translate the reviews description. Add a check in `validate-seo.mjs` that no two sitemap
pages in one language share a description.

**Done when:** the build passes with that check.

### A7. Correct the restaurant structured data

**Why:** the JSON-LD block tells Google and AI tools the name, address, hours and links of
the business. Some values are wrong or missing.

**Change in `structuredData()` in `prerender-routes.mjs`:**

- `priceRange` is "SEK", which is a currency, not a range. Set it to "150–300 kr", the
  owner's figure. Google accepts a range or currency symbols under 100 characters:
  https://developers.google.com/search/docs/appearance/structured-data/local-business
  This is the only place a price appears. The pages show no prices (see A11).
- Add `geo` with latitude 55.5858667 and longitude 13.0471069, the point the pages already
  use for directions.
- Add `sameAs` with the three social addresses the owner confirmed and the Foodora page:
  `https://www.instagram.com/euro.fisk/`, `https://www.facebook.com/Eurofisk`,
  `https://www.tiktok.com/@eurofisk`, `https://www.foodora.se/restaurant/bigm/eurofisk-bigm`.
- Add `paymentAccepted` with the value "Cash, Card, Swish".
- `mapsUrl` in `src/app/lib/branches.ts` feeds `hasMap` and the map links. It was copied
  from a search result and carries tracking parameters. Set it to the owner's share link,
  `https://maps.app.goo.gl/ER9JojtcB5f3izCW6`. That link opens the same profile,
  "EuroFisk (Rosengård)", at the same map point.
- `image`: the three files from A4.
- Do not add `review` or `aggregateRating`. Google does not show stars for reviews a
  business posts about itself:
  https://developers.google.com/search/docs/appearance/structured-data/review-snippet

**Done when:** Google's Rich Results Test (https://search.google.com/test/rich-results)
reads the home page with no errors.

### A8. Crawlable links, and one text to remove

**Why:** crawlers move between pages by following ordinary links. A button that runs
JavaScript is not a link to them.

**Change:**

- **Before launch:** remove the footer text "Godkänd prototyp v5 · Rosengård" and its
  English twin (`proto-note` in `Root.tsx` and `src/styles/rosengard.css`).
- `LanguageButtons` in `Root.tsx` renders `<button>` elements. Render `<a href>` links to
  the same page in each language, with `hreflang`, and keep the click handler for instant
  switching.
- `browserHref()` in `siteRouter.tsx` builds `/rosengard/menu`, and GitHub Pages then
  redirects it to `/rosengard/menu/`. Build internal links with the trailing slash.
- Add footer links to the three profiles the owner confirmed:
  `https://www.instagram.com/euro.fisk/`, `https://www.facebook.com/Eurofisk` and
  `https://www.tiktok.com/@eurofisk`. Open them in a new tab with
  `rel="noopener noreferrer"`, and give each link a text name, not only an icon.
- The reviews page is in the sitemap, but nothing links to it. A10 rebuilds it and adds
  the links.

**Done when:** the built home page contains ordinary links to `/en/`, `/ar/` and the three
social profiles, and the prototype text is gone.

### A9. Show the top picture fast

**Why:** the big picture at the top is what the visitor waits for.

**Now:** the hero `<img>` on the home page already has `width`, `height` and no lazy
loading. `RosengardImage` (used on the Find, About and Seafood Boil pages) sets
`loading="lazy"` but no dimensions. Dish pictures on the menu page have neither.

**Change:**

- Give the home hero `fetchpriority="high"` and add `<link rel="preload" as="image">` for
  it in the head of the home page.
- Give every `<img>` a `width` and a `height`, so the page does not jump while it loads.
- Add `loading="lazy"` to dish pictures below the first screen on the menu page.
- Load the Cairo font only on Arabic pages, and only the Poppins weights the design uses.
- Delete `src/app/pages/HomePage.tsx`, `src/app/components/ReviewMarquee.tsx` and
  `src/app/components/DeliveryBanner.tsx` once nothing imports them.

**Done when:** PageSpeed Insights on mobile shows a Largest Contentful Paint under 2.5
seconds for the home page.

### A10. Put customer voices on the home page

**Why:** the owner asked to remove the standalone reviews page and keep social proof close to the food, location and ordering calls to action.

**Change:**

- `RosengardHomePage.tsx` renders a responsive customer voices section using the real review copy in `src/app/lib/reviews.ts`.
- The section has a large, high-contrast heading, quote, author, previous/next controls and position dots. It uses the site’s ice, blue and navy type palette so it has the same editorial rhythm as the supplied reference without copying its black/red treatment.
- Review text remains verbatim. Truncated Google text ends with an ellipsis, and no star ratings or aggregate rating claims are added.
- The source link goes to the confirmed Google Maps profile. There is no internal `/reviews` link in the header, footer or home page.
- `/reviews/`, `/rosengard/reviews/` and the old `/ostra-sorgenfri/reviews/` paths redirect to the localized home page, so existing links do not become dead ends.
- The route is removed from `src/content/seo.json`, the sitemap and `llms.txt`.

**Business check:** this keeps genuine customer language visible while avoiding unsupported review counts, ratings or fabricated testimonials.

**Done when:**

- The home section is readable at phone, tablet and desktop widths in Swedish, English and Arabic.
- The controls change the quote without auto-rotating or moving the page.
- No canonical sitemap URL or navigation item points to `/reviews/`.

### A11. No prices on the site, and a correct menu file for AI tools

- **Decided by the owner: the site shows no prices.** Do not add prices to
  `src/app/lib/rosengardMenu.ts`, the dish rows, the meta descriptions, the menu part of
  the structured data or the llms files. The only price information is `priceRange` in A7.
- Search the built pages and the llms files for a number followed by "kr". Report every
  hit to the owner. Do not remove page wording on your own.
- `llms-full.txt` is built from the CMS menu, which still lists the old dishes. Build it
  from `rosengardMenu.ts`, without prices, or stop generating it. Google Search does not
  use llms.txt, so this is low priority.

### A12. Question-and-answer block

**Why:** payment, halal, parking, large orders and fresh fish are things people ask before
they come. None of these answers is on the site today.

**Change:** add a short section to the Find page, in three languages, as plain headings
and paragraphs that are in the page HTML. Section title: "Bra att veta" / "Good to know" /
"معلومات مفيدة". Put the strings in `rosengardCopy.ts`. The owner confirmed all five answers:

1. Payment
   - sv: "Hur kan jag betala?" "På plats kan du betala med kort, Swish eller kontant."
   - en: "How can I pay?" "On site you can pay by card, Swish or cash."
   - ar: "كيف يمكنني الدفع؟" "يمكنك الدفع في المكان بالبطاقة أو عبر Swish أو نقداً."
2. Halal
   - sv: "Är maten halal?" "Ja, maten hos EuroFisk är halal."
   - en: "Is the food halal?" "Yes, the food at EuroFisk is halal."
   - ar: "هل الطعام حلال؟" "نعم، الطعام في EuroFisk حلال."
3. Parking
   - sv: "Finns det parkering?" "Ja, det finns gratis parkering på plats."
   - en: "Is there parking?" "Yes, there is free parking on site."
   - ar: "هل يوجد موقف للسيارات؟" "نعم، يوجد موقف مجاني للسيارات في المكان."
4. Large orders and catering
   - sv: "Tar ni emot större beställningar och catering?" "Ja. Ring oss på {phone} eller
     beställ i beställningsmenyn."
   - en: "Do you take large orders and catering?" "Yes. Call us on {phone} or order in the
     ordering menu."
   - ar: "هل تقبلون الطلبات الكبيرة وطلبات المناسبات؟" "نعم. اتصل بنا على {phone} أو اطلب
     من قائمة الطلب."

   `{phone}` is `branch.phoneDisplay`, linked with `branch.phoneHref`. The ordering menu
   links to `localizedOrderUrl(lang)` from `src/app/lib/ordering.ts`. Use the name for the
   ordering menu that `rosengardCopy.ts` already uses in each language.
5. Fresh fish
   - sv: "Säljer ni färsk fisk?" "Ja, vi säljer även färsk, rå fisk på plats."
   - en: "Do you sell fresh fish?" "Yes, we also sell fresh raw fish on site."
   - ar: "هل تبيعون السمك الطازج؟" "نعم، نبيع أيضاً السمك الطازج غير المطبوخ في المكان."

No FAQ markup is needed; Google stopped showing FAQ rich results in May 2026.

**Done when:** `dist/rosengard/hitta-hit/index.html` contains "Swish", "halal",
"parkering" and "färsk fisk" (once A1 is done), and the English and Arabic pages contain
their versions.

### A13. Small items

- `404.html` sets a canonical link to the home page. Remove it.
- Several pictures use a long sales sentence as alt text (`alt={copy.seafoodContents}`,
  `alt={copy.findLead}`). Add short alt texts that say what the picture shows, such as
  "EuroFisk-vagnen på Adlerfelts väg 2".
- Leave `robots.txt` as it is.

## Part B: owner tasks (not for the agent)

Listed so the agent knows these are handled elsewhere. Details are in the full plan.

- B1 Google Business Profile: website and menu link point to eurofisk.se, address with the street number, payment and parking options, halal mark on menu items.
- B2 Decide the future of the Danska vägen profile.
- B3 CMS: address with the street number, and re-upload the missing exterior photo.
- B4 Foodora and Wolt: same name and address.
- B5 Website link on Instagram, Facebook and TikTok.
- B6 Bing Webmaster Tools and Bing Places.
- B7 Cloudflare: Crawler Hints, 301 redirect rules, AI crawler policy, Always Use HTTPS.
- B8 Search Console after launch: resubmit the sitemap and request indexing.
- B9 Send the inputs listed under "Still waiting on the owner".
- B10 Cookie-consent check for Google Analytics.

## Final check after deploy

1. View source of `https://www.eurofisk.se/rosengard/menu/` contains "Kolgrillad guldsparid".
2. A link pasted into WhatsApp shows a preview picture.
3. `https://www.eurofisk.se/rosengard/` lands on `https://www.eurofisk.se/`.
4. The Rich Results Test reads the home page with no errors.
5. PageSpeed Insights, mobile, home page: Largest Contentful Paint under 2.5 seconds.
6. `https://www.eurofisk.se/rosengard/reviews/` redirects to the home page, and the home source
   contains the customer voice section.
7. View source of `https://www.eurofisk.se/rosengard/hitta-hit/` contains "Swish" and "halal".
