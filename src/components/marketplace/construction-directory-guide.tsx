import Link from "next/link";
import { buildFaqJsonLd, jsonLdScriptProps } from "@/lib/seo";
import { shortPlace } from "@/lib/profile-seo";

// Written guide, browse links and FAQ under the /construction-companies directory (owner request 2026-12-15).
// General advice only. No per-square-foot figure is published because none is sourced: the answer says how to get a real one.
export const CONSTRUCTION_FAQS = [
  { question: "How do I choose a construction company in Sri Lanka?", answer: "Shortlist two or three companies, send them the same drawings and ask each for a written quotation with an itemised bill of quantities, a timeline and a payment schedule. Look at finished buildings or photos of earlier work, ask past clients for references, check the company's registration and read its profile and reviews on LankaNewHomes before you decide." },
  { question: "What is CIDA grading?", answer: "Contractors in Sri Lanka register with the Construction Industry Development Authority (CIDA), which grades them by the category of work and the size of contract they may take on. Ask to see the current registration certificate and check that the grade fits the size of your project. Registration is not a guarantee of quality, so combine it with references and site visits." },
  { question: "How much does it cost to build a house per square foot in Sri Lanka?", answer: "There is no single figure. The cost per square foot depends on the specification and finishes, the number of floors, site access and the type of contract, and it changes with material prices. LankaNewHomes does not publish a rate. Ask two or three companies for a written quotation for the same drawings and compare the totals and what each includes." },
  { question: "What should a building contract include?", answer: "The scope of work and drawings, the total price and how changes are priced, a payment schedule tied to construction progress, the start and completion dates with what happens if the work is late, the defects period after handover and who carries insurance. Have an independent lawyer read it before you sign." },
  { question: "What is the difference between a developer and a construction company?", answer: "A developer plans, builds and sells homes, such as apartments or villas, under its own name. A construction company builds for a client, for example a house on land you already own. Some firms do both. Developers are listed on the developers page." },
  { question: "Can my construction company be listed on LankaNewHomes?", answer: "Yes. Construction companies can be listed for free, and enquiries go straight to the company with no agent in between. Use the for developers page to get started." },
];

const SERVICE_LINKS = [
  { label: "Custom home construction", href: "/construction-companies/custom-home-construction", note: "Builders for a new house on your own land." },
  { label: "Swimming pool construction", href: "/construction-companies/swimming-pools", note: "Pool specialists." },
  { label: "Construction consulting", href: "/construction-companies/consulting", note: "Quantity surveying and project management." },
  { label: "Construction companies in Colombo", href: "/construction-companies/colombo", note: "Builders working in Colombo." },
];

export function ConstructionDirectoryGuide({ companies }: { companies: { slug: string; name: string; location: string }[] }) {
  // Companies grouped by the town in their stored location, for crawlable "by area" links (no new pages, only links to profiles).
  const byArea = new Map<string, { slug: string; name: string }[]>();
  for (const company of companies) {
    const area = shortPlace(company.location).replace(/\s+\d+$/, "");
    if (!area) continue;
    byArea.set(area, [...(byArea.get(area) ?? []), { slug: company.slug, name: company.name }]);
  }
  const areas = [...byArea.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  return (
    <>
      <script {...jsonLdScriptProps(buildFaqJsonLd(CONSTRUCTION_FAQS))} />

      <section className="fdv-box fdv-box--gray" id="how-to-choose" aria-label="Choosing a construction company">
        <div className="wdx-section-head">
          <h2>Choosing a construction company in Sri Lanka.</h2>
        </div>
        <div className="construction-guide-text">
          <p>
            Building a home usually starts with two choices: the land and the builder. The {companies.length} construction companies listed here include established contractors that build apartment towers and roads,
            design-and-build firms that take a house from drawing to handover, and specialists for swimming pools and construction consulting. People search for them as construction companies, building contractors,
            house builders or home builders. In Sri Lanka the terms overlap, and most of these firms take on house building.
          </p>
          <p>
            To compare companies, ask each one for a written quotation with an itemised bill of quantities, a timeline with dates for each stage and a payment schedule linked to progress. Look at finished buildings or photos of earlier work,
            ask past clients for references and read each company&apos;s profile and reviews here. A very low quote is worth questioning: ask what has been left out.
          </p>
          <p>
            Contractors register with the Construction Industry Development Authority (CIDA), which grades them by the category of work and the size of contract they may take on. Ask to see the current registration certificate and check that the grade fits your project.
            Registration does not guarantee quality, so use it together with references and a site visit.
          </p>
          <p>
            Costs differ widely with the specification, finishes, number of floors and site access, so there is no honest single price per square foot. Get quotations from two or three companies for the same drawings and compare the totals and what each includes,
            such as approvals, design fees, site clearing and the defects period after handover. Still looking for a plot to build on? See <Link href="/land">land for sale in Sri Lanka</Link>, or compare <Link href="/projects">new homes for sale</Link> if you would rather buy a finished home from a <Link href="/developers">developer</Link>.
          </p>
        </div>
      </section>

      <section className="fdv-box fdv-box--gray" id="browse" aria-label="Browse construction companies by service and area">
        <div className="wdx-section-head">
          <h2>Browse by service and area.</h2>
          <p>Jump to a service, or open a company in the town where you want to build.</p>
        </div>
        <ul className="construction-guide-links">
          {SERVICE_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
              <span>{link.note}</span>
            </li>
          ))}
        </ul>
        {areas.length ? (
          <div className="construction-guide-areas">
            {areas.map(([area, list]) => (
              <div key={area}>
                <h3>{area} ({list.length})</h3>
                <ul>
                  {list.map((company) => (
                    <li key={company.slug}><Link href={`/construction-companies/${company.slug}`}>{company.name}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className="fdv-box fdv-box--gray" id="faq" aria-label="Frequently asked questions">
        <div className="wdx-section-head">
          <h2>Construction company FAQs.</h2>
        </div>
        <div className="construction-guide-faqs">
          {CONSTRUCTION_FAQS.map((faq) => (
            <details key={faq.question} className="guide-page-faq-item">
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
