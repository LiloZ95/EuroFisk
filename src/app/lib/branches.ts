import { ltr } from "./bidi";
import { stripLangFromPath, type Lang } from "./LangContext";

export type BranchId = "rosengard";
export type BranchMenuType = "portion" | "kg";

export interface Branch {
  id: BranchId;
  slug: string;
  area: string;
  name: string;
  address: string;
  mapsUrl: string;
  phoneDisplay: string;
  /** The number as it is written in Sweden. Shown on the Swedish pages. */
  phoneDisplaySv: string;
  phoneHref: string;
  whatsappNumber: string;
  menuType: BranchMenuType;
  /** Widest daily window, used to bound the pickup/arrival time input. */
  serviceHours: { opens: string; closes: string };
  hours: {
    summary: Record<Lang, string>;
    rows: Array<{
      days: Record<Lang, string>;
      time: string;
    }>;
  };
}

// Public restaurant configuration. Archived CMS branches are not published.
export const BRANCHES: Record<BranchId, Branch> = {
  rosengard: {
    id: "rosengard",
    slug: "rosengard",
    area: "Rosengård",
    name: "EuroFisk (Rosengård)",
    address: "Adlerfelts väg 2, 213 70 Malmö",
    mapsUrl: "https://maps.app.goo.gl/ER9JojtcB5f3izCW6",
    phoneDisplay: ltr("+46 79 016 48 13"),
    phoneDisplaySv: ltr("079-016 48 13"),
    phoneHref: "tel:+46790164813",
    whatsappNumber: "46790164813",
    menuType: "portion",
    serviceHours: { opens: "10:00", closes: "20:00" },
    hours: {
      summary: {
        sv: `Mån–tis ${ltr("10–19")} · Ons–sön ${ltr("10–20")}`,
        en: `Mon–Tue ${ltr("10am–7pm")} · Wed–Sun ${ltr("10am–8pm")}`,
        ar: `الإثنين–الثلاثاء ${ltr("10–19")} · الأربعاء–الأحد ${ltr("10–20")}`,
      },
      rows: [
        {
          days: { sv: "Måndag–tisdag", en: "Monday–Tuesday", ar: "الإثنين–الثلاثاء" },
          time: ltr("10:00–19:00"),
        },
        {
          days: { sv: "Onsdag–söndag", en: "Wednesday–Sunday", ar: "الأربعاء–الأحد" },
          time: ltr("10:00–20:00"),
        },
      ],
    },
  },

};

/** The phone number as shown to the visitor: Swedish pages use the national form. */
export function phoneDisplayFor(branch: Branch, lang: Lang) {
  return lang === "sv" ? branch.phoneDisplaySv : branch.phoneDisplay;
}

/** Opening hours as shown to the visitor: Swedish pages write 10–19 instead of 10:00–19:00. */
export function hoursTimeFor(time: string, lang: Lang) {
  return lang === "sv" ? time.replace(/:00/g, "") : time;
}

export const BRANCH_IDS = Object.keys(BRANCHES) as BranchId[];

export function getBranchIdFromPath(pathname: string): BranchId | null {
  const firstSegment = stripLangFromPath(pathname).split("/").filter(Boolean)[0];
  return BRANCH_IDS.find((id) => BRANCHES[id].slug === firstSegment) ?? null;
}

export function stripBranchFromPath(pathname: string) {
  const unprefixedPath = stripLangFromPath(pathname);
  // Recognize the retired path only so old links can redirect to Rosengård.
  const prefix = unprefixedPath.match(/^\/(?:rosengard|ostra-sorgenfri)(?=\/|$)/)?.[0];
  return prefix ? unprefixedPath.slice(prefix.length) || "/" : unprefixedPath || "/";
}

export function branchPath(branchId: BranchId, pagePath = "/") {
  const normalizedPage = pagePath === "/" ? "" : pagePath.startsWith("/") ? pagePath : `/${pagePath}`;
  return `/${BRANCHES[branchId].slug}${normalizedPage}`;
}
