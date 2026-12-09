import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motionRuntime, prefersReducedMotion, type Timeline } from "@/app/lib/motionRuntime";
import { ROSENGARD_ASSETS, imageAlt } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { ROSENGARD_CATEGORIES, dishText, orderingName, dishesFor, type RosengardDish } from "@/app/lib/rosengardMenu";
import { SEAFOOD_BOIL_URL, ORDER_ITEM_URLS, ORDER_URL } from "@/app/lib/ordering";
import { useLang } from "@/app/lib/LangContext";
import { useBranch } from "@/app/lib/BranchContext";
import { hoursTimeFor, phoneDisplayFor } from "@/app/lib/branches";
import { AddressLink, PhoneText, useAdditionalQuestions } from "@/app/components/rosengard/RosengardShared";
import { SiteLink } from "@/app/lib/siteRouter";
import { reviewsFor } from "@/app/lib/reviews";
import { fmt } from "@/app/lib/translations";

const PHOTO_KEYS: Record<string, string> = {
  "grilled-gilt-head-bream": "kgGuldsparid", "grilled-prawns": "kgRakor", "grilled-sea-bass": "kgHavsabborre", "grilled-salmon": "kgLax",
  "fried-sardines": "frSardiner", "fried-prawns": "frRakor", "fried-red-mullet": "frRodmullet", "fried-calamari": "frKalamari", "fried-bream": "frGuldsparid", fries: "pommes", hummus: "hummus",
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

/**
 * "bläckfiskringar" is too long for a narrow row and pushed the order buttons past the edge of the screen.
 * The word may break as "bläckfisk-ringar", but only when it does not fit on a line of its own.
 */
const LONG_WORD = "bläckfiskringar";
function BreakableName({ name }: { name: string }) {
  const at = name.indexOf(LONG_WORD);
  if (at < 0) return <>{name}</>;
  return <>{name.slice(0, at)}<span className="long-word">{"bläckfisk\u00ADringar"}</span>{name.slice(at + LONG_WORD.length) || null}</>;
}

function DishRow({ dish, order = true }: { dish: RosengardDish; order?: boolean }) {
  const { lang } = useLang();
  const copy = useRosengardCopy();
  const text = dishText(dish, lang);
  return <li className="row">{dish.image ? <span className={`row-img dish-photo${dish.contain ? " contain" : ""}`} data-photo={PHOTO_KEYS[dish.key]}><img src={dish.image} alt={imageAlt(lang, dish.image, text.name)} width="640" height="480" loading="lazy" decoding="async" /></span> : <span className="row-img illu" aria-label={text.name}>◇<span className="illu-tag">{copy.sides}</span></span>}<div className="row-main"><h3 className="row-name"><BreakableName name={text.name} /></h3>{lang !== "sv" && <p className="row-alt">{copy.inOrderingMenu} <bdi lang="sv"><BreakableName name={orderingName(dish, lang)} /></bdi></p>}</div>{order && dish.orderUrl && <div className="row-side"><a className="btn btn-sm btn-outline" href={dish.orderUrl} target="_blank" rel="noopener noreferrer">{copy.orderShort} <span aria-hidden="true">↗</span></a></div>}</li>;
}

function ContactFacts() {
  const { branch } = useBranch();
  const copy = useRosengardCopy();
  const { lang } = useLang();
  return <dl className="facts"><div><dt>⌖ {copy.address}</dt><dd><AddressLink><bdi>{copy.mapLabel}</bdi></AddressLink></dd></div><div><dt>◷ {copy.hours}</dt><dd><ul className="hours">{branch.hours.rows.map((row) => <li key={row.time}><span className="day">{row.days[lang]}</span><bdi>{hoursTimeFor(row.time, lang)}</bdi></li>)}</ul></dd></div><div><dt>☎ {copy.phone}</dt><dd><a href={branch.phoneHref} dir="ltr">{phoneDisplayFor(branch, lang)}</a></dd></div></dl>;
}

function HomeFaq() {
  const copy = useRosengardCopy();
  const { branch } = useBranch();
  const { lang } = useLang();
  const questions: Array<readonly [string, ReactNode]> = [
    ...useAdditionalQuestions(),
    [copy.paymentQuestion, copy.paymentAnswer],
    [copy.halalQuestion, copy.halalAnswer],
    [copy.parkingQuestion, copy.parkingAnswer],
    [copy.cateringQuestion, fmt(copy.cateringAnswer, { phone: phoneDisplayFor(branch, lang) })],
    [copy.freshFishQuestion, copy.freshFishAnswer],
  ];

  return <section className="sec home-faq" aria-labelledby="home-faq-title">
    <div className="wrap home-faq-grid">
      <div className="home-faq-head">
        <p className="eyebrow">{copy.goodToKnowTitle}</p>
        <h2 id="home-faq-title">{copy.faqTitle}</h2>
        <p className="desc"><PhoneText text={copy.allergy} /></p>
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

// React 18 warns about layout effects during the prerender; on the server there is nothing to animate anyway.
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A tab's border box in the tab list's padding-box coordinates (the ink layer's coordinates). */
interface Edges {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const tabEdges = (tab: HTMLElement): Edges => ({
  x1: tab.offsetLeft,
  y1: tab.offsetTop,
  x2: tab.offsetLeft + tab.offsetWidth,
  y2: tab.offsetTop + tab.offsetHeight,
});

interface TabSwitch {
  from: Edges;
  panelHeight: number;
}

/**
 * The home page's menu preview. Switching category slides the selected-tab pill to the new tab,
 * eases the panel to its new height and staggers the new rows in.
 *
 * The pill is drawn by an "ink" layer: a navy copy of the tab row with white labels, clipped to
 * the pill's shape. While it slides, every label it passes is white on navy inside the pill and
 * navy on white outside it, so no label is ever lost against the pill. The layer only shows while
 * a switch runs; at rest the selected tab is plain CSS, which also covers the prerendered page,
 * people who prefer reduced motion, and clicks made before the animation runtime has loaded.
 */
function QuickMenu() {
  const copy = useRosengardCopy();
  const { lang } = useLang();
  const [active, setActive] = useState("grill");
  const activeCategory = ROSENGARD_CATEGORIES.find((category) => category.id === active) ?? ROSENGARD_CATEGORIES[0];
  const categoryLabel = (key: string) => copy[key as keyof typeof copy] as string;
  const tabsRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingSwitch = useRef<TabSwitch | null>(null);
  const pill = useRef<Edges | null>(null); // the pill's live edges while a switch is running
  const timeline = useRef<Timeline | null>(null);

  const select = (id: string) => {
    if (id === active) return;
    const motion = motionRuntime();
    const current = tabsRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    const panel = panelRef.current;
    if (motion && current && panel && !prefersReducedMotion()) {
      timeline.current?.kill(); // a quick second click carries on from wherever the pill has got to
      pendingSwitch.current = { from: pill.current ?? tabEdges(current), panelHeight: panel.offsetHeight };
    }
    setActive(id);
  };

  // Runs after React has swapped the rows but before the browser paints them.
  useClientLayoutEffect(() => {
    const before = pendingSwitch.current;
    pendingSwitch.current = null;
    const motion = motionRuntime();
    const tabs = tabsRef.current;
    const ink = inkRef.current;
    const panel = panelRef.current;
    const target = tabs?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!before || !motion || !tabs || !ink || !panel || !target) return;

    const to = tabEdges(target);
    const box = { ...before.from };
    const width = ink.offsetWidth;
    const height = ink.offsetHeight;
    const paint = () => {
      ink.style.clipPath = `inset(${box.y1}px ${width - box.x2}px ${height - box.y2}px ${box.x1}px round 999px)`;
    };
    pill.current = box;
    tabs.dataset.animating = "";
    paint();

    // The leading edge sets off a little ahead of the trailing one, so the pill stretches slightly
    // in the direction it travels and settles back to the tab's shape.
    const forward = to.x1 >= box.x1;
    const lead = 0.32;
    const trail = 0.44;
    timeline.current = motion.gsap.timeline({
      onUpdate: paint,
      onComplete: () => {
        delete tabs.dataset.animating;
        ink.style.removeProperty("clip-path");
        pill.current = null;
      },
    })
      .to(box, { x2: to.x2, duration: forward ? lead : trail, ease: "power3.inOut" }, 0)
      .to(box, { x1: to.x1, duration: forward ? trail : lead, ease: "power3.inOut" }, 0)
      .to(box, { y1: to.y1, y2: to.y2, duration: 0.38, ease: "power3.inOut" }, 0)
      .fromTo(panel, { height: before.panelHeight, overflow: "hidden" }, { height: "auto", duration: 0.4, ease: "power2.inOut", clearProps: "height,overflow" }, 0)
      .from(panel.querySelectorAll(".row, .cat-note"), { autoAlpha: 0, y: 14, duration: 0.4, ease: "power3.out", stagger: 0.05, clearProps: "opacity,visibility,transform" }, 0.06);
  }, [active]);

  useEffect(() => () => { timeline.current?.kill(); }, []);

  return <section className="sec quickmenu" aria-labelledby="qm-h"><div className="wrap">
    <div className="sec-head"><div><p className="eyebrow">{copy.menu}</p><h2 id="qm-h">{copy.homeMenuTitle}</h2></div><a className="more" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.moreDishes} <span aria-hidden="true">↗</span></a></div>
    <p className="served">{copy.servedWith}</p>
    <div ref={tabsRef} className="tabs" role="tablist" aria-label={copy.categories}>
      {ROSENGARD_CATEGORIES.map((category) => <button key={category.id} type="button" role="tab" className="tab" aria-selected={active === category.id} onClick={() => select(category.id)}>{categoryLabel(category.labelKey)}</button>)}
      <div ref={inkRef} className="tabs-ink" aria-hidden="true">
        {ROSENGARD_CATEGORIES.map((category) => <span key={category.id} className="tab">{categoryLabel(category.labelKey)}</span>)}
      </div>
    </div>
    <div ref={panelRef} role="tabpanel" className="compact" tabIndex={0}>
      <ul className="rows two">{dishesFor(activeCategory.items, lang).map((dish) => <DishRow key={dish.key} dish={dish} order={activeCategory.id === "grill" || activeCategory.id === "fried"} />)}</ul>
      {activeCategory.id === "sides" && <p className="cat-note">{copy.addSides}</p>}
      {activeCategory.id === "drinks" && <p className="cat-note">{copy.addDrinks}</p>}
    </div>
  </div></section>;
}

export default function RosengardHomePage() {
  const copy = useRosengardCopy();
  const { pathFor, branch } = useBranch();
  const { lang } = useLang();

  return <>
    <section className="hero on-dark" aria-labelledby="hero-h"><div className="hero-media"><img src={ROSENGARD_ASSETS.hero} alt={copy.heroAlt} width="1440" height="960" {...({ fetchpriority: "high" } as Record<string, string>)} decoding="async" /><TodayHours /></div><div className="hero-body"><div className="hero-inner"><h1 id="hero-h">{copy.heroTitle}</h1><p className="lead">{copy.heroLead}</p><div className="actions"><a className="btn btn-primary" href={ORDER_URL} target="_blank" rel="noopener noreferrer">{copy.order} <span aria-hidden="true">↗</span></a><SiteLink className="btn btn-ghost" to={pathFor("/menu")}>{copy.seeMenu}</SiteLink></div><p className="note">{copy.heroNote}</p>{lang !== "sv" && <p className="small" style={{ color: "#BCD0EA", marginTop: 10 }}>{copy.menuNote}</p>}</div></div></section>

    <section className="sec sb-feature" aria-labelledby="sb-h"><div className="wrap sbf"><SiteLink className="sbf-media" to={pathFor("/seafood-boil")} aria-hidden="true" tabIndex={-1}><img src={ROSENGARD_ASSETS.sbWide} alt={imageAlt(lang, ROSENGARD_ASSETS.sbWide, "")} width="855" height="570" /></SiteLink><div><p className="eyebrow">{copy.seafoodEyebrow}</p><h2 id="sb-h">{copy.seafood}</h2><p className="desc">{copy.seafoodContents}</p><p className="label">{copy.sauceLabel}</p><ul className="chips">{copy.sauces.map((sauce) => <li key={sauce}>{sauce}</li>)}</ul><div className="actions"><a className="btn btn-primary" href={SEAFOOD_BOIL_URL} target="_blank" rel="noopener noreferrer">{copy.seafoodOrder} <span aria-hidden="true">↗</span></a><SiteLink className="btn btn-outline" to={pathFor("/seafood-boil")}>{copy.seafoodMore} <span aria-hidden="true">→</span></SiteLink></div></div></div></section>

    <QuickMenu />

    <section className="sec find on-dark" aria-labelledby="find-h"><div className="wrap findg"><figure className="media"><img src={ROSENGARD_ASSETS.rgWide} alt={imageAlt(lang, ROSENGARD_ASSETS.rgWide, "EuroFisk fish wagon in Rosengård")} width="1100" height="733" /></figure><div><p className="eyebrow">{copy.homeFindEyebrow}</p><h2 id="find-h">{copy.homeFindTitle}</h2><p className="lead2">{copy.homeFindLead}</p><ContactFacts /><div className="actions"><a className="btn btn-primary" href="https://www.google.com/maps/dir/?api=1&destination=55.5858667,13.0471069" target="_blank" rel="noopener noreferrer">{copy.directions} <span aria-hidden="true">→</span></a><a className="btn btn-ghost" href={branch.phoneHref}>{copy.call}</a></div></div></div></section>

    <HomeFaq />

    <GuestVoices />
  </>;
}
