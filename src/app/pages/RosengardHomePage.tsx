import { useEffect, useMemo, useState } from "react";
import { ROSENGARD_ASSETS } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { ROSENGARD_CATEGORIES, dishText, type RosengardDish } from "@/app/lib/rosengardMenu";
import { SEAFOOD_BOIL_URL, ORDER_ITEM_URLS, ORDER_URL } from "@/app/lib/ordering";
import { useLang } from "@/app/lib/LangContext";
import { useBranch } from "@/app/lib/BranchContext";
import { SiteLink } from "@/app/lib/siteRouter";
import { reviewsFor } from "@/app/lib/reviews";
import { fmt } from "@/app/lib/translations";

const PHOTO_KEYS: Record<string, string> = {
  "grilled-gilt-head-bream": "kgGuldsparid", "grilled-prawns": "kgRakor", "grilled-sea-bass": "kgHavsabborre", "grilled-salmon": "kgLax",
  "fried-sardines": "frSardiner", "fried-prawns": "frRakor", "fried-calamari": "frKalamari", "fried-bream": "frGuldsparid", fries: "pommes", hummus: "hummus",
};

function TodayHours() {
  const { branch } = useBranch();
  const copy = useRosengardCopy();
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const day = new Date().getDay();
    const row = day === 1 || day === 2 ? branch.hours.rows[0] : branch.hours.rows[1];
    setTime(row.time);
  }, [branch.hours.rows]);
  return <span className="chip">◷ <span>{copy.todayHours}{time ? <>: <bdi>{time.replace(/:00/g, "")}</bdi></> : null}</span></span>;
}

function DishRow({ dish, order = true }: { dish: RosengardDish; order?: boolean }) {
  const { lang } = useLang();
  const copy = useRosengardCopy();
  const text = dishText(dish, lang);
  return <li className="row">{dish.image ? <span className={`row-img dish-photo${dish.contain ? " contain" : ""}`} data-photo={PHOTO_KEYS[dish.key]}><img src={dish.image} alt={text.name} width="640" height="480" loading="lazy" decoding="async" /></span> : <span className="row-img illu" aria-label={text.name}>◇<span className="illu-tag">{copy.sides}</span></span>}<div className="row-main"><h3 className="row-name">{text.name}</h3>{lang !== "sv" && <p className="row-alt">{copy.inOrderingMenu} <bdi lang="sv">{dish.menuName}</bdi></p>}</div>{order && dish.orderUrl && <div className="row-side"><a className="btn btn-sm btn-outline" href={dish.orderUrl} target="_blank" rel="noopener noreferrer">{copy.orderShort} <span aria-hidden="true">↗</span></a></div>}</li>;
}

function ContactFacts() {
  const { branch } = useBranch();
  const copy = useRosengardCopy();
  const { lang } = useLang();
  return <dl className="facts"><div><dt>⌖ {copy.address}</dt><dd><bdi>{copy.mapLabel}</bdi></dd></div><div><dt>◷ {copy.hours}</dt><dd><ul className="hours">{branch.hours.rows.map((row) => <li key={row.time}><span className="day">{row.days[lang]}</span><bdi>{row.time}</bdi></li>)}</ul></dd></div><div><dt>☎ {copy.phone}</dt><dd><a href={branch.phoneHref} dir="ltr">{branch.phoneDisplay}</a></dd></div></dl>;
}

function HomeFaq() {
  const copy = useRosengardCopy();
  const { branch } = useBranch();
  const questions = [
    [copy.paymentQuestion, copy.paymentAnswer],
    [copy.halalQuestion, copy.halalAnswer],
    [copy.parkingQuestion, copy.parkingAnswer],
    [copy.cateringQuestion, fmt(copy.cateringAnswer, { phone: branch.phoneDisplay })],
    [copy.freshFishQuestion, copy.freshFishAnswer],
  ] as const;

  return <section className="sec home-faq" aria-labelledby="home-faq-title">
    <div className="wrap home-faq-grid">
      <div className="home-faq-head">
        <p className="eyebrow">{copy.goodToKnowTitle}</p>
        <h2 id="home-faq-title">{copy.faqTitle}</h2>
        <p className="desc">{copy.allergy}</p>
        <a className="more" href={branch.phoneHref}>{copy.call} <span aria-hidden="true">→</span></a>
      </div>
      <div className="home-faq-list">
        {questions.map(([question, answer]) => <article className="home-faq-item" key={question}><h3>{question}</h3><p>{answer}</p></article>)}
      </div>
    </div>
  </section>;
}

