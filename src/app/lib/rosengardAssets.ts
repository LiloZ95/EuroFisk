import hero from "@/imports/rosengard/hero.webp";
import sbHero from "@/imports/rosengard/sbHero.webp";
import sbWide from "@/imports/rosengard/sbWide.jpg";
import grill from "@/imports/rosengard/grill.jpg";
import kalWide from "@/imports/rosengard/kalWide.jpg";
import rgWide from "@/imports/rosengard/rgWide.jpg";
import inne from "@/imports/rosengard/inne.jpg";
import pita from "@/imports/rosengard/pita.jpg";
import logo from "@/imports/rosengard/logo.png";
import logoW from "@/imports/rosengard/logoW.png";
import kgGuldsparid from "@/imports/rosengard/kgGuldsparid.webp";
import kgRakor from "@/imports/rosengard/kgRakor.webp";
import kgHavsabborre from "@/imports/rosengard/kgHavsabborre.webp";
import kgLax from "@/imports/rosengard/kgLax.webp";
import frSardiner from "@/imports/rosengard/frSardiner.webp";
import frRakor from "@/imports/rosengard/frRakor.webp";
import frKalamari from "@/imports/rosengard/frKalamari.webp";
import frGuldsparid from "@/imports/rosengard/frGuldsparid.webp";
import pommes from "@/imports/rosengard/pommes.webp";
import hummus from "@/imports/rosengard/hummus.webp";
import babaGanoush from "@/imports/rosengard/babaGanoush.webp";
import cola from "@/imports/rosengard/cola.webp";
import colaZero from "@/imports/rosengard/colaZero.webp";
import fanta from "@/imports/rosengard/fanta.webp";
import sprite from "@/imports/rosengard/sprite.webp";

export const ROSENGARD_ASSETS = {
  hero, sbHero, sbWide, grill, kalWide, rgWide, inne, pita, logo, logoW,
  kgGuldsparid, kgRakor, kgHavsabborre, kgLax,
  frSardiner, frRakor, frKalamari, frGuldsparid, pommes, hummus, babaGanoush,
  cola, colaZero, fanta, sprite,
} as const;

export type RosengardAsset = keyof typeof ROSENGARD_ASSETS;
