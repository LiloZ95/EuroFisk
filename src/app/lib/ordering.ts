/** The ordering site handles fulfillment, payment and checkout. */
export const ORDER_STORE_URL = "https://order.site/eurofisk/sv/swe/malmo/restaurant/eurofisk-rosengrd/";
/** The ordering page itself. It opens on the category the ordering site shows first. */
export const ORDER_URL = "https://order.site/eurofisk/sv/swe/malmo/restaurant/eurofisk-rosengrd";
export const SEAFOOD_BOIL_URL = `${ORDER_STORE_URL}seafood-boil-itemid-a3b12c6876257e59a5a9519f`;

export const ORDER_ITEM_URLS = {
  grilledGiltHeadBream: `${ORDER_STORE_URL}kolgrillad-guldsparid-itemid-73ffdd8198f330bf3c33415e`,
  grilledPrawns: `${ORDER_STORE_URL}kolgrillade-rakor-itemid-f67c2512d0cfe7a38651ed1c`,
  grilledSeaBass: `${ORDER_STORE_URL}kolgrillad-havsaborre-itemid-0cddcfc55a5e16f653ce4cdb`,
  grilledSalmon: `${ORDER_STORE_URL}kolgrillad-lax-itemid-2b005cf54c014652ac0810ca`,
  friedSardines: `${ORDER_STORE_URL}friterade-sardiner-itemid-81bd1a0df256f57df1521081`,
  friedPrawns: `${ORDER_STORE_URL}friterade-rakor-itemid-efda14be88fb97338311fea7`,
  friedRedMullet: `${ORDER_STORE_URL}friterad-rodmullet-itemid-f75b5ed6df7e3a5b357fd294`,
  friedCalamari: `${ORDER_STORE_URL}friterade-kalamari-itemid-73c04cefd631906eff339cb7`,
  friedGiltHeadBream: `${ORDER_STORE_URL}friterad-guldsparid-itemid-c08c944f9646a614697e4112`,
  friedSeaBass: `${ORDER_STORE_URL}friterad-havsabborre-itemid-7218498fda6ac0a7b57b3bf0`,
  sides: `${ORDER_STORE_URL}items/tillbehor-4`,
  drinks: `${ORDER_STORE_URL}items/dryck-5`,
} as const;

export function localizedOrderUrl(lang: "sv" | "en" | "ar", deliveryMethod?: "takeaway" | "homedelivery") {
  const localePath = lang === "sv" ? "sv" : lang;
  const base = `https://order.site/eurofisk/${localePath}/swe/malmo/restaurant/eurofisk-rosengrd`;
  return deliveryMethod ? `${base}?deliveryMethod=${deliveryMethod}` : base;
}