function GuestVoices() {
  const copy = useRosengardCopy();
  const { branch } = useBranch();
  const [index, setIndex] = useState(0);
  const reviews = reviewsFor("rosengard").slice(0, 5);

  if (reviews.length === 0) return null;

  const review = reviews[index % reviews.length];
  // The decorative mark already opens the quote, so the text carries no quote marks of its own.
  // Truncated reviews often stop on a full stop; drop it so the ellipsis doesn't read "needs.…".
  const quote = review.truncated ? `${review.text.replace(/[\s.…]+$/u, "")}…` : review.text;
  const move = (delta: number) => setIndex((current) => (current + delta + reviews.length) % reviews.length);

  return <section className="guest-voices" aria-labelledby="guest-voices-title">
    <div className="wrap guest-voices-grid">
      <div className="guest-voices-head">
        <p className="guest-voices-kicker">{copy.reviewsLead}</p>
        <h2 id="guest-voices-title" className="guest-voices-title">{copy.reviewsTitle}</h2>
        <p className="guest-voices-note">{copy.reviewsNote}</p>
      </div>
      <div className="guest-voices-story" aria-live="polite" translate="no">
        <span className="guest-voices-mark" aria-hidden="true">“</span>
        <blockquote lang="en" dir="ltr">{quote}</blockquote>
        <cite>{review.author} · Google</cite>
      </div>
      <div className="guest-voices-controls">
        <button type="button" className="guest-voices-arrow" aria-label={copy.reviewsPrev} onClick={() => move(-1)}>←</button>
        <div className="guest-voices-dots" role="group" aria-label={copy.reviewsTitle}>
          {reviews.map((item, itemIndex) => <button key={item.author} type="button" className="guest-voices-dot" aria-label={`${itemIndex + 1}`} aria-pressed={itemIndex === index} onClick={() => setIndex(itemIndex)} />)}
        </div>
        <button type="button" className="guest-voices-arrow" aria-label={copy.reviewsNext} onClick={() => move(1)}>→</button>
        <a className="more guest-voices-link" href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">{copy.reviewsMore} <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}

export default function RosengardHomePage() {
  const copy = useRosengardCopy();
  const { pathFor, branch } = useBranch();
  const { lang } = useLang();
  const [active, setActive] = useState("grill");
  const activeCategory = useMemo(() => ROSENGARD_CATEGORIES.find((category) => category.id === active) ?? ROSENGARD_CATEGORIES[0], [active]);
  const categoryLabel = (key: string) => copy[key as keyof typeof copy] as string;

  return <>
    <section className="hero on-dark" aria-labelledby="hero-h"><div className="hero-media"><img src={ROSENGARD_ASSETS.hero} alt={copy.heroAlt} width="1440" height="960" {...({ fetchpriority: "high" } as Record<string, string>)} decoding="async" /><TodayHours /></div><div className="hero-body"><div className="hero-inner"><h1 id="hero-h">{copy.heroTitle}</h1><p className="lead">{copy.heroLead}</p><div className="actions"><a className="btn btn-primary" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.order} <span aria-hidden="true">↗</span></a><SiteLink className="btn btn-ghost" to={pathFor("/menu")}>{copy.seeMenu}</SiteLink></div><p className="note">{copy.heroNote}</p>{lang !== "sv" && <p className="small" style={{ color: "#BCD0EA", marginTop: 10 }}>{copy.menuNote}</p>}</div></div></section>

    <section className="sec sb-feature" aria-labelledby="sb-h"><div className="wrap sbf"><SiteLink className="sbf-media" to={pathFor("/seafood-boil")} aria-hidden="true" tabIndex={-1}><img src={ROSENGARD_ASSETS.sbWide} alt="" width="855" height="570" /></SiteLink><div><p className="eyebrow">{copy.seafoodEyebrow}</p><h2 id="sb-h">{copy.seafood}</h2><p className="desc">{copy.seafoodContents}</p><p className="label">{copy.sauceLabel}</p><ul className="chips">{copy.sauces.map((sauce) => <li key={sauce}>{sauce}</li>)}</ul><div className="actions"><a className="btn btn-primary" href={SEAFOOD_BOIL_URL} target="_blank" rel="noopener noreferrer">{copy.seafoodOrder} <span aria-hidden="true">↗</span></a><SiteLink className="btn btn-outline" to={pathFor("/seafood-boil")}>{copy.seafoodMore} <span aria-hidden="true">→</span></SiteLink></div></div></div></section>

    <section className="sec quickmenu" aria-labelledby="qm-h"><div className="wrap"><div className="sec-head"><div><p className="eyebrow">{copy.menu}</p><h2 id="qm-h">{copy.menuTitle}</h2></div><SiteLink className="more" to={pathFor("/menu")}>{copy.moreDishes} <span aria-hidden="true">→</span></SiteLink></div><p className="served">{copy.servedWith}</p><div className="tabs" role="tablist" aria-label={copy.categories}>{ROSENGARD_CATEGORIES.map((category) => <button key={category.id} type="button" role="tab" className="tab" aria-selected={active === category.id} onClick={() => setActive(category.id)}>{categoryLabel(category.labelKey)}</button>)}</div><div role="tabpanel" className="compact" tabIndex={0}><ul className="rows two">{activeCategory.items.map((dish) => <DishRow key={dish.key} dish={dish} order={activeCategory.id === "grill" || activeCategory.id === "fried"} />)}</ul>{activeCategory.id === "sides" && <p className="cat-note">{copy.addSides}</p>}{activeCategory.id === "drinks" && <p className="cat-note">{copy.addDrinks}</p>}</div></div></section>

    <section className="sec find on-dark" aria-labelledby="find-h"><div className="wrap findg"><figure className="media"><img src={ROSENGARD_ASSETS.rgWide} alt="EuroFisk fish wagon in Rosengård" width="1100" height="733" /></figure><div><p className="eyebrow">{copy.findEyebrow}</p><h2 id="find-h">{copy.findTitle}</h2><p className="lead2">{copy.findLead}</p><ContactFacts /><div className="actions"><a className="btn btn-primary" href="https://www.google.com/maps/dir/?api=1&destination=55.5858667,13.0471069" target="_blank" rel="noopener noreferrer">{copy.directions} <span aria-hidden="true">→</span></a><a className="btn btn-ghost" href={branch.phoneHref}>{copy.call}</a></div></div></div></section>

    <HomeFaq />

    <GuestVoices />
  </>;
}
