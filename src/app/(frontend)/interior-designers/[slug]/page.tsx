import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllInteriorDesigners, getInteriorDesignerBySlug } from "@/lib/interior-designer-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByEntity } from "@/lib/review-store";
import { CompanyProfileDetailView } from "@/components/marketplace/company-profile-views";
import { buildBreadcrumbJsonLd, clipDescription, jsonLdScriptProps, withSocial } from "@/lib/seo";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type InteriorDesignerPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const designers = await getAllInteriorDesigners();
  return designers.map((designer) => ({ slug: designer.slug }));
}

export async function generateMetadata({ params }: InteriorDesignerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const designer = await getInteriorDesignerBySlug(slug);
  if (!designer) return { title: "Interior Designer Not Found", robots: { index: false, follow: false } };

  const title = `${designer.name} Interior Designer Profile`;
  return withSocial({
    title,
    description: clipDescription(designer.description),
    alternates: { canonical: `/interior-designers/${designer.slug}` },
    openGraph: { title, description: clipDescription(designer.description), url: `/interior-designers/${designer.slug}`, type: "profile", images: [{ url: designer.logo, alt: designer.name }] },
  });
}

export default async function InteriorDesignerPage({ params }: InteriorDesignerPageProps) {
  const { slug } = await params;
  const designer = await getInteriorDesignerBySlug(slug);
  if (!designer) return notFound();

  const allProjects = await getAllProjects();
  const projects = allProjects.filter((project) => project.interiorDesignerSlug === slug);
  const reviews = await getApprovedReviewsByEntity("interior-designer", slug);

  return (
    <div className="developer-page">
      <script {...jsonLdScriptProps(buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Interior Designers", href: "/interior-designers" }, { label: designer.name }]))} />
      <CompanyProfileDetailView company={designer} entityType="interior-designer" entityLabel="Interior Designer" projects={projects} reviews={reviews} />
    </div>
  );
}
