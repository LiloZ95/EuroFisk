import { useRef } from "react";
import { ROSENGARD_ASSETS, imageAlt } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { ROSENGARD_CATEGORIES, dishText, orderingName, dishesFor, type RosengardDish } from "@/app/lib/rosengardMenu";
import { useLang } from "@/app/lib/LangContext";
import { useBranch } from "@/app/lib/BranchContext";
import { ORDER_ITEM_URLS, SEAFOOD_BOIL_URL } from "@/app/lib/ordering";
import { RosengardImage, RosengardOrderLink, PageHead, PhoneText } from "@/app/components/rosengard/RosengardShared";
import { SiteLink } from "@/app/lib/siteRouter";

const PHOTO_KEYS: Record<string, string> = {
  "grilled-gilt-head-bream": "kgGuldsparid", "grilled-prawns": "kgRakor", "grilled-sea-bass": "kgHavsabborre", "grilled-salmon": "kgLax",
  "fried-sardines": "frSardiner", "fried-prawns": "frRakor", "fried-red-mullet": "frRodmullet", "fried-calamari": "frKalamari", "fried-bream": "frGuldsparid", "fried-sea-bass": "frHavsabborre", fries: "pommes", hummus: "hummus",
};

function DishRow({ dish }: { dish: RosengardDish }) {
  const { lang } = useLang();
  const copy = useRosengardCopy();
  const text = dishText(dish, lang);
  return <li className="row">
    {dish.image ? <span className={`row-img dish-photo${dish.contain ? " contain" : ""}`} data-photo={PHOTO_KEYS[dish.key]}><img src={dish.image} alt={imageAlt(lang, dish.image, text.name)} width="640" height="480" loading="lazy" decoding="async" /></span> : <span className="row-img illu" role="img" aria-label={text.name}>◇<span className="illu-tag" aria-hidden="true">{copy.sides}</span></span>}
    <div className="row-main"><h3 className="row-name">{text.name}</h3>{lang !== "sv" && <p className="row-alt">{copy.inOrderingMenu} <bdi lang="sv">{orderingName(dish, lang)}</bdi></p>}<p className="row-desc">{text.description}</p>{dish.orderUrl && <div className="row-act"><RosengardOrderLink itemUrl={dish.orderUrl} className="btn-sm btn-outline">{copy.orderShort}</RosengardOrderLink></div>}</div>
  </li>;
}

export default function MenuPage() {
  const copy = useRosengardCopy();
  const { pathFor } = useBranch();
  const { lang } = useLang();
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const categoryLabel = (key: string) => copy[key as keyof typeof copy] as string;
  const chipItems = [{ id: "m-sb", label: copy.seafood }, ...ROSENGARD_CATEGORIES.map((category) => ({ id: `m-${category.id}`, label: categoryLabel(category.labelKey) }))];

  return <>
    <PageHead eyebrow={copy.menu} title={copy.menuTitle}><p className="lead">{copy.menuLead}</p><div className="actions"><RosengardOrderLink>{copy.menuFull}</RosengardOrderLink></div><p className="note">{copy.menuNote}</p></PageHead>
    <div className="chipbar"><div className="wrap"><div className="chips-scroll" role="group" aria-label={copy.categories}>{chipItems.map((item) => <button type="button" key={item.id} onClick={() => sectionRefs.current[item.id]?.scrollIntoView({ behavior: "smooth", block: "start" })}>{item.label}</button>)}</div></div></div>
    <section className="menu-sec" id="m-sb" ref={(element) => { sectionRefs.current["m-sb"] = element; }} aria-labelledby="h-sb"><div className="wrap"><div className="sbcard on-dark"><SiteLink to={pathFor("/seafood-boil")} aria-hidden="true" tabIndex={-1}><img src={ROSENGARD_ASSETS.sbWide} alt={imageAlt(lang, ROSENGARD_ASSETS.sbWide, "")} width="855" height="570" loading="lazy" /></SiteLink><div className="b"><p className="eyebrow">{copy.seafoodEyebrow}</p><h2 id="h-sb">{copy.seafood}</h2><p className="desc">{copy.seafoodContents}</p><p className="label">{copy.sauceLabel}</p><p className="desc" style={{ marginTop: 4 }}>{copy.sauces.join(" · ")}</p><div className="actions"><RosengardOrderLink itemUrl={SEAFOOD_BOIL_URL}>{copy.seafoodOrder}</RosengardOrderLink><SiteLink className="btn btn-ghost" to={pathFor("/seafood-boil")}>{copy.seafoodMore}<span aria-hidden="true">→</span></SiteLink></div></div></div></div></section>
    {ROSENGARD_CATEGORIES.map((category) => <section className="menu-sec" id={`m-${category.id}`} ref={(element) => { sectionRefs.current[`m-${category.id}`] = element; }} key={category.id} aria-labelledby={`h-${category.id}`}><div className="wrap">{category.image ? <><div className="msh"><figure className="media"><img src={category.image} alt={imageAlt(lang, category.image, categoryLabel(category.labelKey))} width="900" height="506" loading="lazy" /></figure><div><h2 id={`h-${category.id}`}>{categoryLabel(category.labelKey)}</h2><p>{categoryLabel(category.leadKey)}</p></div></div><p className="served">{copy.servedWith}</p></> : <><h2 id={`h-${category.id}`} className="msh-plain">{categoryLabel(category.labelKey)}</h2><p className="served" style={{ marginTop: 6 }}>{categoryLabel(category.leadKey)}</p></>}<ul className="rows two">{dishesFor(category.items, lang).map((dish) => <DishRow key={dish.key} dish={dish} />)}</ul>{category.id === "sides" && <p className="cat-note"><span>{copy.addSides}</span><a className="more" href={ORDER_ITEM_URLS.sides} target="_blank" rel="noopener noreferrer">{copy.orderShort} <span aria-hidden="true">↗</span></a></p>}{category.id === "drinks" && <p className="cat-note"><span>{copy.addDrinks}</span><a className="more" href={ORDER_ITEM_URLS.drinks} target="_blank" rel="noopener noreferrer">{copy.orderShort} <span aria-hidden="true">↗</span></a></p>}</div></section>)}
    <div className="wrap menu-more"><p>{copy.moreDishes}</p><RosengardOrderLink className="btn-outline btn-sm">{copy.menuFull}</RosengardOrderLink></div>
    <div className="wrap allergy"><p><PhoneText text={copy.allergy} /></p></div>
  </>;
}
