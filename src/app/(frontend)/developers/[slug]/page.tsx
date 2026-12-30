import type { Metadata } from "next";
import { ProfileSeoSections } from "@/components/marketplace/profile-seo-sections";
import { buildProfileSeo, profileMeta } from "@/lib/profile-seo";
import { notFound, permanentRedirect } from "next/navigation";
import { DeveloperProfileView } from "@/components/marketplace/developer-profile-view";
import { getFeaturedData } from "@/lib/featured/store";
import { hasSocialIconsPerk, onlyWhatsApp } from "@/lib/featured/engine";
import { getAllDevelopers, getDeveloperBySlug } from "@/lib/developer-store";
import { landToProjectShape } from "@/lib/land-to-project";
import { getAllLands } from "@/lib/land-store";
import { getAllProjects } from "@/lib/project-store";
import { getApprovedReviewsByDeveloperSlug } from "@/lib/review-store";
import { withSocial } from "@/lib/seo";
import { toWhatsAppNumber } from "@/lib/whatsapp";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type DeveloperProfilePageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const developers = await getAllDevelopers();
  return developers.map((developer) => ({ slug: developer.slug }));
}

export async function generateMetadata({ params }: DeveloperProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const developer = await getDeveloperBySlug(slug);

  if (!developer || developer.hiddenFromSite) {
    return {
      title: "Developer Not Found",
      robots: { index: false, follow: false },
    };
  }

  // SEO title / description set in the CMS (SEO tab) win; otherwise the generic profile wording.
  // Default (owner, 2026-11-02): people search developer names (Search Console: "sanken construction", "crystal property group",
  // "john keells properties" were shown hundreds of times), so the title is the name plus what they want to find, and the description
  // carries the real project count.
  const [projectsOfDeveloper, landsOfDeveloper] = await Promise.all([getAllProjects(), getAllLands()]);
  const projectCount = projectsOfDeveloper.filter((project) => project.developerSlug === developer.slug).length;
  const landCount = landsOfDeveloper.filter((land) => land.sellerSlug === developer.slug).length;
  // Title and description come from the shared profile builder (src/lib/profile-seo.ts): our own wording with the real listing count.
  const built = profileMeta("developer", developer, { projects: projectCount, lands: landCount });
  const title = developer.seoTitle?.trim() || built.title;
  const description = developer.seoDescription?.trim() || built.description;
  const canonicalPath = `/developers/${developer.slug}`;

  return withSocial({
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: "profile",
      images: [
        {
          url: developer.logo,
          alt: developer.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [developer.logo],
    },
  });
}

export default async function DeveloperProfilePage({ params }: DeveloperProfilePageProps) {
  const { slug } = await params;
  const developer = await getDeveloperBySlug(slug);
  if (!developer || developer.hiddenFromSite) {
    // Old WhatsApp buttons linked to the bare number, so Google kept "/developers/+94772614428" (Search Console 404 list, 2026-12-30): send it to
    // the developer with that number, or to the developers list when nobody has it any more.
    let typed = slug;
    try { typed = decodeURIComponent(slug); } catch { /* keep it as typed */ }
    if (/^[+\s]*94[\d\s]{9,}$/.test(typed)) {
      const number = toWhatsAppNumber(typed);
      const owner = number ? (await getAllDevelopers()).find((entry) => toWhatsAppNumber(entry.socialLinks?.whatsapp) === number) : undefined;
      permanentRedirect(owner ? `/developers/${owner.slug}` : "/developers");
    }
    return notFound();
  }

  const allProjects = await getAllProjects();
  const allLands = await getAllLands();
  // A developer's raw land parcels (e.g. Bonavista Phase 2) belong on their
  // profile alongside their built projects — reshaped via landToProjectShape
  // (same adapter the /land detail page uses) and marked isLand so
  // ProfileView links to /land/<slug> instead of /projects/<slug>.
  const developerLands = allLands
    .filter((land) => land.sellerType === "developer" && land.sellerSlug === slug)
    .map(landToProjectShape);
  const developerProjects = [...allProjects.filter((p) => p.developerSlug === slug), ...developerLands];
  const reviews = await getApprovedReviewsByDeveloperSlug(slug);

  const allDevelopers = await getAllDevelopers();
  const seo = buildProfileSeo("developer", developer, developerProjects, allDevelopers);

  // Social icons are a paid perk (owner, 2026-12-09); without a package only the WhatsApp button stays.
  const { state: featuredState } = await getFeaturedData();
  const shownDeveloper = hasSocialIconsPerk(featuredState, developer.slug, new Date()) ? developer : { ...developer, socialLinks: onlyWhatsApp(developer.socialLinks) };

  return (
    <div className="developer-page">
      <DeveloperProfileView developer={shownDeveloper} projects={developerProjects} reviews={reviews} />
      <ProfileSeoSections kind="developer" name={developer.name} seo={seo} />
    </div>
  );
}
