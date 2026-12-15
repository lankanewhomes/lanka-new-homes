"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronDown, Heart, MessageCircle, Star, X, Zap } from "lucide-react";
import { FEATURED_LABEL, FEATURED_TOOLTIP, VERIFIED_DEVELOPER_LABEL, VERIFIED_DEVELOPER_TOOLTIP } from "@/lib/developer-badges";
import type { CoDeveloperEntry, CompanyProfile, Developer, ProfileEntityType, Project, Review } from "@/types";
import { formatOfficeHours } from "@/lib/format";
import { whatsappChatHref } from "@/lib/whatsapp";
import { openWhatsAppCapture } from "@/components/marketplace/whatsapp-capture";
import { getPackage, isPaidPackageTier } from "@/lib/packages";
import { RequestInfoDialog, SOCIAL_ICON } from "@/components/marketplace/components";
import { ListingGridCard } from "@/components/marketplace/listing-page";
import { useSavedProfile } from "@/lib/use-saved-profile";
import { isInternalBrowser } from "@/lib/internal-traffic";
import { getStoredUtmParams, getTrafficSource, trackEvent } from "@/lib/ga4";
import { getSessionId } from "@/components/marketplace/view-tracker";
import { trackEvent as trackMetaEvent } from "@/lib/metaPixel";
import { useListingT } from "@/lib/i18n/use-listing-t";
import { Button } from "@/components/ui/button";

type Tab = "projects" | "lands" | "reviews" | "awards" | "press";

// Recent first: the newest year in the award's year text ("2025 & 2026" → 2026); undated ones go last.
function awardYear(year: string | null | undefined): number {
  const years = (year ?? "").match(/\d{4}/g)?.map(Number) ?? [];
  return years.length ? Math.max(...years) : 0;
}

// Counts a tap on the WhatsApp icon of a developer's profile page (owner, 2026-11-04): a profile-page click on the developer's first listing
// (source page "developer-profile") plus a GA4 event. The owner's own clicks are never counted.
function logProfileWhatsAppClick(slug: string, entityType: ProfileEntityType) {
  if (isInternalBrowser()) return;
  trackEvent("click_whatsapp_profile", { profile_slug: slug, profile_type: entityType, ...(entityType === "developer" ? { developer_slug: slug } : {}) });
  if (entityType !== "developer") return;
  fetch("/api/events/whatsapp-click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ developerSlug: slug, sessionId: getSessionId(), trafficSource: getTrafficSource(), utm: getStoredUtmParams() }),
    keepalive: true,
  }).catch(() => {});
}

const LIST_PAGE_SIZE = 24;
// Owner, 2026-10-24: every developer and company shows its projects and lands as photo cards, four per row on desktop (one on phones, see
// .developer-profile-cards). 24 per page is a multiple of four, so the last row is always full.

// The fields the profile page actually renders — satisfied by both Developer
// and CompanyProfile, so one view serves all six directories.
export type ProfileEntity = Pick<Developer, "slug" | "name" | "logo" | "location"> &
  Partial<Pick<Developer, "website" | "phone" | "officeHours" | "socialLinks" | "awards" | "pressMentions">> & {
    coDevelopers?: CoDeveloperEntry[];
  };

