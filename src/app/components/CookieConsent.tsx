import { useEffect, useId, useRef, useState } from "react";
import { useLang, type Lang } from "@/app/lib/LangContext";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent, type ConsentChoice } from "@/app/lib/consent";
import "@/styles/cookie-consent.css";

const COPY: Record<Lang, {
  label: string; title: string; body: string;
  acceptAll: string; decline: string; customize: string; save: string;
  necessary: string; necessaryText: string; alwaysOn: string;
  analytics: string; analyticsText: string;
  marketing: string; marketingText: string;
  settings: string;
}> = {
  sv: {
    label: "Cookie-inställningar",
    title: "Hjälp oss att bli ännu bättre",
    body: "Med ditt ja ser vi vad besökarna gillar på sajten och kan visa dig rätt erbjudanden i våra annonser. Du kan ändra dig när som helst längst ner på sidan.",
    acceptAll: "Godkänn alla",
    decline: "Neka",
    customize: "Anpassa",
    save: "Spara val",
    necessary: "Nödvändiga",
    necessaryText: "Sparar ditt språkval och ditt cookieval.",
    alwaysOn: "Alltid på",
    analytics: "Statistik",
    analyticsText: "Google Analytics visar hur många som besöker sajten och vad de klickar på.",
    marketing: "Annonsmätning",
    marketingText: "Hjälper oss att se vilka annonser som leder till besök och beställningar.",
    settings: "Cookie-inställningar",
  },
  en: {
    label: "Cookie settings",
    title: "Help us get even better",
    body: "With your yes, we can see what visitors like on the site and show you the right offers in our ads. You can change your mind at any time at the bottom of the page.",
    acceptAll: "Accept all",
    decline: "Decline",
    customize: "Customise",
    save: "Save choices",
    necessary: "Necessary",
    necessaryText: "Saves your language choice and your cookie choice.",
    alwaysOn: "Always on",
    analytics: "Statistics",
    analyticsText: "Google Analytics shows how many people visit the site and what they click.",
    marketing: "Ad measurement",
    marketingText: "Helps us see which ads lead to visits and orders.",
    settings: "Cookie settings",
  },
  ar: {
    label: "إعدادات ملفات تعريف الارتباط",
    title: "ساعدنا لنصبح أفضل",
    body: "بموافقتك نعرف ما يعجب زوارنا في الموقع ونعرض لك العروض المناسبة في إعلاناتنا. يمكنك تغيير رأيك في أي وقت أسفل الصفحة.",
    acceptAll: "قبول الكل",
    decline: "رفض",
    customize: "تخصيص",
    save: "حفظ الاختيار",
    necessary: "ضرورية",
    necessaryText: "تحفظ اختيار اللغة واختيار ملفات تعريف الارتباط.",
    alwaysOn: "مفعّلة دائمًا",
    analytics: "إحصاءات",
    analyticsText: "يوضح Google Analytics عدد زوار الموقع وما يضغطون عليه.",
    marketing: "قياس الإعلانات",
    marketingText: "يساعدنا على معرفة الإعلانات التي تؤدي إلى زيارات وطلبات.",
    settings: "إعدادات ملفات تعريف الارتباط",
  },
};

export function useConsentCopy() {
  const { lang } = useLang();
  return COPY[lang];
}

/**
 * Shown only in the browser and only until the visitor chooses. It renders nothing on the
 * server, so prerendered pages and crawlers never contain it and hydration stays identical.
 */
export default function CookieConsent() {
  const copy = useConsentCopy();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, marketing: false });
  const [hasChoice, setHasChoice] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const saved = readConsent();
    if (!saved) setOpen(true);
    else setHasChoice(true);

    const onOpen = () => {
      const current = readConsent();
      setChoice(current ?? { analytics: false, marketing: false });
      setHasChoice(current !== null);
      setCustom(true);
      setOpen(true);
      window.setTimeout(() => titleRef.current?.focus(), 0);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open || !hasChoice) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, hasChoice]);

  if (!open) return null;

  const decide = (next: ConsentChoice) => {
    saveConsent(next);
    setChoice(next);
    setHasChoice(true);
    setOpen(false);
    setCustom(false);
  };

  return (
    <section className="cc" role="region" aria-labelledby={titleId}>
      <h2 className="cc-title" id={titleId} ref={titleRef} tabIndex={-1}>{custom ? copy.label : copy.title}</h2>
      <p className="cc-body">{copy.body}</p>

      {custom && (
        <ul className="cc-options">
          <li className="cc-opt">
            <div><strong>{copy.necessary}</strong><span>{copy.necessaryText}</span></div>
            <span className="cc-always">{copy.alwaysOn}</span>
          </li>
          <li className="cc-opt">
            <label htmlFor={`${titleId}-a`}><strong>{copy.analytics}</strong><span>{copy.analyticsText}</span></label>
            <input id={`${titleId}-a`} className="cc-switch" type="checkbox" role="switch" checked={choice.analytics} onChange={(event) => setChoice({ ...choice, analytics: event.target.checked })} />
          </li>
          <li className="cc-opt">
            <label htmlFor={`${titleId}-m`}><strong>{copy.marketing}</strong><span>{copy.marketingText}</span></label>
            <input id={`${titleId}-m`} className="cc-switch" type="checkbox" role="switch" checked={choice.marketing} onChange={(event) => setChoice({ ...choice, marketing: event.target.checked })} />
          </li>
        </ul>
      )}

      {/* Both choices are buttons of the same size on the first layer, as IMY and the EDPB require.
          Accept sits at the end of the row (right in LTR, left in RTL) in the brand colour. */}
      <div className="cc-actions">
        {custom
          ? <button type="button" className="btn btn-outline btn-sm" onClick={() => decide(choice)}>{copy.save}</button>
          : <button type="button" className="btn btn-outline btn-sm" onClick={() => decide({ analytics: false, marketing: false })}>{copy.decline}</button>}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => decide({ analytics: true, marketing: true })}>{copy.acceptAll}</button>
        {!custom && <button type="button" className="cc-link" onClick={() => setCustom(true)}>{copy.customize}</button>}
      </div>
    </section>
  );
}
