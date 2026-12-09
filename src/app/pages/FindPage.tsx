import { Clock3, MapPin, Navigation, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { ROSENGARD_ASSETS } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { useBranch } from "@/app/lib/BranchContext";
import { localizedOrderUrl, ORDER_URL } from "@/app/lib/ordering";
import { useLang } from "@/app/lib/LangContext";
import { phoneDisplayFor } from "@/app/lib/branches";
import { fmt } from "@/app/lib/translations";
import { AddressLink, Hours, PageHead, RosengardImage, RosengardOrderLink, useAdditionalQuestions } from "@/app/components/rosengard/RosengardShared";

export default function FindPage() {
  const copy = useRosengardCopy();
  const { branch } = useBranch();
  const { lang } = useLang();
  const know: Array<readonly [string, ReactNode]> = [
    ...useAdditionalQuestions(),
    [copy.paymentQuestion, copy.paymentAnswer],
    [copy.halalQuestion, copy.halalAnswer],
    [copy.parkingQuestion, copy.parkingAnswer],
    [copy.cateringQuestion, fmt(copy.cateringAnswer, { phone: phoneDisplayFor(branch, lang) })],
    [copy.freshFishQuestion, copy.freshFishAnswer],
  ];
  return <>
    <PageHead eyebrow={copy.findEyebrow} title={copy.findTitle}><p className="lead">{copy.findLead}</p></PageHead>
    <div className="wrap fp"><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.rgWide} alt="EuroFisk fish wagon in Rosengård" width={1100} height={733} /></figure>
      <div className="cardgrid three">
        <section className="card" aria-labelledby="c-adr"><h2 id="c-adr"><MapPin aria-hidden="true" />{copy.address}</h2><p className="big"><AddressLink><bdi>Adlerfelts väg 2</bdi><br /><bdi>213 70 Malmö</bdi></AddressLink></p><div className="actions"><a className="btn btn-primary btn-sm" href="https://www.google.com/maps/dir/?api=1&destination=55.5858667,13.0471069" target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" />{copy.directions}</a><a className="btn btn-outline btn-sm" href={branch.mapsUrl} target="_blank" rel="noopener noreferrer">{copy.openMaps}</a></div></section>
        <section className="card" aria-labelledby="c-hrs"><h2 id="c-hrs"><Clock3 aria-hidden="true" />{copy.hours}</h2><Hours /></section>
        <section className="card" aria-labelledby="c-tel"><h2 id="c-tel"><Phone aria-hidden="true" />{copy.phone}</h2><p className="big"><a href={branch.phoneHref} dir="ltr">{phoneDisplayFor(branch, lang)}</a></p><div className="actions"><a className="btn btn-outline btn-sm" href={branch.phoneHref}><Phone aria-hidden="true" />{copy.call}</a></div></section>
      </div>
      <div className="cardgrid three-b">
        <section className="card" aria-labelledby="c-del"><h2 id="c-del">{copy.deliveryTitle}</h2><p>{copy.deliveryBody}</p><p className="support">{copy.support}</p></section>
        <section className="card" aria-labelledby="c-pick"><h2 id="c-pick">{copy.pickupTitle}</h2><ol className="steps">{copy.pickupSteps.map((step) => <li key={step}><span>{step}</span></li>)}</ol><RosengardOrderLink itemUrl={ORDER_URL} className="btn-sm">{copy.order}</RosengardOrderLink><p className="small">{copy.menuNote}</p></section>
        <section className="card eatin" aria-labelledby="c-eat"><RosengardImage src={ROSENGARD_ASSETS.inne} alt={copy.eatInBody} width={900} height={600} /><div className="b"><h2 id="c-eat">{copy.eatInTitle}</h2><p>{copy.eatInBody}</p></div></section>
      </div>
      <section className="know" aria-labelledby="know-title"><h2 id="know-title">{copy.goodToKnowTitle}</h2><div className="know-grid">{know.map(([question, answer]) => <article key={question}><h3>{question}</h3><p>{answer}{question === copy.cateringQuestion && <> <a href={localizedOrderUrl(lang)} target="_blank" rel="noopener noreferrer">{copy.menuFull}</a></>}</p></article>)}</div></section>
    </div>
  </>;
}
