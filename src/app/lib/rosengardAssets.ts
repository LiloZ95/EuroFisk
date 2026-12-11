import hero from "@/imports/rosengard/kolgrillad-laxfile-och-rakor-eurofisk-malmo.webp";
import sbHero from "@/imports/rosengard/seafood-boil-eurofisk-rosengard-malmo.webp";
import sbWide from "@/imports/rosengard/seafood-boil-skaldjur-majs-cajunsas.webp";
import grill from "@/imports/rosengard/hel-fisk-pa-kolgrillen.webp";
import kalWide from "@/imports/rosengard/friterade-blackfiskringar-narbild.webp";
import rgWide from "@/imports/rosengard/eurofisk-fiskvagn-rosengard-malmo.webp";
import inne from "@/imports/rosengard/sittplatser-inne-eurofisk-rosengard.webp";
import pita from "@/imports/rosengard/friterat-pitabrod-ur-fritosen.webp";
import logo from "@/imports/rosengard/eurofisk-logotyp.png";
import logoW from "@/imports/rosengard/eurofisk-logotyp-vit.png";
import kgGuldsparid from "@/imports/rosengard/kolgrillad-guldsparid-med-sallad.webp";
import kgRakor from "@/imports/rosengard/kolgrillade-rakor-med-sallad.webp";
import kgHavsabborre from "@/imports/rosengard/kolgrillad-havsabborre-med-sallad.webp";
import kgLax from "@/imports/rosengard/kolgrillad-laxfile-med-sallad.webp";
import frSardiner from "@/imports/rosengard/friterade-sardiner-med-sallad.webp";
import frRakor from "@/imports/rosengard/friterade-rakor.webp";
import frKalamari from "@/imports/rosengard/friterade-blackfiskringar.webp";
import frGuldsparid from "@/imports/rosengard/friterad-guldsparid-med-sallad.webp";
import frRodmullet from "@/imports/rosengard/friterad-rodmullet.webp";
import frHavsabborre from "@/imports/rosengard/friterad-havsabborre.webp";
import pommes from "@/imports/rosengard/pommes-frites.webp";
import hummus from "@/imports/rosengard/hummus-med-kikartor.webp";
import babaGanoush from "@/imports/rosengard/baba-ganoush-med-granatapple.webp";
import cola from "@/imports/rosengard/coca-cola-original-burk.webp";
import colaZero from "@/imports/rosengard/coca-cola-zero-burk.webp";
import fanta from "@/imports/rosengard/fanta-orange-burk.webp";
import sprite from "@/imports/rosengard/sprite-burk.webp";

export const ROSENGARD_ASSETS = {
  hero, sbHero, sbWide, grill, kalWide, rgWide, inne, pita, logo, logoW,
  kgGuldsparid, kgRakor, kgHavsabborre, kgLax,
  frSardiner, frRakor, frKalamari, frGuldsparid, frRodmullet, frHavsabborre, pommes, hummus, babaGanoush,
  cola, colaZero, fanta, sprite,
} as const;

export type RosengardAsset = keyof typeof ROSENGARD_ASSETS;

/** Alt texts for the Swedish pages, one per picture, so a picture has the same alt text wherever it is shown. */
const ROSENGARD_ALT_SV: Partial<Record<RosengardAsset, string>> = {
  hero: "Laxfilé och räkor grillas över glödande kol hos EuroFisk i Rosengård, Malmö",
  sbWide: "Seafood Boil med skaldjur och majs i kryddig cajunsås",
  kgGuldsparid: "Hel kolgrillad guldsparid med sallad, citron och friterat pitabröd",
  kgRakor: "Kolgrillade räkor med sallad och citron",
  kgHavsabborre: "Kolgrillad havsabborre på en bädd av grön sallad",
  kgLax: "Kolgrillad laxfilé med färsk sallad och citron",
  frSardiner: "Friterade sardiner med sallad och citron",
  frRakor: "En portion frasiga friterade räkor att ta med",
  frKalamari: "Friterade bläckfiskringar med citron och friterat pitabröd",
  frGuldsparid: "Hel friterad guldsparid med sallad och citron",
  pommes: "En portion pommes frites",
  hummus: "Hummus med olivolja, kikärtor och persilja",
  babaGanoush: "Baba ganoush med granatäppelkärnor och olivolja",
  cola: "En burk Coca-Cola Original Taste",
  colaZero: "En burk Coca-Cola Zero Sugar",
  fanta: "En burk Fanta Orange",
  sprite: "En burk Sprite",
  grill: "Hela fiskar grillas över glödande kol",
  kalWide: "Närbild på friterade bläckfiskringar med citron",
  rgWide: "EuroFisks fiskvagn på Adlerfelts väg 2 i Rosengård, Malmö",
  sbHero: "Räkor plockas ur en Seafood Boil i cajunsås hos EuroFisk i Rosengård, Malmö",
  pita: "Nyfriterat pitabröd lyfts upp ur fritösen",
  inne: "Bord och stolar vid fönstret inne hos EuroFisk i Rosengård",
  frRodmullet: "Friterad rödmullet med citron och friterat pitabröd",
  frHavsabborre: "Hel friterad havsabborre med sallad, citron och friterat pitabröd",
};
const ROSENGARD_ALT_EN: Partial<Record<RosengardAsset, string>> = {
  hero: "Salmon fillet and shrimp grilling over glowing charcoal at EuroFisk in Rosengård, Malmö",
  sbWide: "Seafood Boil with shellfish and corn in a spicy Cajun sauce",
  kgGuldsparid: "Whole charcoal-grilled gilt-head bream with salad, lemon and fried pita bread",
  kgRakor: "Charcoal-grilled shrimp with salad and lemon",
  kgHavsabborre: "Charcoal-grilled sea bass on a bed of green salad",
  kgLax: "Charcoal-grilled salmon fillet with fresh salad and lemon",
  frSardiner: "Fried sardines with salad and lemon",
  frRakor: "A portion of crispy fried shrimp to take away",
  frKalamari: "Fried squid rings with lemon and fried pita bread",
  frGuldsparid: "Whole fried gilt-head bream with salad and lemon",
  pommes: "A portion of fries",
  hummus: "Hummus with olive oil, chickpeas and parsley",
  babaGanoush: "Baba ganoush with pomegranate seeds and olive oil",
  cola: "A can of Coca-Cola Original Taste",
  colaZero: "A can of Coca-Cola Zero Sugar",
  fanta: "A can of Fanta Orange",
  sprite: "A can of Sprite",
  grill: "Whole fish grilling over glowing charcoal",
  kalWide: "Close-up of fried squid rings with lemon",
  rgWide: "EuroFisk restaurant at Adlerfelts väg 2 in Rosengård, Malmö",
  sbHero: "Shrimp being lifted out of a Seafood Boil in Cajun sauce at EuroFisk in Rosengård, Malmö",
  pita: "Freshly fried pita bread being lifted out of the fryer",
  inne: "Tables and chairs by the window inside EuroFisk in Rosengård",
  frRodmullet: "Fried red mullet with lemon and fried pita bread",
  frHavsabborre: "Whole fried sea bass with salad, lemon and fried pita bread",
};

