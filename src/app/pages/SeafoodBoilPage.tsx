import { Info } from "lucide-react";
import { ROSENGARD_ASSETS, imageAlt } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { useBranch } from "@/app/lib/BranchContext";
import { ORDER_URL, SEAFOOD_BOIL_URL } from "@/app/lib/ordering";
import { ROSENGARD_CATEGORIES, dishText, orderingName, type RosengardDish } from "@/app/lib/rosengardMenu";
import { useLang } from "@/app/lib/LangContext";
import { SiteLink } from "@/app/lib/siteRouter";
import { AddressLink, PhoneText, RosengardImage, RosengardOrderLink, SauceChips, ShareDish, Hours } from "@/app/components/rosengard/RosengardShared";

const PHOTO_KEYS: Record<string, string> = { "grilled-gilt-head-bream": "kgGuldsparid", "grilled-prawns": "kgRakor", "fried-calamari": "frKalamari" };

function DishPreview({ dish }: { dish: RosengardDish }) {
  const { lang } = useLang();
  const copy = useRosengardCopy();
  const text = dishText(dish, lang);
  return <article className="dcard"><span className={`row-img dish-photo${dish.contain ? " contain" : ""}`} data-photo={PHOTO_KEYS[dish.key]}><img src={dish.image ?? ROSENGARD_ASSETS.hero} alt={imageAlt(lang, dish.image, text.name)} width="640" height="480" loading="lazy" /></span><div className="b"><h3 className="row-name">{text.name}</h3><p className="row-desc">{text.description}</p>{lang !== "sv" && <p className="row-alt">{copy.inOrderingMenu} <bdi lang="sv">{orderingName(dish, lang)}</bdi></p>}<div className="foot">{dish.orderUrl && <RosengardOrderLink itemUrl={dish.orderUrl} className="btn-sm btn-outline">{copy.orderShort}</RosengardOrderLink>}</div></div></article>;
}

export default function SeafoodBoilPage() {
  const copy = useRosengardCopy();
  const { pathFor } = useBranch();
  const dishes = ROSENGARD_CATEGORIES.flatMap((category): readonly RosengardDish[] => category.items);
  const more = ["grilled-salmon", "grilled-prawns", "fried-calamari"].map((key) => dishes.find((dish) => dish.key === key)!);
  return <>
    <div className="wrap crumbs"><SiteLink to={pathFor("/menu")}><span aria-hidden="true">←</span>{copy.backToMenu}</SiteLink></div>
    <article className="wrap sbp" aria-labelledby="sbp-h"><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.sbHero} alt="Seafood Boil with shrimp, mussels and corn" width={900} height={1125} fetchPriority="high" /></figure><div className="sbp-body"><p className="eyebrow">{copy.seafoodEyebrow}</p><h1 id="sbp-h">{copy.seafood}</h1><div className="actions sb-actions"><RosengardOrderLink itemUrl={SEAFOOD_BOIL_URL}>{copy.seafoodOrder}</RosengardOrderLink><ShareDish /></div><p className="tip"><Info aria-hidden="true" /><span><strong>{copy.deliveryTipTitle}</strong> {copy.deliveryTipBody}</span></p><p className="desc">{copy.seafoodContents}</p><p className="label">{copy.sauceLabel}</p><SauceChips /><p className="alt-link"><a href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.generalOrder}</a></p><p className="small">{copy.menuNote}</p><p className="small"><PhoneText text={copy.allergy} /></p></div></article>
    <section className="sec mini-find" aria-labelledby="mf-h"><div className="wrap mini"><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.rgWide} alt="EuroFisk fish wagon in Rosengård" width={1100} height={733} /></figure><div><p className="eyebrow">{copy.findEyebrow}</p><h2 id="mf-h" className="ab-h2">{copy.findTitle}</h2><p className="desc" style={{ marginTop: 12 }}><AddressLink><bdi>{copy.mapLabel}</bdi></AddressLink></p><div style={{ marginTop: 12 }}><Hours /></div><p style={{ marginTop: 14 }}><SiteLink className="more" to={pathFor("/hitta-hit")}>{copy.find} <span aria-hidden="true">→</span></SiteLink></p></div></div></section>
    <section className="sec" aria-labelledby="mk-h"><div className="wrap"><div className="sec-head"><h2 id="mk-h" className="ab-h2">{copy.menu}</h2><a className="more" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.moreDishes} <span aria-hidden="true">↗</span></a></div><div className="cards3">{more.map((dish) => <DishPreview key={dish.key} dish={dish} />)}</div></div></section>
  </>;
}
