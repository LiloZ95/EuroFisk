import { useEffect, useId, useRef, useState } from "react";
import { LANGS, useLang, type Lang } from "@/app/lib/LangContext";
import { LOGO_SIZE } from "@/app/lib/images";
import { ROSENGARD_ASSETS } from "@/app/lib/rosengardAssets";
import { OPEN_CONSENT_EVENT, readConsent, saveConsent, type ConsentChoice } from "@/app/lib/consent";
import { enableMetaPixel } from "@/app/lib/metaPixel";
import "@/styles/cookie-consent.css";

const COPY: Record<Lang, {
  label: string; title: string; body: string;
  acceptAll: string; decline: string; customize: string; save: string;
  necessary: string; necessaryText: string; alwaysOn: string;
  analytics: string; analyticsText: string;
  marketing: string; marketingText: string;
  settings: string; language: string;
}> = {
  sv: {
    label: "Cookie-inställningar",
    title: "Vi vill bjuda dig på rätt erbjudanden",
    body: "Med ditt ja ser vi vad du gillar hos oss och kan visa erbjudanden som passar dig. Du kan ändra dig när som helst längst ner på sidan.",
    acceptAll: "Godkänn alla",
    decline: "Endast nödvändiga",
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
    language: "Välj språk",
  },
  en: {
    label: "Cookie settings",
    title: "We'd love to show you the right offers",
    body: "With your yes, we can see what you like on our site and show offers that suit you. You can change your mind at any time at the bottom of the page.",
    acceptAll: "Accept all",
    decline: "Only necessary",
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
    language: "Choose language",
  },
  ar: {
    label: "إعدادات ملفات تعريف الارتباط",
    title: "نود أن نقدم لك العروض المناسبة",
    body: "بموافقتك نعرف ما يعجبك في موقعنا ونعرض لك عروضًا تناسبك. يمكنك تغيير رأيك في أي وقت أسفل الصفحة.",
    acceptAll: "قبول الكل",
    decline: "الضرورية فقط",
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
    language: "اختر اللغة",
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
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, marketing: false });
  const [hasChoice, setHasChoice] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const saved = readConsent();
    if (!saved) {
      setOpen(true);
      window.setTimeout(() => titleRef.current?.focus({ preventScroll: true }), 0);
    } else {
      setHasChoice(true);
      // A visitor who allowed ad measurement on an earlier visit gets the Meta Pixel again.
      if (saved.marketing) enableMetaPixel();
    }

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
    <div className="cc-backdrop">
      <section className="cc" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        {/* The window covers the header, so visitors can still pick their language here. */}
        <div className="cc-langs" role="group" aria-label={copy.language}>
          {LANGS.map((option) => <button key={option.code} type="button" lang={option.code} aria-pressed={option.code === lang} onClick={() => setLang(option.code)}>{option.code === "ar" ? "عربي" : option.code.toUpperCase()}</button>)}
        </div>
        <img className="cc-logo" src={ROSENGARD_ASSETS.logo} alt="EuroFisk" width={LOGO_SIZE.width} height={LOGO_SIZE.height} />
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

        {/* Both choices are buttons of the same size on the first layer, as IMY and the EDPB require. */}
        <div className="cc-actions">
          <button type="button" className="btn btn-primary" onClick={() => decide({ analytics: true, marketing: true })}>{copy.acceptAll}</button>
          {custom
            ? <button type="button" className="btn btn-outline" onClick={() => decide(choice)}>{copy.save}</button>
            : <button type="button" className="btn btn-outline" onClick={() => decide({ analytics: false, marketing: false })}>{copy.decline}</button>}
          {!custom && <button type="button" className="cc-link" onClick={() => setCustom(true)}>{copy.customize}</button>}
        </div>
      </section>
    </div>
  );
}