const ROSENGARD_ALT_AR: Partial<Record<RosengardAsset, string>> = {
  hero: "فيليه سلمون وروبيان يُشويان على جمر الفحم في EuroFisk في Rosengård، مالمو",
  sbWide: "Seafood Boil مع مأكولات بحرية وذرة في صلصة كاجون حارّة",
  kgGuldsparid: "سمكة أجاج كاملة مشوية على الفحم مع سلطة وليمون وخبز بيتا مقلي",
  kgRakor: "روبيان مشوي على الفحم مع سلطة وليمون",
  kgHavsabborre: "قاروص مشوي على الفحم فوق طبقة من السلطة الخضراء",
  kgLax: "فيليه سلمون مشوي على الفحم مع سلطة طازجة وليمون",
  frSardiner: "سردين مقلي مع سلطة وليمون",
  frRakor: "حصّة من الروبيان المقلي المقرمش لتأخذها معك",
  frKalamari: "حلقات حبّار مقلية مع ليمون وخبز بيتا مقلي",
  frGuldsparid: "سمكة أجاج كاملة مقلية مع سلطة وليمون",
  pommes: "حصّة من البطاطا المقلية",
  hummus: "حمّص مع زيت الزيتون وحبّات الحمّص والبقدونس",
  babaGanoush: "بابا غنوج مع حبّات الرمّان وزيت الزيتون",
  cola: "علبة كوكا كولا الأصلية",
  colaZero: "علبة كوكا كولا زيرو",
  fanta: "علبة فانتا برتقال",
  sprite: "علبة سبرايت",
  grill: "أسماك كاملة تُشوى على جمر الفحم",
  kalWide: "لقطة قريبة لحلقات حبّار مقلية مع ليمون",
  rgWide: "مطعم EuroFisk في Adlerfelts väg 2 في Rosengård، مالمو",
  sbHero: "روبيان يُرفع من طبق Seafood Boil بصلصة الكاجون في EuroFisk في Rosengård، مالمو",
  pita: "خبز بيتا مقلي للتوّ يُرفع من المقلاة",
  inne: "طاولات وكراسٍ بجانب النافذة داخل EuroFisk في Rosengård",
  frRodmullet: "سلطان إبراهيم مقلي مع ليمون وخبز بيتا مقلي",
  frHavsabborre: "سمكة قاروص كاملة مقلية مع سلطة وليمون وخبز بيتا مقلي",
};

const altBySrc = (alts: Partial<Record<RosengardAsset, string>>) => new Map<string, string>(Object.entries(alts).map(([key, alt]) => [ROSENGARD_ASSETS[key as RosengardAsset], alt]));
const ALT_BY_SRC = { sv: altBySrc(ROSENGARD_ALT_SV), en: altBySrc(ROSENGARD_ALT_EN), ar: altBySrc(ROSENGARD_ALT_AR) };

/** Use the reviewed picture descriptions. */
export function imageAlt(lang: "sv" | "en" | "ar", src: string | undefined, fallback: string) {
  if (!src) return fallback;
  return ALT_BY_SRC[lang].get(src) ?? fallback;
}
