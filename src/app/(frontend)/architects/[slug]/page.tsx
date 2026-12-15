import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllArchitects, getArchitectBySlug } from "@/lib/architect-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByEntity } from "@/lib/review-store";
import { pickSimilarListings } from "@/lib/similar-listings";
import { CompanyProfileDetailView } from "@/components/marketplace/company-profile-views";
import { ProfileSeoSections } from "@/components/marketplace/profile-seo-sections";
import { SimilarListingsSection } from "@/components/marketplace/similar-listings";
import { buildProfileSeo, profileMeta } from "@/lib/profile-seo";
import { withSocial } from "@/lib/seo";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type ArchitectPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const architects = await getAllArchitects();
  return architects.map((architect) => ({ slug: architect.slug }));
}

export async function generateMetadata({ params }: ArchitectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const architect = await getArchitectBySlug(slug);
  if (!architect) return { title: "Architect Not Found", robots: { index: false, follow: false } };

  // Title and description come from the shared profile builder (src/lib/profile-seo.ts): our own wording with the real project count.
  const projects = (await getAllProjects()).filter((project) => project.architectSlug === slug);
  const { title, description } = profileMeta("architect", architect, { projects: projects.length });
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
  const seo = buildProfileSeo("architect", architect, projects, await getAllArchitects());

  // Related listings: what is similar to the architect's first project (same area, type and price), never the architect's own projects again.
  const own = new Set(projects.map((project) => project.slug));
  const related = projects.length ? pickSimilarListings(projects[0], allProjects.filter((project) => !own.has(project.slug)), 4) : [];

  return (
    <div className="developer-page">
      <CompanyProfileDetailView company={architect} entityType="architect" entityLabel="Architect" projects={projects} reviews={reviews} />
      <ProfileSeoSections kind="architect" name={architect.name} seo={seo} />
      {related.length ? <SimilarListingsSection listings={related} title={`More new homes like ${projects[0].name}`} /> : null}
    </div>
  );
}
