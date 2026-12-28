import Link from "next/link";
import { Fragment } from "react";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, jsonLdScriptProps } from "@/lib/seo";
import type { Guide } from "@/lib/guides";
import type { Project } from "@/types";
import { ListingGridCard } from "@/components/marketplace/listing-page";
import { FeaturedSlot } from "@/components/featured/featured-slot";
import { GUIDE_TOPICS } from "@/lib/featured/guide-topics";

const PAGE_LABELS: Record<string, string> = {
  "/projects": "All New Projects",
  "/projects/pre-construction": "Pre-Construction",
  "/projects/colombo": "Colombo",
  "/projects/luxury": "Luxury Projects",
  "/projects/branded-residences": "Branded Residences",
  "/projects/villas": "Villas",
  "/projects/beachfront": "Beachfront",
  "/projects/serviced-apartments": "Serviced Apartments",
  "/projects/port-city-colombo": "Port City Colombo",
  "/guides/foreigners-buying-property": "Foreign Buyer Guide",
  "/guides/investment-property": "Investment Property Guide",
  "/guides/golden-visa": "Golden Visa Guide",
  "/guides/apartment-prices-in-colombo": "Apartment Prices in Colombo",
  "/guides/house-prices-in-sri-lanka": "House Prices in Sri Lanka",
  "/guides/buy-land-in-sri-lanka": "Buying Land in Sri Lanka",
  "/land": "Land for Sale",
  "/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad": "Retiring in Sri Lanka",
  "/blog/buying-land-in-sri-lanka-with-a-foreign-passport": "Land with a Foreign Passport",
  "/blog/best-places-to-buy-a-holiday-home-in-sri-lanka": "Holiday Home in Sri Lanka",
  "/blog/buy-property-in-sri-lanka-from-overseas": "Buying from Overseas",
  "/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka": "10 Mistakes Buyers Abroad Make",
  "/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka": "Retirement Home Checklist",
  "/blog/managing-your-sri-lanka-home-from-abroad": "Managing Your Home from Abroad",
  "/blog/buy-new-or-build-your-own-home-in-sri-lanka": "Buy New or Build Your Own?",
  "/blog/how-to-avoid-land-fraud-in-sri-lanka": "How to Avoid Land Fraud",
  "/projects/houses-for-sale-in-colombo": "Houses in Colombo",
  "/projects/cheap-apartments-for-sale-in-colombo": "Cheap Apartments in Colombo",
  "/projects/luxury-apartments-for-sale-in-colombo": "Luxury Apartments in Colombo",
  "/projects/cinnamon-life-apartments": "The Residences at Cinnamon Life",
};

