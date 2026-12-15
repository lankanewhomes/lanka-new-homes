import Image from "next/image";
import Link from "next/link";
import { BedDouble, Ruler } from "lucide-react";
import { FeaturedTrack } from "@/components/featured/featured-track";
import { FEATURED_DEMO } from "@/lib/featured/demo";
import type { Placement } from "@/lib/featured/config";
import { formatLkr, withSqFt } from "@/lib/format";
import type { Developer, Project } from "@/types";

/**
 * Homepage Featured Projects card drawn as a price tag: a punched hole, a thick black border with an offset shadow, the photo
 * with the Featured badge, the same facts as the normal listing card (price, developer, location, bedrooms and size), a dashed
 * line, then the developer's logo and name. Owner, 2026-11-28: from a used-car-dealer concept, first on one card, then "add the
 * logo of the developers, add featured badge, also include this type of information… apply to all the featured cards",
 * "delete ask us" and the string line removed. The whole tag is one link to the listing.
 */
export function FeaturedTagCard({ project, placement, developer, basePath = "/projects" }: { project: Project; placement: Placement; developer?: Developer; basePath?: string }) {
  const href = `${basePath}/${project.slug}`;
  const hasBeds = Boolean(project.bedrooms && project.bedrooms !== "-");
  const hasSize = Boolean(project.floorAreaRange && project.floorAreaRange !== "-");
  return (
    <FeaturedTrack placement={placement} projectSlug={project.slug} developer={project.developerSlug} demo={FEATURED_DEMO} className="fp-card fp-tag-wrap">
      <Link href={href} className="fp-tag">
        <span className="fp-tag-hole" aria-hidden="true" />
        <span className="fp-tag-photo">
          {project.heroImage ? (
            <Image src={project.heroImage} alt={`${project.name} in ${project.location}`} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw" className="fp-tag-img" />
          ) : null}
          <span className="fp-tag-badge">Featured</span>
        </span>
        <span className="fp-tag-title">{project.name}</span>
        <span className="fp-tag-price">{project.startingPriceLkr > 0 ? `From ${formatLkr(project.startingPriceLkr)}` : "Contact for pricing"}</span>
        {project.developerName ? <span className="fp-tag-dev">{project.developerName}</span> : null}
        {project.location ? <span className="fp-tag-line">{project.location}</span> : null}
        <span className="fp-tag-facts">
          <span className="fp-tag-fact"><BedDouble aria-hidden="true" />{hasBeds ? `${project.bedrooms} bd` : "—"}</span>
          <span className="fp-tag-fact-divider" aria-hidden="true">|</span>
          <span className="fp-tag-fact"><Ruler aria-hidden="true" />{hasSize ? withSqFt(project.floorAreaRange) : "—"}</span>
        </span>
        <span className="fp-tag-rule" aria-hidden="true" />
        <span className="fp-tag-foot">
          {developer?.logo ? (
            <span className="fp-tag-logo"><Image src={developer.logo} alt={`${developer.name} logo`} fill sizes="40px" className="fp-tag-logo-img" /></span>
          ) : null}
          <span className="fp-tag-foot-name">{project.developerName}</span>
        </span>
      </Link>
    </FeaturedTrack>
  );
}
