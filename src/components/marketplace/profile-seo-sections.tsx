import Link from "next/link";
import { SeoAboutBlock } from "@/components/marketplace/seo-about-block";
import { PROFILE_KINDS, type ProfileKind, type ProfileSeo } from "@/lib/profile-seo";
import { jsonLdScriptProps } from "@/lib/seo";

// The written sections under a company profile (developer, construction company, architect), each with its own H2:
// About, Services, Location & contact, FAQs, Similar. The "Projects by {name}" H2 sits in ProfileView above the cards.
// Server component; all text comes from buildProfileSeo (src/lib/profile-seo.ts).
export function ProfileSeoSections({ kind, name, seo }: { kind: ProfileKind; name: string; seo: ProfileSeo }) {
  const config = PROFILE_KINDS[kind];
  return (
    <>
      {seo.jsonLd.map((data, index) => (
        <script key={index} {...jsonLdScriptProps(data)} />
      ))}
      <SeoAboutBlock title={`About ${name}`} paragraphs={seo.about} />

      {seo.services.length ? (
        <section className="developer-projects-section profile-seo-section" aria-label={seo.servicesHeading}>
          <h2>{seo.servicesHeading}</h2>
          <ul className="profile-seo-list">
            {seo.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="developer-projects-section profile-seo-section" aria-label="Location and contact">
        <h2>Location &amp; contact</h2>
        {seo.contactLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {seo.website ? (
          <p>
            Website: <a href={seo.website} target="_blank" rel="noopener noreferrer">{seo.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>
          </p>
        ) : null}
      </section>

      {seo.faqs.length ? (
        <section id="faq" className="developer-projects-section profile-seo-section" aria-label="Frequently asked questions">
          <h2>FAQs</h2>
          {seo.faqs.map((faq) => (
            <details key={faq.question} className="guide-page-faq-item">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </section>
      ) : null}

      {seo.similar.length ? (
        <section className="developer-projects-section profile-seo-section" aria-label={seo.similarHeading}>
          <h2>{seo.similarHeading}</h2>
          <ul className="profile-seo-similar">
            {seo.similar.map((entry) => (
              <li key={entry.slug}>
                <Link href={`${config.base}/${entry.slug}`}>{entry.name}</Link>
                {entry.location ? <span>{entry.location}</span> : null}
              </li>
            ))}
          </ul>
          <p className="profile-seo-more"><Link href={config.base}>See all {config.plural}</Link></p>
        </section>
      ) : null}
    </>
  );
}