// One profile page for developers AND the partner directories (marketing/
// sales companies, architects, interior designers, construction companies):
// sidebar (logo, name, role, rating, Write a review, Follow, contact,
// socials, hours), then Projects / Reviews / Awards / Press tabs. Until
// 2026-09-08 the company pages had a cut-down copy without reviews or
// follow; keeping a single component is what stops them drifting apart again.
export function ProfileView({
  entity,
  entityType,
  entityLabel,
  projects,
  reviews = [],
}: {
  entity: ProfileEntity | Developer | CompanyProfile;
  entityType: ProfileEntityType;
  entityLabel: string;
  projects: Project[];
  reviews?: Review[];
}) {
  // A developer with only land parcels (e.g. Gangani Land Sales) opens on the Lands tab.
  // Meta Pixel: a developer or construction company page was opened (once per page load or move inside the site).
  // The owner's own browser has no pixel, so nothing is sent for it.
  useEffect(() => {
    const category = entityType === "developer" ? "developer" : entityType === "construction-company" ? "construction_company" : null;
    if (category) trackMetaEvent("ViewContent", { content_name: entity.slug, content_category: category });
  }, [entity.slug, entityType]);
  const [tab, setTab] = useState<Tab>(projects.length > 0 && projects.every((project) => project.isLand) ? "lands" : "projects");
  const { saved: following, toggle: toggleFollow } = useSavedProfile(entityType, entity.slug);
  const { t } = useListingT();
  const [locationFilter, setLocationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [shown, setShown] = useState(LIST_PAGE_SIZE);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [spotlightContactOpen, setSpotlightContactOpen] = useState(false);
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const formattedOfficeHours = formatOfficeHours(entity.officeHours);
  // Counters the company prints on its own site, shown exactly as printed ("100+"); blank ones drop out.
  const siteStats = "siteStats" in entity ? entity.siteStats : undefined;
  const siteStatRows = [
    { label: "Completed projects", value: siteStats?.completed },
    { label: "Ongoing projects", value: siteStats?.ongoing },
    { label: "Sold-out projects", value: siteStats?.soldOut },
    { label: "Years of experience", value: siteStats?.years },
    // The year the company says it was founded (already on its profile), when it publishes no "years" counter.
    { label: "Established", value: !siteStats?.years && "establishedYear" in entity && entity.establishedYear ? String(entity.establishedYear) : undefined },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value && String(row.value).trim()));
  // Owner (2026-10-16): developer profiles do not link to the developer's own site, except Maison Ceylon.
  const websiteLink = entityType === "developer" && entity.slug !== "maison-ceylon" ? undefined : entity.website;
  const coDevelopers = ((entity as ProfileEntity).coDevelopers ?? []).filter((entry) => entry.name);
  // WhatsApp is a button (a lead), never an icon; the icons are the other social links (paid developers only, see the developer page).
  const socialEntries = Object.entries(entity.socialLinks ?? {}).filter(([platform, url]) => platform !== "whatsapp" && Boolean(url)) as [string, string][];
  const whatsappHref = whatsappChatHref(entity.socialLinks?.whatsapp, `Hi, I found ${entity.name} on LankaNewHomes. Could you send me more details?`);
  const followLabel = entityType === "developer" ? "Follow developer" : "Follow";

  // Built projects and land parcels are listed on separate tabs when a developer has both (owner, 2026-10-01).
  const landProjects = useMemo(() => projects.filter((project) => project.isLand), [projects]);
  const homeProjects = useMemo(() => projects.filter((project) => !project.isLand), [projects]);
  const hasLandsTab = landProjects.length > 0;
  const hasProjectsTab = homeProjects.length > 0 || !hasLandsTab;
  const listProjects = tab === "lands" ? landProjects : hasLandsTab ? homeProjects : projects;

  const locations = useMemo(() => Array.from(new Set(listProjects.map((project) => project.location))).sort(), [listProjects]);

  // Status chips (Now Selling, Under Construction, ...) count what is left after the location filter, so the numbers always match the cards.
  const byLocation = locationFilter === "all" ? listProjects : listProjects.filter((project) => project.location === locationFilter);
  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of byLocation) counts.set(project.status, (counts.get(project.status) ?? 0) + 1);
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [byLocation]);
  const filteredProjects = statusFilter === "all" ? byLocation : byLocation.filter((project) => project.status === statusFilter);
  const visibleProjects = filteredProjects.slice(0, shown);
  const sortedAwards = useMemo(
    () => [...(entity.awards ?? [])].sort((a, b) => awardYear(b.year) - awardYear(a.year)),
    [entity.awards],
  );

  const averageRating = reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  // "Upgraded developer page" — Developer Pro/Campaign's own placement perk
  // (owner's 2026-09-24 build note item, "the actual homepage/company-page
  // feature itself, not just the entitlement flag"). Only developers (not
  // the partner directories) carry a `plan`, so this is entityType-gated;
  // "plan" in entity narrows the union at runtime for the same reason.
  // Banner image reuses the SAME representative-project convention as the
  // homepage hero-slide auto-creation (hooks/sync-developer-plan.ts) —
  // the developer's first Featured project, falling back to their first
  // project at all — rather than a brand-new "banner image" field, so this
  // needed no new CMS data entry to ship. Never invents an image: no
  // spotlight banner renders at all if that project has no heroImage.
  // TEMPORARY preview override: `prime-lands` is forced on so the owner can
  // see the banner live (2026-09-26) — no developer is on Developer Pro/
  // Campaign yet. Remove it once a real paid developer exists.
  const isSpotlightDeveloper = entity.slug === "prime-lands" || (entityType === "developer" && "plan" in entity && getPackage((entity as Developer).plan).developerSpotlight);
  const contactProject = projects.find((project) => project.isFeatured) ?? projects[0]; // the dialog files the lead under one of this company's listings
  const spotlightProject = isSpotlightDeveloper ? projects.find((project) => project.isFeatured) ?? projects[0] : undefined;

  return (
    <>
      {isSpotlightDeveloper && spotlightProject?.heroImage ? (
        <section className="developer-spotlight-banner" aria-label={`${entity.name} — Developer Spotlight`}>
          <Image src={spotlightProject.heroImage} alt="" fill sizes="100vw" className="developer-spotlight-banner-image" priority />
          <div className="developer-spotlight-banner-overlay" />
          <div className="developer-spotlight-banner-content">
            <span className="developer-spotlight-banner-badge">Developer Spotlight</span>
            <h2>{entity.name}</h2>
            <button type="button" className="developer-spotlight-banner-cta" onClick={() => setSpotlightContactOpen(true)}>
              <MessageCircle size={16} aria-hidden="true" /> Contact {entity.name}
            </button>
          </div>
        </section>
      ) : null}
      {spotlightProject ? (
        <RequestInfoDialog open={spotlightContactOpen} onClose={() => setSpotlightContactOpen(false)} project={spotlightProject} variant="inquiry" />
      ) : null}
    <div className="developer-profile">
      <aside className="developer-profile-sidebar">
        {entity.logo ? (
          <div className="developer-profile-logo">
            {/* Own logos (repo-relative or on our media bucket) get the chip
                background; third-party hosted logos are shown bare. */}
            <div className={entity.logo.startsWith("/") || entity.logo.startsWith("https://media.lankanewhomes.com/") ? "developer-profile-logo-chip" : undefined}>
              <Image src={entity.logo} alt={entity.name} width={220} height={90} />
            </div>
          </div>
        ) : null}
        <h1>{entity.name}</h1>
        {/* Verified Developer is free and earned by confirming a company-domain email; it never depends on payment.
            "Featured" is the separate paid pill (any active paid package on at least one project). */}
        {projects.some((project) => isPaidPackageTier(project.package)) ? (
          <p className="developer-profile-badge-row"><span className="listing-badge-pill badge-featured" title={FEATURED_TOOLTIP}>
            <Star className="h-3 w-3" aria-hidden="true" fill="currentColor" /> {t(FEATURED_LABEL)}
          </span></p>
        ) : null}
        {"domainVerified" in entity && entity.domainVerified ? (
          <p className="developer-profile-badge-row"><span className="listing-badge-pill badge-verified" title={VERIFIED_DEVELOPER_TOOLTIP} aria-label={`${VERIFIED_DEVELOPER_LABEL}. ${VERIFIED_DEVELOPER_TOOLTIP}`}>
            <Check className="h-3 w-3" aria-hidden="true" /> {t(VERIFIED_DEVELOPER_LABEL)}
          </span></p>
        ) : null}
        <p className="developer-profile-role">{entityLabel}</p>
        {"respondsWithinHour" in entity && entity.respondsWithinHour ? (
          <p className="developer-profile-badge" title="Answered at least 80% of inquiries within an hour over the last 90 days">
            <Zap size={13} aria-hidden="true" /> {t("Responds within 24 hours")}
          </p>
        ) : null}
        <p className="developer-profile-reviews">
          {reviews.length > 0 ? (
            <>
              <Star size={14} className="developer-profile-reviews-star" fill="#f47b36" /> {averageRating.toFixed(1)} · {reviews.length} Review{reviews.length === 1 ? "" : "s"}
            </>
          ) : (
            "0 Reviews"
          )}
        </p>
        <button type="button" className="developer-profile-review-button" onClick={() => setReviewDialogOpen(true)}>Write a review <Star size={16} /></button>
        <button
          type="button"
          className={`developer-profile-follow-button${following ? " is-following" : ""}`}
          onClick={toggleFollow}
          aria-pressed={following}
        >
          <Heart size={16} className={following ? "text-[#d94f4f]" : undefined} fill={following ? "#d94f4f" : "none"} />
          {following ? "Following" : followLabel}
        </button>

        {contactProject || whatsappHref ? (
          <div className="stats-contact-card-ctas developer-profile-ctas">
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="stats-contact-card-btn stats-contact-card-btn-whatsapp"
            onClick={(event) => {
              logProfileWhatsAppClick(entity.slug, entityType);
              // Like the listings (owner 2026-12-09): ask for name + number first (whatsapp-capture.tsx), then open WhatsApp. The href stays for new-tab clicks.
              if (!contactProject || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              const location = contactProject.city && !contactProject.location?.toLowerCase().includes(contactProject.city.toLowerCase()) ? [contactProject.location, contactProject.city].filter(Boolean).join(", ") : (contactProject.location || contactProject.city || "");
              openWhatsAppCapture({ href: whatsappHref, projectSlug: contactProject.slug, projectName: contactProject.name, location, developerSlug: contactProject.developerSlug, heroImage: contactProject.heroImage });
            }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </a>
        ) : null}
        {contactProject ? (
          <button type="button" className="stats-contact-card-btn" onClick={() => setRequestInfoOpen(true)}>Request info</button>
        ) : null}
          </div>
        ) : null}
        {contactProject ? (
          <RequestInfoDialog open={requestInfoOpen} onClose={() => setRequestInfoOpen(false)} project={contactProject} variant="standard" defaultMessage={`Hi, I found ${entity.name} on LankaNewHomes. Please send me more details about ${contactProject.name}.`} />
        ) : null}

        {entity.location || websiteLink ? (
          <div className="developer-profile-contact">
            {entity.location ? <p>{entity.location}</p> : null}
            {websiteLink ? <a href={websiteLink} target="_blank" rel="noopener noreferrer">{websiteLink.replace(/^https?:\/\//, "")}</a> : null}
          </div>
        ) : null}

        {socialEntries.length > 0 ? (
          <div className="developer-profile-socials" aria-label="Social media">
            {socialEntries.map(([platform, url]) => {
              const Icon = SOCIAL_ICON[platform];
              if (!Icon) return null;
              return (
                <a key={platform} href={url} target="_blank" rel="noreferrer noopener" aria-label={`Visit us on ${platform}`} onClick={platform === "whatsapp" ? () => logProfileWhatsAppClick(entity.slug, entityType) : undefined}>
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        ) : null}

        {siteStatRows.length > 0 ? (
          <div className="developer-profile-stats" aria-label="Company stats">
            {siteStatRows.map((row) => (
              <div className="developer-profile-stat" key={row.label}>
                <span className="developer-profile-stat-value">{row.value}</span>
                <span className="developer-profile-stat-label">{row.label}</span>
              </div>
            ))}
          </div>
        ) : null}

        {formattedOfficeHours.length > 0 ? (
          <div className="developer-profile-hours">
            <p className="developer-profile-hours-title">Hours</p>
            {formattedOfficeHours.map((row) => (
              <p key={row.label}>{row.label} <span>{row.value}</span></p>
            ))}
          </div>
        ) : null}

        {coDevelopers.length > 0 ? (
          <div className="developer-profile-co-developers">
            <p className="developer-profile-hours-title">Also built with</p>
            {coDevelopers.map((entry) => (
              <p key={entry.name}>{entry.href ? <Link href={entry.href}>{entry.name}</Link> : entry.name}</p>
            ))}
          </div>
        ) : null}
      </aside>

      <div className="developer-profile-main">
        <div className="developer-profile-tabs" role="tablist">
          {hasProjectsTab ? <button type="button" role="tab" aria-selected={tab === "projects"} className={tab === "projects" ? "active" : undefined} onClick={() => { setTab("projects"); setLocationFilter("all"); setStatusFilter("all"); setShown(LIST_PAGE_SIZE); }}>{hasLandsTab ? `Projects (${homeProjects.length})` : "Projects"}</button> : null}
          {hasLandsTab ? <button type="button" role="tab" aria-selected={tab === "lands"} className={tab === "lands" ? "active" : undefined} onClick={() => { setTab("lands"); setLocationFilter("all"); setStatusFilter("all"); setShown(LIST_PAGE_SIZE); }}>Lands ({landProjects.length})</button> : null}
          <button type="button" role="tab" aria-selected={tab === "reviews"} className={tab === "reviews" ? "active" : undefined} onClick={() => setTab("reviews")}>Reviews</button>
          <button type="button" role="tab" aria-selected={tab === "awards"} className={tab === "awards" ? "active" : undefined} onClick={() => setTab("awards")}>Awards</button>
          <button type="button" role="tab" aria-selected={tab === "press"} className={tab === "press" ? "active" : undefined} onClick={() => setTab("press")}>Press mentions</button>
        </div>

        {tab === "projects" || tab === "lands" ? (
          <section className="developer-profile-communities">
            <h2>{tab === "lands" ? `Land by ${entity.name}` : `Projects by ${entity.name}`}</h2>

            {statusCounts.length > 1 || statusFilter !== "all" || locations.length > 1 ? (
              <div className="developer-profile-filter-row">
                <div className="developer-profile-status-row" role="group" aria-label="Filter by status">
                  {statusCounts.length > 1 || statusFilter !== "all" ? (
                    <>
                      <button type="button" className={statusFilter === "all" ? "active" : undefined} onClick={() => { setStatusFilter("all"); setShown(LIST_PAGE_SIZE); }}>All ({byLocation.length})</button>
                      {statusCounts.map(([status, count]) => (
                        <button key={status} type="button" className={statusFilter === status ? "active" : undefined} onClick={() => { setStatusFilter(status); setShown(LIST_PAGE_SIZE); }}>{t(status)} ({count})</button>
                      ))}
                    </>
                  ) : null}
                </div>
                {locations.length > 1 ? (
                  <div className="developer-profile-filter">
                    <select value={locationFilter} onChange={(event) => { setLocationFilter(event.target.value); setStatusFilter("all"); setShown(LIST_PAGE_SIZE); }} aria-label="Filter by location">
                      <option value="all">All locations ({listProjects.length})</option>
                      {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                ) : null}
              </div>
            ) : null}

            {visibleProjects.length === 0 ? (
              <p className="developer-empty-note">{entityType === "developer" ? "No projects listed yet." : `No projects link to ${entity.name} yet.`}</p>
            ) : (
              <div className={`developer-profile-cards${visibleProjects.every((project) => project.isLand) ? " is-land" : ""}`}>
                {visibleProjects.map((project) => (
                  <ListingGridCard key={project.slug} project={project} basePath={project.isLand ? "/land" : "/projects"} />
                ))}
              </div>
            )}
            {filteredProjects.length > shown ? (
              <button type="button" className="developer-profile-more" onClick={() => setShown((n) => n + LIST_PAGE_SIZE)}>
                Show more ({filteredProjects.length - shown} remaining)
              </button>
            ) : null}
          </section>
        ) : tab === "reviews" ? (
          <section className="developer-profile-reviews-tab">
            {reviews.length === 0 ? (
              <p className="developer-empty-note">No reviews yet. Be the first to share your experience with {entity.name}.</p>
            ) : (
              <div className="developer-profile-list-plain">
                {reviews.map((review) => (
                  <div key={review.id} className="developer-review-row">
                    <div className="developer-review-stars" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={14} fill={n <= review.rating ? "#f47b36" : "none"} className={n <= review.rating ? "developer-review-star-filled" : "developer-review-star-empty"} />
                      ))}
                    </div>
                    <p className="developer-review-comment">{review.comment}</p>
                    <p className="developer-profile-award-meta">
                      {review.reviewerName} · {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : tab === "awards" ? (
          <section className="developer-profile-awards">
            {sortedAwards.length > 0 ? (
              <div className="developer-profile-list-plain">
                {sortedAwards.map((award) => (
                  <div key={award.title} className="developer-profile-award-row">
                    {award.imageUrl && (
                      <div className="developer-profile-award-image">
                        <Image src={award.imageUrl} alt={award.title} fill sizes="72px" />
                      </div>
                    )}
                    <div>
                      <p className="developer-profile-award-title">{award.title}</p>
                      <p className="developer-profile-award-meta">{[award.issuer, award.year].filter(Boolean).join(" · ")}</p>
                      {award.description && <p className="developer-profile-award-description">{award.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="developer-empty-note">No awards listed yet.</p>
            )}
          </section>
        ) : (
          <section className="developer-profile-press">
            {entity.pressMentions && entity.pressMentions.length > 0 ? (
              <div className="developer-profile-list-plain">
                {entity.pressMentions.map((mention) => (
                  <div key={mention.title} className="developer-profile-press-row">
                    {mention.url ? (
                      <a href={mention.url} target="_blank" rel="noopener noreferrer" className="developer-profile-press-title">{mention.title}</a>
                    ) : (
                      <p className="developer-profile-press-title">{mention.title}</p>
                    )}
                    <p className="developer-profile-press-meta">{[mention.source, mention.date].filter(Boolean).join(" · ")}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="developer-empty-note">No press mentions yet.</p>
            )}
          </section>
        )}
      </div>

      <WriteReviewDialog open={reviewDialogOpen} onClose={() => setReviewDialogOpen(false)} entityName={entity.name} entityType={entityType} entitySlug={entity.slug} />
    </div>
    </>
  );
}

function WriteReviewDialog({ open, onClose, entityName, entityType, entitySlug }: { open: boolean; onClose: () => void; entityName: string; entityType: ProfileEntityType; entitySlug: string }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!open) return null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1) {
      setErrorMessage("Please select a star rating.");
      return;
    }
    setSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType,
          entitySlug,
          // Older clients/readers still look for this on developer reviews.
          developerSlug: entityType === "developer" ? entitySlug : undefined,
          rating,
          comment,
          reviewerName: name,
          reviewerEmail: email,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(data?.error ?? "Unable to submit your review. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage("Unable to submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    onClose();
    // Reset for next time the dialog opens, after the close animation/tick.
    setTimeout(() => {
      setRating(0);
      setComment("");
      setName("");
      setEmail("");
      setSubmitted(false);
      setErrorMessage("");
    }, 200);
  };

  return (
    <div className="request-info-overlay" role="dialog" aria-modal="true" aria-label="Write a review" onClick={close}>
      <div className="request-info-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="request-info-topbar">
          <p className="request-info-topbar-title">Write a review</p>
          <button type="button" className="request-info-close" aria-label="Close" onClick={close}><X className="h-5 w-5" /></button>
        </div>

        {submitted ? (
          <div className="request-info-success">
            <h2>Thanks for your review</h2>
            <p>It&rsquo;s pending approval and will show on {entityName}&rsquo;s profile once reviewed.</p>
            <Button type="button" onClick={close}>Close</Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="request-info-body">
            <label className="request-info-field">
              <span>Your rating<span className="request-info-star">*</span></span>
              <div className="write-review-star-picker" role="radiogroup" aria-label="Rating out of 5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} star${n === 1 ? "" : "s"}`}
                    onClick={() => setRating(n)}
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <Star size={26} fill={n <= (hoverRating || rating) ? "#f47b36" : "none"} className={n <= (hoverRating || rating) ? "developer-review-star-filled" : "developer-review-star-empty"} />
                  </button>
                ))}
              </div>
            </label>

            <label className="request-info-field">
              <span>Your review<span className="request-info-star">*</span></span>
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} required placeholder={`Share your experience with ${entityName}`} rows={4} />
            </label>

            <label className="request-info-field">
              <span>Name<span className="request-info-star">*</span></span>
              <input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Enter your name" />
            </label>

            <label className="request-info-field">
              <span>Email<span className="request-info-star">*</span></span>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="Enter your email" />
            </label>

            {errorMessage ? <p className="request-info-error">{errorMessage}</p> : null}

            <Button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit review"}</Button>
          </form>
        )}
      </div>
    </div>
  );
}
