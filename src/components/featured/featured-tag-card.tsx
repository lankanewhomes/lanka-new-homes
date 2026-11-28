import Image from "next/image";
import Link from "next/link";
import { FeaturedTrack } from "@/components/featured/featured-track";
import { FEATURED_DEMO } from "@/lib/featured/demo";
import type { Placement } from "@/lib/featured/config";
import { formatLkr } from "@/lib/format";
import type { Project } from "@/types";

/**
 * The first card of the homepage Featured Projects row, drawn as a hanging price tag: a string and a punched hole, a thick
 * black border with an offset shadow, a bold title, a dashed line, then the price and an "Ask us" button (owner, 2026-11-28,
 * from a used-car-dealer concept: "create me a card just like this just for 1. rest of the cards needs to look the same").
 * The whole tag is one link to the listing; the button is part of it, not a second link.
 */
export function FeaturedTagCard({ project, placement, basePath = "/projects" }: { project: Project; placement: Placement; basePath?: string }) {
  const href = `${basePath}/${project.slug}`;
  const price = project.startingPriceLkr > 0 ? formatLkr(project.startingPriceLkr) : "On request";
  const line = [project.location, project.developerName ? `By ${project.developerName}` : ""].filter(Boolean).join(". ");
  return (
    <FeaturedTrack placement={placement} projectSlug={project.slug} developer={project.developerSlug} demo={FEATURED_DEMO} className="fp-card fp-tag-wrap">
      <Link href={href} className="fp-tag">
        <span className="fp-tag-string" aria-hidden="true" />
        <span className="fp-tag-hole" aria-hidden="true" />
        <span className="fp-tag-photo">
          {project.heroImage ? (
            <Image src={project.heroImage} alt={`${project.name} in ${project.location}`} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw" className="fp-tag-img" />
          ) : null}
        </span>
        <span className="fp-tag-title">{project.name}</span>
        {line ? <span className="fp-tag-line">{line}.</span> : null}
        <span className="fp-tag-rule" aria-hidden="true" />
        <span className="fp-tag-foot">
          <span className="fp-tag-price"><span className="fp-tag-price-label">{project.startingPriceLkr > 0 ? "Price from" : "Price"}</span>{price}</span>
          <span className="fp-tag-ask">Ask us</span>
        </span>
      </Link>
    </FeaturedTrack>
  );
}