export async function GuidePageShell({ guide, lands }: { guide: Guide; lands?: Project[] }) {
  const topic = GUIDE_TOPICS[guide.slug] ?? { context: {} };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(guide.breadcrumbs);
  const faqJsonLd = buildFaqJsonLd(guide.faqs);

  const TINTS = ["gray", "cream", "lilac"] as const;

  // Owner, 2026-10-02: "also this" (/guides/golden-visa and the other guide
  // pages) after redesigning /guides — same contained-box system as /guides,
  // /about and /press (docs/design.md "Page section style: contained
  // boxes"). Copy still comes from src/lib/guides.ts; no eyebrow label.
  return (
    <article className="fdv-page guides-page guide-detail">
      <script {...jsonLdScriptProps(breadcrumbJsonLd)} />
      {guide.faqs.length > 0 ? <script {...jsonLdScriptProps(faqJsonLd)} /> : null}

      <section className="fdv-hero fdv-hero--split" aria-label={guide.h1}>
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">{guide.h1}</h1>
            <p className="fdv-hero-sub">{guide.intro}</p>
            <div className="fdv-hero-ctas">
              <Link href="/projects" className="fdv-cta-final-button">Browse new homes</Link>
              <Link href="/guides" className="fdv-cta-secondary fdv-hero-explore-link">All guides</Link>
            </div>
          </div>

          <div className="about-hero-panel">
            <ol className="guides-hero-list" aria-label="In this guide">
              {guide.sections.map((section, index) => (
                <li key={section.heading}>
                  <a href={`#section-${index + 1}`}>
                    <span className="guides-hero-num">{index + 1}</span>
                    <span>{section.heading}</span>
                  </a>
                </li>
              ))}
              {guide.faqs.length > 0 ? (
                <li>
                  <a href="#faq">
                    <span className="guides-hero-num">?</span>
                    <span>Frequently asked questions</span>
                  </a>
                </li>
              ) : null}
            </ol>
          </div>
        </div>
      </section>

      {guide.sections.map((section, index) => (
        <Fragment key={section.heading}>
        {/* Paid placement: featured projects matched to the guide's topic, after the second section. */}
        {index === 2 ? <FeaturedSlot placement="guide-inline" context={{ ...topic.context, limit: 3 }} fallbackContexts={(topic.fallbacks ?? []).map((fallback) => ({ ...fallback, limit: 3 }))} /> : null}
        <section
          className={`fdv-box fdv-box--${TINTS[index % TINTS.length]}`}
          id={`section-${index + 1}`}
          aria-label={section.heading}
        >
          <div className="wdx-section-head" data-reveal>
            <h2>{section.heading}</h2>
          </div>
          <div className="fdv-box-card guide-detail-card" data-reveal>
            <p>{section.body}</p>
          </div>
        </section>
        </Fragment>
      ))}
      {guide.sections.length <= 2 ? <FeaturedSlot placement="guide-inline" context={{ ...topic.context, limit: 3 }} fallbackContexts={(topic.fallbacks ?? []).map((fallback) => ({ ...fallback, limit: 3 }))} /> : null}

      {lands && lands.length > 0 ? (
        <section className="new-listings-section land-listings-section" id="land-listings" aria-label="Land for sale in Sri Lanka">
          <div className="featured-listings-head">
            <h2>Land for Sale in Sri Lanka</h2>
            <p className="featured-listings-subhead">Plots listed by developers and landowners, with size in perches and price.</p>
          </div>
          <div className="featured-listings-shell">
            <div className="home-card-grid featured-listings-grid">
              {lands.map((land) => (
                <ListingGridCard key={`land-${land.slug}`} project={land} basePath="/land" />
              ))}
            </div>
            <div className="featured-listings-footer new-listings-footer">
              <Link href="/land" className="featured-listings-button">View all land listings</Link>
            </div>
          </div>
        </section>
      ) : null}

      {guide.faqs.length > 0 ? (
        <section className="fdv-box fdv-box--sage" id="faq" aria-label="Frequently asked questions">
          <div className="wdx-section-head" data-reveal>
            <h2>Frequently asked questions.</h2>
          </div>
          <div className="guide-detail-faqs" data-reveal>
            {guide.faqs.map((faq) => (
              <details key={faq.question} className="fdv-box-card guide-detail-faq">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {guide.relatedPaths.length > 0 ? (
        <section className="fdv-box fdv-box--gray" id="related" aria-label="Related pages">
          <div className="wdx-section-head" data-reveal>
            <h2>Keep exploring.</h2>
            <p>Related guides and the homes they point to.</p>
          </div>
          <ul className="about-areas" data-reveal>
            {guide.relatedPaths.map((path) => (
              <li key={path}>
                <Link href={path}>{PAGE_LABELS[path] ?? path}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <FeaturedSlot placement="guide-end" context={{ ...topic.context, limit: 3 }} fallbackContexts={(topic.fallbacks ?? []).map((fallback) => ({ ...fallback, limit: 3 }))} />

      <section className="fdv-box fdv-box--dark guide-detail-note" aria-label="Before you decide">
        <h2>Before you decide.</h2>
        <p>
          This guide is a starting point, not legal advice. Rules on ownership, taxes and residency can change, so
          confirm the current position with a qualified lawyer or the relevant authority before you commit to a
          purchase.
        </p>
      </section>
    </article>
  );
}
