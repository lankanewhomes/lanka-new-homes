import type { Metadata } from "next";
import { Download } from "lucide-react";
import { SeoAboutBlock } from "@/components/marketplace/seo-about-block";
import { getAllProjects } from "@/lib/project-store";
import { getAllLands } from "@/lib/land-store";
import { getAllDevelopers } from "@/lib/developer-store";
import { getAllNeighborhoods } from "@/lib/neighborhood-store";
import { withSocial } from "@/lib/seo";

export const metadata: Metadata = withSocial({
  title: "Press & Media – Brand Assets and Enquiries",
  description: "Media inquiries and brand assets for LankaNewHomes, Sri Lanka's marketplace for new homes and developer-led land projects.",
  alternates: { canonical: "/press" },
}, { path: "/press" });

// Owner, 2026-09-29: "also create a press pae" / "create it like this"
// (a Planned.com-style press page: hero, Media inquiries, Brand kit, "As
// seen in"). We only build the parts that are real: a real contact address
// (the same support@lankanewhomes.com used on /contact) and the two real
// logo files this repo actually has. Owner, 2026-11-01: "update the logo and everything", so the kit now serves the current
// lowercase two-line logo (public/brand/lankanewhomes-logo*.png, the one in the header, footer and emails) instead of the old
// 7 Sep SVG wordmarks. No "As
// seen in" section — LankaNewHomes has no real press coverage to show yet,
// and inventing outlet logos/quotes would be fabricating credibility that
// doesn't exist. Add that section once there's real coverage to list.
const BRAND_ASSETS = [
  { label: "Logo — black", href: "/brand/lankanewhomes-logo.png", cardClassName: "press-asset-preview-light press-asset-preview-logo" },
  { label: "Logo — white", href: "/brand/lankanewhomes-logo-white.png", cardClassName: "press-asset-preview-dark press-asset-preview-logo" },
  { label: "Favicon", href: "/brand/lankanewhomes-favicon.png", cardClassName: "press-asset-preview-light press-asset-preview-icon" },
] as const;

// Owner, 2026-12-06: add the brand sheet to the press page, "only what is
// necessary". Press only needs the basics to write about us correctly: the
// name, tagline, colours, typeface and official links. Badges and social
// post layouts stay internal (brand sheet on the design canvas).
const BRAND_COLOURS = [
  { name: "Ink", hex: "#1C1C20" },
  { name: "Orange", hex: "#F47B36" },
  { name: "Stone", hex: "#F1F0EC" },
  { name: "White", hex: "#FFFFFF" },
] as const;

const OFFICIAL_LINKS = [
  { label: "lankanewhomes.com", href: "https://lankanewhomes.com" },
  { label: "Instagram @lankanewhomes", href: "https://www.instagram.com/lankanewhomes/" },
  { label: "TikTok @lankanewhomes", href: "https://www.tiktok.com/@lankanewhomes" },
  { label: "facebook.com/lankanewhomes", href: "https://www.facebook.com/lankanewhomes" },
  { label: "LinkedIn LankaNewHomes", href: "https://www.linkedin.com/company/144207855/" },
] as const;

