// The homepage hero slider: at most 3 slides. Order: paid "hero slide" add-ons, then the Elite packages whose hero week it is,
// then (outside the demo) the existing approved rows of the hero_ads table, which this system reuses for the homepage hero.
import { getActiveHeroAds } from "@/lib/hero-ad-store";
import type { HeroAd } from "@/types";
import { MAX_HERO_SLIDES } from "./config";
import { FEATURED_DEMO, FEATURED_ENABLED } from "./demo";
import { activeBookings, eliteHeroPackages, sellingLine } from "./engine";
import { formatLkr } from "@/lib/format";
import { getFeaturedData } from "./store";

// place / price / line: the caption drawn on a paid project slide (owner, 2026-11-29: the slide had 99 views and no clicks as a bare photo).
export type HeroSlide = HeroAd & { sponsored?: boolean; place?: string; price?: string; line?: string };

export async function getHeroSlides(now = new Date()): Promise<HeroSlide[]> {
  if (!FEATURED_ENABLED) return []; // switched off: the homepage keeps loading its hero ads exactly as before
  const { state, projects } = await getFeaturedData();
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const day = now.toISOString().slice(0, 10);
  const slides: HeroSlide[] = [];
  const add = (id: string, developerSlug: string, developerName: string, projectSlug: string | undefined, image: string, headline: string, linkUrl: string) => {
    if (!image || (projectSlug && slides.some((slide) => slide.projectSlug === projectSlug))) return;
    const project = projectSlug ? bySlug.get(projectSlug) : undefined;
    slides.push({
      id, developerSlug, developerName, projectSlug, image, headline, linkUrl, startDate: day, endDate: day, status: "approved", order: slides.length, priceLkr: null, submittedAt: day, sponsored: true,
      place: project?.location || project?.city || undefined,
      price: project && project.startingPriceLkr > 0 ? `From ${formatLkr(project.startingPriceLkr)}` : undefined, // same wording as the listing cards
      line: project ? sellingLine(project, 80) : undefined,
    });
  };

  for (const booking of activeBookings(state, now, "hero-slide")) {
    const project = booking.projectSlug ? bySlug.get(booking.projectSlug) : undefined;
    add(booking.id, booking.developerSlug, project?.developerName ?? booking.developerSlug, booking.projectSlug, booking.creative?.image || project?.heroImage || "", booking.creative?.headline || project?.name || "", booking.creative?.ctaHref || (project ? `/projects/${project.slug}` : "/projects"));
  }
  // Elite hero week: the hero slides through the package's projects (owner, 2026-11-22: "it needs more projects, it needs to slide").
  // Round-robin across the Elite packages on the hero this week, so two developers share the slides fairly; capped by MAX_HERO_SLIDES.
  const elite = eliteHeroPackages(state, now);
  for (let index = 0; index < Math.max(0, ...elite.map((pkg) => pkg.projectSlugs.length)); index += 1) {
    for (const pkg of elite) {
      const project = bySlug.get(pkg.projectSlugs[index] ?? "");
      if (project) add(`elite-${pkg.id}-${project.slug}`, pkg.developerSlug, project.developerName, project.slug, project.heroImage, project.name, `/projects/${project.slug}`);
    }
  }
  // No paid slide booked: return nothing, so the homepage keeps loading its own hero ads exactly as it did before the launch.
  if (!slides.length) return [];
  if (!FEATURED_DEMO) {
    try {
      for (const ad of await getActiveHeroAds(now)) slides.push({ ...ad, sponsored: true });
    } catch {
      // hero_ads unreachable: fall through to the page's own fallback slides
    }
  }
  return slides.slice(0, MAX_HERO_SLIDES);
}
