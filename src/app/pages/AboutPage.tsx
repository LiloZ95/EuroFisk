import { ROSENGARD_ASSETS } from "@/app/lib/rosengardAssets";
import { useRosengardCopy } from "@/app/lib/rosengardCopy";
import { useBranch } from "@/app/lib/BranchContext";
import { AddressLink, PageHead, RosengardButtonLink, RosengardImage, RosengardOrderLink, Hours } from "@/app/components/rosengard/RosengardShared";

export default function AboutPage() {
  const copy = useRosengardCopy();
  const { pathFor } = useBranch();
  const cards = [[ROSENGARD_ASSETS.grill, copy.fromGrill, copy.fromGrillBody, copy.grilled], [ROSENGARD_ASSETS.kalWide, copy.fromFryer, copy.fromFryerBody, copy.fried], [ROSENGARD_ASSETS.sbWide, copy.seafoodDish, copy.seafoodDishBody, copy.seafood]] as const;
  return <>
    <PageHead eyebrow={copy.findEyebrow} title={copy.aboutTitle}><p className="lead">{copy.aboutLead}</p></PageHead>
    <div className="wrap">
      <section className="ab-intro" aria-labelledby="ab-wagon"><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.rgWide} alt="EuroFisk fish wagon in Rosengård" width={1100} height={733} /></figure><div><h2 id="ab-wagon" className="ab-h2">{copy.wagonTitle}</h2><p className="desc">{copy.wagonBody}</p><div className="actions"><RosengardOrderLink>{copy.order}</RosengardOrderLink><RosengardButtonLink to={pathFor("/menu")}>{copy.seeMenu}</RosengardButtonLink></div></div></section>
      <section className="ab-food" aria-labelledby="ab-food-h"><h2 id="ab-food-h" className="ab-h2">{copy.whatWeCook}</h2><div className="ab-cards">{cards.map(([image, title, body, alt]) => <article className="ab-card" key={title}><RosengardImage src={image} alt={alt} width={900} height={600} /><div className="b"><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>
    </div>
    <section className="sec ab-story" aria-labelledby="ab-story-h"><div className="wrap aboutg"><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.pita} alt={copy.storyTitle} width={900} height={600} /></figure><div><p className="eyebrow">{copy.storyEyebrow}</p><h2 id="ab-story-h">{copy.storyTitle}</h2><p className="desc">{copy.storyBody}</p></div></div></section>
    <section className="sec" aria-labelledby="ab-visit-h"><div className="wrap ab-visit"><div><h2 id="ab-visit-h" className="ab-h2">{copy.visit}</h2><p className="desc"><AddressLink><bdi>{copy.mapLabel}</bdi></AddressLink></p><div style={{ marginTop: 14 }}><Hours /></div><div className="actions"><a className="btn btn-primary btn-sm" href="https://www.google.com/maps/dir/?api=1&destination=55.5858667,13.0471069" target="_blank" rel="noopener noreferrer">{copy.directions} <span aria-hidden="true">→</span></a><RosengardButtonLink to={pathFor("/hitta-hit")} className="btn-sm">{copy.find}</RosengardButtonLink></div></div><figure className="media"><RosengardImage src={ROSENGARD_ASSETS.inne} alt={copy.eatInBody} width={900} height={600} /></figure></div></section>
  </>;
}
