import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllArchitects, getArchitectBySlug } from "@/lib/architect-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByEntity } from "@/lib/review-store";
import { pickSimilarListings } from "@/lib/similar-listings";
import { CompanyProfileDetailView } from "@/components/marketplace/company-profile-views";
import { SeoAboutBlock } from "@/components/marketplace/seo-about-block";
import { SimilarListingsSection } from "@/components/marketplace/similar-listings";
import { buildBreadcrumbJsonLd, jsonLdScriptProps, withSocial } from "@/lib/seo";
import type { Project } from "@/types";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type ArchitectPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const architects = await getAllArchitects();
  return architects.map((architect) => ({ slug: architect.slug }));
}

// Search Console 2026-12-15: the architect pages had 9 to 17 seconds of engagement (a name, a Request info button and one card).
// The page now says, in plain text, what is actually known: the projects the architect is credited on, where they are and who builds them.
// Nothing here is invented; with no linked project the text says so.
function projectLine(project: Project) {
  const place = [project.city, project.district].filter((part, index, all) => part && all.indexOf(part) === index).join(", ");
  return `${project.name}${place ? ` (${place})` : ""}`;
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function clip(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  if (stop > 80) return cut.slice(0, stop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
}

export async function generateMetadata({ params }: ArchitectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const architect = await getArchitectBySlug(slug);
  if (!architect) return { title: "Architect Not Found", robots: { index: false, follow: false } };

  const projects = (await getAllProjects()).filter((project) => project.architectSlug === slug);
  // The layout adds " | LankaNewHomes": keep the whole title near 60 characters, so long firm names get the short form.
  const countTitle = `${architect.name}, Architect: ${projects.length} New ${projects.length === 1 ? "Project" : "Projects"}`;
  const title = !projects.length ? `${architect.name} Architect Profile` : countTitle.length <= 48 ? countTitle : `${architect.name}: Projects`;
  const generated = projects.length
    ? `${architect.name} is the architect of ${joinNames(projects.slice(0, 3).map((project) => project.name))}. See photos, floor plans and prices, and send an enquiry on LankaNewHomes.`
    : `${architect.name}, architect profile on LankaNewHomes. See the new homes and land for sale across Sri Lanka.`;
  const description = architect.description?.trim() ? clip(architect.description) : generated;
  return withSocial({
    title,
    description,
    alternates: { canonical: `/architects/${architect.slug}` },
    openGraph: { title, description, url: `/architects/${architect.slug}`, type: "profile", images: [{ url: architect.logo, alt: architect.name }] },
  });
}

export default async function ArchitectPage({ params }: ArchitectPageProps) {
  const { slug } = await params;
  const architect = await getArchitectBySlug(slug);
  if (!architect) return notFound();

  const allProjects = await getAllProjects();
  const projects = allProjects.filter((project) => project.architectSlug === slug);
  const reviews = await getApprovedReviewsByEntity("architect", slug);

  // Related listings: what is similar to the architect's first project (same area, type and price), never the architect's own projects again.
  const own = new Set(projects.map((project) => project.slug));
  const related = projects.length ? pickSimilarListings(projects[0], allProjects.filter((project) => !own.has(project.slug)), 4) : [];

  const developers = [...new Map(projects.filter((project) => project.developerSlug && project.developerName).map((project) => [project.developerSlug, project.developerName])).entries()];
  const description = architect.description?.trim();
  const paragraphs: string[] = [];
  if (description) paragraphs.push(description);
  if (projects.length) {
    paragraphs.push(
      `${architect.name} is credited as the architect of ${projects.length === 1 ? "one project" : `${projects.length} projects`} on LankaNewHomes: ${joinNames(projects.slice(0, 8).map(projectLine))}. Open a project to see its photos, floor plans, amenities, status and starting price.`,
    );
    if (developers.length) {
      paragraphs.push(
        `The developer${developers.length === 1 ? "" : "s"} building ${developers.length === 1 ? "it" : "them"}: ${developers.map(([developerSlug, developerName]) => `[${developerName}](/developers/${developerSlug})`).join(", ")}. Use Request info on this page to ask about ${projects[0].name}; your message goes straight to the developer, with no agent in between.`,
      );
    }
  } else {
    paragraphs.push(`${description ? "No project on LankaNewHomes lists them as its main architect yet." : `${architect.name} is listed in the architect directory, but no project on LankaNewHomes names them as its architect yet.`} Browse [new homes for sale in Sri Lanka](/projects) or see the [other architects](/architects) behind the projects listed here.`);
  }
  paragraphs.push("Looking at the buildings an architect has already designed is one of the most useful ways to judge a new development before you reserve a home. See all [architects](/architects) and [developers](/developers) on LankaNewHomes.");

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { label: "Home", href: "/" },
    { label: "Architects", href: "/architects" },
    { label: architect.name },
  ]);

  return (
    <div className="developer-page">
      <script {...jsonLdScriptProps(breadcrumbJsonLd)} />
      <CompanyProfileDetailView company={architect} entityType="architect" entityLabel="Architect" projects={projects} reviews={reviews} />
      <SeoAboutBlock title={`About ${architect.name}.`} paragraphs={paragraphs} />
      {related.length ? <SimilarListingsSection listings={related} title={`More new homes like ${projects[0].name}`} /> : null}
    </div>
  );
}
