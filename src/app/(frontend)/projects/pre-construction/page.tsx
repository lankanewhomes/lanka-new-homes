import type { Metadata } from "next";
import { getAllProjects } from "@/lib/project-store";
import { ProjectListingShell } from "@/components/marketplace/listing-shell";
import { PreConstructionGuide } from "@/components/marketplace/pre-construction-guide";
import { projectCategories, buildCategoryMetadata } from "@/lib/listing-categories";

const category = projectCategories["pre-construction"];

// Owner request 2026-12-15: the description carries the live number of projects, payment plans and launch prices.
export async function generateMetadata(): Promise<Metadata> {
  const count = (await getAllProjects()).filter(category.filter).length;
  const lead = count > 0 ? `${count} pre-construction and off-plan ${count === 1 ? "project" : "projects"}` : "Pre-construction and off-plan projects";
  const metadata = buildCategoryMetadata({ ...category, metaDescription: `${lead} in Sri Lanka: launch prices, payment plans, floor plans and developer details where published. Reserve early.` });
  return metadata;
}

export default async function PreConstructionPage() {
  const projects = (await getAllProjects()).filter(category.filter);

  return (
    <ProjectListingShell
      breadcrumbs={category.breadcrumbs}
      h1={category.h1}
      intro={category.intro}
      about={category.about}
      projects={projects}
      relatedPaths={category.relatedPaths}
      bottomSlot={<PreConstructionGuide count={projects.length} />}
    />
  );
}
