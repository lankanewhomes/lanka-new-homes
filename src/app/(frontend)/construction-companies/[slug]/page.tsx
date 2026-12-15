import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllConstructionCompanies, getConstructionCompanyBySlug } from "@/lib/construction-company-store";
import { landToProjectShape } from "@/lib/land-to-project";
import { getAllLands } from "@/lib/land-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByEntity } from "@/lib/review-store";
import { CompanyProfileDetailView } from "@/components/marketplace/company-profile-views";
import { ProfileSeoSections } from "@/components/marketplace/profile-seo-sections";
import { buildProfileSeo, profileMeta } from "@/lib/profile-seo";
import { withSocial } from "@/lib/seo";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type ConstructionCompanyPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const companies = await getAllConstructionCompanies();
  return companies.map((company) => ({ slug: company.slug }));
}

export async function generateMetadata({ params }: ConstructionCompanyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await getConstructionCompanyBySlug(slug);
  if (!company) return { title: "Construction Company Not Found", robots: { index: false, follow: false } };

  // Title and description come from the shared profile builder (src/lib/profile-seo.ts): our own wording, not the company's own text.
  const [allProjects, allLands] = await Promise.all([getAllProjects(), getAllLands()]);
  const { title, description } = profileMeta("construction-company", company, {
    projects: allProjects.filter((project) => project.additionalBuilderSlugs?.includes(slug)).length,
    lands: allLands.filter((land) => land.sellerType === "construction_company" && land.sellerSlug === slug).length,
  });
  return withSocial({
    title,
    description,
    alternates: { canonical: `/construction-companies/${company.slug}` },
    openGraph: { title, description, url: `/construction-companies/${company.slug}`, type: "profile", images: [{ url: company.logo, alt: company.name }] },
  });
}

export default async function ConstructionCompanyPage({ params }: ConstructionCompanyPageProps) {
  const { slug } = await params;
  const company = await getConstructionCompanyBySlug(slug);
  if (!company) return notFound();

  const allProjects = await getAllProjects();
  const allLands = await getAllLands();
  // Land sold directly by this construction company (sellerType
  // "construction_company") — same reasoning as the developer profile
  // page's equivalent merge.
  const companyLands = allLands
    .filter((land) => land.sellerType === "construction_company" && land.sellerSlug === slug)
    .map(landToProjectShape);
  const projects = [...allProjects.filter((project) => project.additionalBuilderSlugs?.includes(slug)), ...companyLands];
  const reviews = await getApprovedReviewsByEntity("construction-company", slug);
  const seo = buildProfileSeo("construction-company", company, projects, await getAllConstructionCompanies());

  return (
    <div className="developer-page">
      <CompanyProfileDetailView company={company} entityType="construction-company" entityLabel="Construction Company" projects={projects} reviews={reviews} />
      <ProfileSeoSections kind="construction-company" name={company.name} seo={seo} />
    </div>
  );
}