export default async function PressPage() {
  const [projects, lands, developers, neighborhoods] = await Promise.all([
    getAllProjects(),
    getAllLands(),
    getAllDevelopers(),
    getAllNeighborhoods(),
  ]);
  const facts = [
    { label: "Live projects", value: projects.length },
    { label: "Land projects", value: lands.length },
    // Same counts as the home stats: plots listed one by one plus developer-published plot counts, and every floor plan.
    { label: "Land plots", value: lands.reduce((total, land) => total + ((land.plots ?? []).length || land.plotCount || 0), 0) },
    { label: "Floor plans", value: projects.reduce((total, project) => total + (project.floorPlans?.length ?? 0), 0) },
    { label: "Developers & builders", value: developers.length },
    { label: "Areas covered", value: neighborhoods.length },
  ];

  return (
    <div className="fdv-page press-page">
      {/* Owner, 2026-09-30: "redesign the press page like about us page" —
          same contained-box system as /about and /for-developers
          (docs/design.md "Page section style: contained boxes"). Media
          inquiries stay in the hero (owner, 2026-09-30: "this can be in the
          hero section"). */}
      <section className="fdv-hero fdv-hero--split" aria-label="Press">
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">Press &amp; media.</h1>
            <p className="fdv-hero-sub">
              Media inquiries and brand assets for LankaNewHomes, Sri Lanka&apos;s marketplace for new homes and
              developer-led land projects.
            </p>
          </div>
          <div className="about-hero-panel">
            <div className="press-contact-card press-hero-contact">
              <p>For all press and media inquiries, please contact:</p>
              <a href="mailto:support@lankanewhomes.com" className="press-contact-email">support@lankanewhomes.com</a>
            </div>
          </div>
        </div>
      </section>

      {/* New boilerplate box — the same description this site already
          publishes (About page / site metadata), nothing invented. */}
      <section className="fdv-box fdv-box--gray" id="about" aria-label="About LankaNewHomes">
        <div className="wdx-section-head" data-reveal>
          <h2>About LankaNewHomes.</h2>
          <p>A short description for press use.</p>
        </div>
        <div className="fdv-box-card press-boilerplate" data-reveal>
          <p>
            LankaNewHomes is Sri Lanka&apos;s marketplace for new homes, developments, and developer-led land
            projects — connecting buyers directly with developers and builders across the island. Every project is
            free to list, enquiries go straight to the project&apos;s own team, and each listing carries real
            photography, floor plans and pricing.
          </p>
        </div>
      </section>

      {/* Owner, 2026-09-30: "any section you need to add" — live counts, the
          same real figures /about shows (never estimated). */}
      <section className="fdv-box fdv-box--sage" id="facts" aria-label="Key facts">
        <div className="wdx-section-head" data-reveal>
          <h2>Key facts.</h2>
          <p>LankaNewHomes by the numbers, counted live from the platform.</p>
        </div>
        <div className="fdv-box-grid fdv-box-grid--3" data-reveal>
          {facts.map((fact) => (
            <div className="fdv-box-card press-fact" key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="fdv-box fdv-box--cream" id="brand-kit" aria-label="Brand kit">
        <div className="wdx-section-head" data-reveal>
          <h2>Brand kit.</h2>
          <p>The LankaNewHomes logo in black and white, and the favicon, as PNG files for press and media use.</p>
        </div>
        <div className="press-assets-grid" data-reveal>
          {BRAND_ASSETS.map((asset) => (
            <a key={asset.href} href={asset.href} download className="press-asset-card">
              <span className={`press-asset-preview ${asset.cardClassName}`}>
                {/* Static SVGs already in /public — a plain <img>, same as
                    any other <link rel="icon"> style asset, needs no
                    next/image optimisation. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset.href} alt={asset.label} />
              </span>
              <span className="press-asset-label">
                {asset.label}
                <Download size={16} strokeWidth={2} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="fdv-box fdv-box--glance" id="brand-guidelines" aria-label="Brand guidelines">
        <div className="wdx-section-head" data-reveal>
          <h2>Brand at a glance.</h2>
          <p>How to write our name, and the colours, typeface and links to use.</p>
        </div>
        <div className="fdv-box-grid fdv-box-grid--3" data-reveal>
          <div className="fdv-box-card press-brand-card">
            <span className="press-brand-label">Name</span>
            <strong className="press-brand-name">LankaNewHomes</strong>
            <p>One word, capital L, N and H. Not &ldquo;Lanka New Homes&rdquo;.</p>
            <span className="press-brand-label">Tagline</span>
            <p>Discover new homes and land for sale across Sri Lanka, all in one place.</p>
          </div>
          <div className="fdv-box-card press-brand-card">
            <span className="press-brand-label">Colours</span>
            <ul className="press-brand-swatches">
              {BRAND_COLOURS.map((colour) => (
                <li key={colour.hex}>
                  <span className="press-brand-swatch" style={{ background: colour.hex }} aria-hidden="true" />
                  <span>{colour.name}</span>
                  <code>{colour.hex}</code>
                </li>
              ))}
            </ul>
            <span className="press-brand-label">Typeface</span>
            <p>Archivo (free on Google Fonts)</p>
          </div>
          <div className="fdv-box-card press-brand-card">
            <span className="press-brand-label">Official links</span>
            <ul className="press-brand-links">
              {OFFICIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                </li>
              ))}
            </ul>
            <p>Write the web address in lowercase, without &ldquo;www&rdquo; or &ldquo;https://&rdquo;.</p>
          </div>
        </div>
      </section>

      <SeoAboutBlock
        title="Using the LankaNewHomes name and logo"
        paragraphs={[
          "Journalists, partners and developers are welcome to use the LankaNewHomes logo files above when writing about the company or a listing. Please use the logo as supplied: black on light backgrounds, white on dark, with clear space around it the height of the “n”, and never narrower than 72 px. Do not retype, stretch or recolour it, and do not use older versions of the logo.",
          "For interviews, data requests or comment on the Sri Lankan new-home market, use the contact page and tell us your outlet, your deadline and what you are working on. We aim to reply to media enquiries promptly.",
        ]}
      />
    </div>
  );
}
