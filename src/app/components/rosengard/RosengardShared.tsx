import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Clock3, MapPin, Phone, Share2 } from "lucide-react";
import { useBranch } from "@/app/lib/BranchContext";
import { hoursTimeFor, phoneDisplayFor } from "@/app/lib/branches";
import { useLang } from "@/app/lib/LangContext";
import { ORDER_URL } from "@/app/lib/ordering";
import { imageAlt } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { SiteLink, type SiteDestination } from "@/app/lib/siteRouter";

export function RosengardOrderLink({ children, className = "", itemUrl }: { children: ReactNode; className?: string; itemUrl?: string }) {
  return <a href={itemUrl ?? ORDER_URL} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${className}`}>{children}<span aria-hidden="true">↗</span></a>;
}

export function RosengardButtonLink({ to, children, className = "" }: { to: SiteDestination; children: ReactNode; className?: string }) {
  return <SiteLink to={to} className={`btn btn-outline ${className}`}>{children}<ArrowRight aria-hidden="true" /></SiteLink>;
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return <section className="page-head on-dark"><div className="wrap">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{children}</div></section>;
}

export function Hours() {
  const { branch } = useBranch();
  const { lang } = useLang();
  const copy = useRosengardCopy();
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const day = new Date().getDay();
    setToday(day === 1 || day === 2 ? branch.hours.rows[0].time : branch.hours.rows[1].time);
  }, [branch.hours.rows]);
  return <ul className="hours">{branch.hours.rows.map((row) => <li key={row.time} className={row.time === today ? "today" : undefined}><span className="day">{row.days[lang]}</span><bdi className="time" dir="ltr">{hoursTimeFor(row.time, lang)}</bdi>{row.time === today && <em>{copy.todayHours}</em>}</li>)}</ul>;
}

/** The address as a link to Google Maps, in the colour of the text around it. */
export function AddressLink({ children }: { children: ReactNode }) {
  const { branch } = useBranch();
  return <a className="addr-link" href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** A text where "{phone}" stands for the phone number, which is shown as a link to call. */
export function PhoneText({ text }: { text: string }) {
  const { branch } = useBranch();
  const { lang } = useLang();
  const [before, after] = text.split("{phone}");
  if (after === undefined) return <>{text}</>;
  return <>{before}<a href={branch.phoneHref} dir="ltr">{phoneDisplayFor(branch, lang)}</a>{after}</>;
}

/** The three questions that exist in Swedish only for now. They come first in the lists of questions. */
export function useSwedishQuestions(): Array<readonly [string, ReactNode]> {
  const copy = useRosengardCopy();
  const { lang } = useLang();
  if (lang !== "sv") return [];
  return [
    [copy.allergyQuestion, <PhoneText text={copy.allergyAnswer} />],
    [copy.deliveryQuestion, copy.deliveryAnswer],
    [copy.whereQuestion, copy.whereAnswer],
  ];
}

export function ContactFacts() {
  const { branch } = useBranch();
  const copy = useRosengardCopy();
  return <dl className="facts">
    <div><dt><MapPin aria-hidden="true" />{copy.address}</dt><dd><a href={branch.mapsUrl} target="_blank" rel="noopener noreferrer"><bdi>{copy.mapLabel}</bdi></a></dd></div>
    <div><dt><Clock3 aria-hidden="true" />{copy.hours}</dt><dd><Hours /></dd></div>
    <div><dt><Phone aria-hidden="true" />{copy.phone}</dt><dd><a href={branch.phoneHref} dir="ltr">{branch.phoneDisplay}</a></dd></div>
  </dl>;
}

export function RosengardImage({ src, alt, className = "", fallbackSrc, width, height, fetchPriority = "auto" }: { src: string; alt: string; className?: string; fallbackSrc?: string; width?: number; height?: number; fetchPriority?: "high" | "low" | "auto" }) {
  const { lang } = useLang();
  // A picture at the top of a page (fetchPriority "high") is shown at once, so it is not lazy-loaded.
  return <img src={src} alt={imageAlt(lang, src, alt)} className={className} width={width} height={height} loading={fetchPriority === "high" ? undefined : "lazy"} {...({ fetchpriority: fetchPriority } as Record<string, string>)} decoding="async" onError={fallbackSrc ? (event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackSrc; } : undefined} />;
}

export function SauceChips() {
  const copy = useRosengardCopy();
  return <ul className="chips">{copy.sauces.map((sauce) => <li key={sauce}>{sauce}</li>)}</ul>;
}

export function ShareDish() {
  const copy = useRosengardCopy();
  const [message, setMessage] = useState("");
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: "Seafood Boil – EuroFisk Rosengård", url: window.location.href }); else { await navigator.clipboard.writeText(window.location.href); setMessage(copy.copied); } }
    catch { setMessage(copy.shareFail); }
    window.setTimeout(() => setMessage(""), 2200);
  };
  return <button type="button" onClick={share} className="share"><Share2 aria-hidden="true" />{message || copy.share}</button>;
}

export function SectionIntro({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 className="ab-h2">{title}</h2>{children && <p className="desc">{children}</p>}</div>;
}
