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
  frSardiner, frRakor, frKalamari, frGuldsparid, frRodmullet, pommes, hummus, babaGanoush,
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
};
const ALT_SV_BY_SRC = new Map<string, string>(Object.entries(ROSENGARD_ALT_SV).map(([key, alt]) => [ROSENGARD_ASSETS[key as RosengardAsset], alt]));

/** The alt text for a picture: the Swedish pages use the texts above, English and Arabic keep the text they have. */
export function imageAlt(lang: "sv" | "en" | "ar", src: string | undefined, fallback: string) {
  return lang === "sv" && src ? ALT_SV_BY_SRC.get(src) ?? fallback : fallback;
}
