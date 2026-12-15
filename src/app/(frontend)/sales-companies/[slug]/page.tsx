import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSalesCompanies, getSalesCompanyBySlug } from "@/lib/sales-company-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByEntity } from "@/lib/review-store";
import { CompanyProfileDetailView } from "@/components/marketplace/company-profile-views";
import { buildBreadcrumbJsonLd, clipDescription, jsonLdScriptProps, withSocial } from "@/lib/seo";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type SalesCompanyPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const companies = await getAllSalesCompanies();
  return companies.map((company) => ({ slug: company.slug }));
}

export async function generateMetadata({ params }: SalesCompanyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await getSalesCompanyBySlug(slug);
  if (!company) return { title: "Sales Company Not Found", robots: { index: false, follow: false } };

  const title = `${company.name} Sales Company Profile`;
  return withSocial({
    title,
    description: clipDescription(company.description),
    alternates: { canonical: `/sales-companies/${company.slug}` },
    openGraph: { title, description: clipDescription(company.description), url: `/sales-companies/${company.slug}`, type: "profile", images: [{ url: company.logo, alt: company.name }] },
  });
}

export default async function SalesCompanyPage({ params }: SalesCompanyPageProps) {
  const { slug } = await params;
  const company = await getSalesCompanyBySlug(slug);
  if (!company) return notFound();

  const allProjects = await getAllProjects();
  const projects = allProjects.filter((project) => project.salesCompanySlug === slug);
  const reviews = await getApprovedReviewsByEntity("sales-company", slug);

  return (
    <div className="developer-page">
      <script {...jsonLdScriptProps(buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Sales Companies", href: "/sales-companies" }, { label: company.name }]))} />
      <CompanyProfileDetailView company={company} entityType="sales-company" entityLabel="Sales Company" projects={projects} reviews={reviews} />
    </div>
  );
}
