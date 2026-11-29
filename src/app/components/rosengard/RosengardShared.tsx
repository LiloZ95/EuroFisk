import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Clock3, MapPin, Phone, Share2 } from "lucide-react";
import { useBranch } from "@/app/lib/BranchContext";
import { useLang } from "@/app/lib/LangContext";
import { ORDER_URL } from "@/app/lib/ordering";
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
  return <ul className="hours">{branch.hours.rows.map((row) => <li key={row.time} className={row.time === today ? "today" : undefined}><span className="day">{row.days[lang]}</span><bdi className="time" dir="ltr">{row.time}</bdi>{row.time === today && <em>{copy.todayHours}</em>}</li>)}</ul>;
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
  return <img src={src} alt={alt} className={className} width={width} height={height} loading={fetchPriority === "high" ? "eager" : "lazy"} {...({ fetchpriority: fetchPriority } as Record<string, string>)} decoding="async" onError={fallbackSrc ? (event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackSrc; } : undefined} />;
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
