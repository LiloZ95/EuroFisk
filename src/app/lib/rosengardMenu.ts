import { ROSENGARD_ASSETS } from "./rosengardAssets";
import type { Lang } from "./LangContext";
import { ORDER_ITEM_URLS } from "./ordering";

export interface RosengardDish {
  key: string;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  image?: string;
  menuName: string;
  orderUrl?: string;
  contain?: boolean;
  /** Shown only in the languages whose dish copy has been reviewed. */
  onlyIn?: readonly Lang[];
}

const d = (key: string, menuName: string, image: string | undefined, orderUrl: string | undefined, names: Record<Lang, string>, descriptions: Record<Lang, string>, contain = false, onlyIn?: readonly Lang[]): RosengardDish => ({ key, menuName, image, orderUrl, name: names, description: descriptions, contain, onlyIn });

export const ROSENGARD_CATEGORIES = [
  {
    id: "grill", image: ROSENGARD_ASSETS.grill, leadKey: "grillLead", labelKey: "grilled",
    items: [
      d("grilled-gilt-head-bream", "Kolgrillad Guldsparid", ROSENGARD_ASSETS.kgGuldsparid, ORDER_ITEM_URLS.grilledGiltHeadBream, { sv: "Kolgrillad guldsparid", en: "Charcoal-grilled gilt-head bream", ar: "أجاج مشوي على الفحم" }, { sv: "Mild, vit fisk med smak av glöden.", en: "Mild white fish with a taste of the embers.", ar: "سمك أبيض معتدل الطعم بنكهة الجمر." }),
      d("grilled-prawns", "Kolgrillade Räkor", ROSENGARD_ASSETS.kgRakor, ORDER_ITEM_URLS.grilledPrawns, { sv: "Kolgrillade räkor", en: "Charcoal-grilled shrimp", ar: "روبيان مشوي على الفحم" }, { sv: "Saftiga räkor med fin grillyta.", en: "Juicy shrimp with a nicely grilled finish.", ar: "روبيان طريّ بلمسة شواء." }),
      d("grilled-sea-bass", "Kolgrillad Havsaborre", ROSENGARD_ASSETS.kgHavsabborre, ORDER_ITEM_URLS.grilledSeaBass, { sv: "Kolgrillad havsabborre", en: "Charcoal-grilled sea bass", ar: "قاروص مشوي على الفحم" }, { sv: "Fast, vit fisk från kolgrillen.", en: "Firm white fish from the charcoal grill.", ar: "لحم أبيض متماسك من شواية الفحم." }),
      d("grilled-salmon", "Kolgrillad Lax", ROSENGARD_ASSETS.kgLax, ORDER_ITEM_URLS.grilledSalmon, { sv: "Kolgrillad laxfilé", en: "Charcoal-grilled salmon fillet", ar: "سلمون مشوي على الفحم" }, { sv: "Saftig lax med fyllig smak.", en: "Juicy salmon with a rich flavour.", ar: "سلمون غني وطريّ." }),
    ],
  },
  {
    id: "fried", image: ROSENGARD_ASSETS.kalWide, leadKey: "friedLead", labelKey: "fried",
    items: [
      d("fried-sardines", "Friterade Sardiner", ROSENGARD_ASSETS.frSardiner, ORDER_ITEM_URLS.friedSardines, { sv: "Friterade sardiner", en: "Fried sardines", ar: "سردين مقلي" }, { sv: "Små sardiner med fyllig smak.", en: "Small sardines with a full flavour.", ar: "سردين صغير بنكهة غنية." }),
      d("fried-prawns", "Friterade Räkor", ROSENGARD_ASSETS.frRakor, ORDER_ITEM_URLS.friedPrawns, { sv: "Friterade räkor", en: "Fried shrimp", ar: "روبيان مقلي" }, { sv: "Räkor med gyllene, frasig yta.", en: "Shrimp with a golden, crisp finish.", ar: "روبيان بقشرة ذهبية مقرمشة." }),
      d("fried-red-mullet", "Friterad rödmullet", ROSENGARD_ASSETS.frRodmullet, ORDER_ITEM_URLS.friedRedMullet, { sv: "Friterad rödmullet", en: "Fried red mullet", ar: "Friterad rödmullet" }, { sv: "Frasig rödmullet med saftigt fiskkött. Serveras med friterat pitabröd, fattoushsallad, citron och valfri sås.", en: "Crispy red mullet with juicy flesh. Served with fried pita bread, fattoush salad, lemon and a sauce of your choice.", ar: "Frasig rödmullet med saftigt fiskkött. Serveras med friterat pitabröd, fattoushsallad, citron och valfri sås." }, false, ["sv", "en"]),
      d("fried-calamari", "Friterade kalamari", ROSENGARD_ASSETS.frKalamari, ORDER_ITEM_URLS.friedCalamari, { sv: "Friterade bläckfiskringar", en: "Fried squid rings", ar: "كاليماري مقلي" }, { sv: "Frasiga bläckfiskringar med citron att pressa över.", en: "Crispy squid rings with lemon to squeeze over.", ar: "حلقات حبّار مقرمشة مع ليمون." }),
      d("fried-bream", "Friterad Guldsparid", ROSENGARD_ASSETS.frGuldsparid, ORDER_ITEM_URLS.friedGiltHeadBream, { sv: "Friterad guldsparid", en: "Fried gilt-head bream", ar: "أجاج مقلي" }, { sv: "Saftig, smakrik guldsparid från fritösen.", en: "Juicy, flavourful bream from the fryer.", ar: "أجاج طري وغني بالنكهة من المقلاة." }),
      d("fried-sea-bass", "Friterad havsabborre", ROSENGARD_ASSETS.frHavsabborre, ORDER_ITEM_URLS.friedSeaBass, { sv: "Friterad havsabborre", en: "Fried sea bass", ar: "قاروص مقلي" }, { sv: "Friterad havsabborre med frasig yta. Serveras med friterat pitabröd, fattoushsallad, citron och valfri sås.", en: "Fried sea bass with a crispy finish. Served with fried pita bread, fattoush salad, lemon and a sauce of your choice.", ar: "قاروص مقلي بقشرة مقرمشة. يُقدّم مع خبز بيتا مقلي وسلطة فتوش وليمون وصلصة من اختيارك." }),
    ],
  },
  {
    id: "sides", image: undefined, leadKey: "sidesLead", labelKey: "sides",
    items: [
      d("fries", "Pommes", ROSENGARD_ASSETS.pommes, undefined, { sv: "Pommes frites", en: "Fries", ar: "بطاطا مقلية" }, { sv: "Krispiga och gyllene.", en: "Crispy and golden.", ar: "أصابع بطاطا مقرمشة." }),
      d("hummus", "Hummus", ROSENGARD_ASSETS.hummus, undefined, { sv: "Hummus", en: "Hummus", ar: "حمّص" }, { sv: "Krämig kikärtsröra.", en: "Creamy chickpea dip.", ar: "غموس حمّص كريمي." }),
      d("baba-ganoush", "Baba Ganoush", ROSENGARD_ASSETS.babaGanoush, undefined, { sv: "Baba ganoush", en: "Baba ganoush", ar: "بابا غنوج" }, { sv: "Len röra på aubergine.", en: "Smooth aubergine dip.", ar: "غموس من الباذنجان." }),
    ],
  },
  {
    id: "drinks", image: undefined, leadKey: "drinksLead", labelKey: "drinks",
    items: [
      d("cola", "Coca-Cola Original Taste 33cl", ROSENGARD_ASSETS.cola, undefined, { sv: "Coca-Cola Original Taste", en: "Coca-Cola Original Taste", ar: "كوكا كولا الأصلية" }, { sv: "Klassisk cola.", en: "Classic cola.", ar: "كولا كلاسيكية، 33 سل." }, true),
      d("cola-zero", "Coca-Cola Zero Sugar 33cl", ROSENGARD_ASSETS.colaZero, undefined, { sv: "Coca-Cola Zero Sugar", en: "Coca-Cola Zero Sugar", ar: "كوكا كولا زيرو" }, { sv: "Cola utan socker.", en: "Sugar-free cola.", ar: "كولا بدون سكر، 33 سل." }, true),
      d("fanta", "Fanta Orange 33cl", ROSENGARD_ASSETS.fanta, undefined, { sv: "Fanta Orange", en: "Fanta Orange", ar: "فانتا برتقال" }, { sv: "Apelsinläsk.", en: "Orange soda.", ar: "مشروب غازي بالبرتقال، 33 سل." }, true),
      d("sprite", "Sprite 33 cl", ROSENGARD_ASSETS.sprite, undefined, { sv: "Sprite", en: "Sprite", ar: "سبرايت" }, { sv: "Läsk med citron och lime.", en: "Lemon-lime soda.", ar: "مشروب غازي بالليمون والليم، 33 سل." }, true),
    ],
  },
] as const;

/** The dishes of a category that are shown in this language. */
export function dishesFor(items: readonly RosengardDish[], lang: Lang) {
  return items.filter((dish) => !dish.onlyIn || dish.onlyIn.includes(lang));
}

export function dishText(dish: RosengardDish, lang: Lang) {
  return { name: dish.name[lang] ?? dish.name.sv, description: dish.description[lang] ?? dish.description.sv };
}

/** Current Swedish ordering labels from the December 2026 review, shown as a guide in English. */
export function orderingName(dish: RosengardDish, lang: Lang) {
  if (lang !== "en") return dish.menuName;
  const drinkNames: Record<string, string> = {
    cola: "Coca-Cola Original 33 cl", "cola-zero": "Coca-Cola Zero Sugar 33 cl",
    fanta: "Fanta Orange 33 cl", sprite: "Sprite 33 cl",
  };
  return drinkNames[dish.key] ?? dish.name.sv;
}
