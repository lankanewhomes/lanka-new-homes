import Link from "next/link";
import { buildFaqJsonLd, jsonLdScriptProps } from "@/lib/seo";

// Written guide under /projects/pre-construction (owner request 2026-12-15: the best converting page had ~255 words).
// General buying advice only: no prices, no invented figures. The only live number is how many projects are listed.
export function preConstructionFaqs(count: number) {
  return [
    { question: "What does off-plan mean in Sri Lanka?", answer: "Off-plan means you reserve a home before it is finished, often while it is still being designed, approved or built. You choose a unit from the floor plans and the developer's price list, sign a sales agreement and pay in stages as the building goes up." },
    { question: "Is it cheaper to buy pre-construction?", answer: "Developers often set their lowest prices at launch and raise them as units sell, but this is not guaranteed. Ask the developer for the current price list and compare it with similar finished homes in the same area before you reserve." },
    { question: "How do payment plans work on off-plan homes?", answer: "Usually there is a reservation payment, then instalments linked to construction stages, then a final payment at handover. Each developer sets its own terms, so ask for the full payment schedule in writing. Listings show the plan where the developer has published one." },
    { question: "What happens if the project is delayed?", answer: "Check the sales agreement before you sign: it should state the handover date and what the developer owes you if it is late, and under what conditions you can cancel and be refunded. Have an independent lawyer read it." },
    { question: "How do I check a developer before I reserve?", answer: "Look at its completed and current projects on its profile page, visit a finished building if you can, ask for the land title and the building approvals, and confirm that each payment is tied to construction progress. Enquiries from any listing go straight to the developer." },
    { question: "Can I buy an off-plan home from overseas?", answer: `You can compare ${count > 0 ? `the ${count} projects listed here` : "the projects listed here"}, send an enquiry from any listing and ask the developer for plans and a site update without travelling. The rules for foreign buyers differ for apartments and for land, so read our guide for foreign buyers and ask a Sri Lankan attorney before you pay a reservation fee.` },
  ];
}

export function PreConstructionGuide({ count }: { count: number }) {
  const faqs = preConstructionFaqs(count);
  return (
    <div className="pre-construction-guide">
      <script {...jsonLdScriptProps(buildFaqJsonLd(faqs))} />

      <section className="developer-projects-section profile-seo-section" aria-label="What pre-construction means">
        <h2>What pre-construction and off-plan mean</h2>
        <p>
          A pre-construction (off-plan) home is one you reserve before it is finished. The building may still be at the design stage, waiting for approvals or under construction.
          You pick a unit from the floor plans and the developer&apos;s price list, sign a sales agreement and pay in stages while the building goes up.
          {count > 0 ? ` ${count === 1 ? "One project is" : `${count} projects are`} listed above as coming soon or launching soon.` : ""} Projects already being built are in{" "}
          <Link href="/projects">all new projects</Link>, and every listing shows its status, floor plans and payment plan where the developer has published one.
        </p>
      </section>

      <section className="developer-projects-section profile-seo-section" aria-label="Benefits of buying off-plan">
        <h2>Benefits of buying off-plan</h2>
        <ul className="profile-seo-list profile-seo-list-single">
          <li><strong>Launch prices.</strong> Developers often set their lowest prices at launch and raise them as units sell. Prices change, so always ask for the current list.</li>
          <li><strong>More choice.</strong> The widest range of floors, views and unit types is usually available at the start of sales.</li>
          <li><strong>Payment plans.</strong> Instalments are spread across the construction period instead of one large payment.</li>
          <li><strong>Time to plan.</strong> You can arrange finance and read the contract before the building is finished.</li>
        </ul>
      </section>

      <section className="developer-projects-section profile-seo-section" aria-label="Risks and how to check a developer">
        <h2>Risks, and how to check a developer</h2>
        <p>
          The main risks of buying before completion are delays, changes to the plans or finishes, and a developer that cannot finish the building. You can reduce them with a few checks:
        </p>
        <ul className="profile-seo-list profile-seo-list-single">
          <li>Read the developer&apos;s track record on its <Link href="/developers">developer profile</Link>: completed projects, current projects and reviews.</li>
          <li>Ask for the land title and the building approvals, and have an independent lawyer check them.</li>
          <li>Make sure the sales agreement states the handover date, what happens if it is late, and that each payment is tied to construction progress.</li>
          <li>Ask what the monthly maintenance charge will cover and who manages the building after handover.</li>
          <li>At completion, ask for the Certificate of Conformity from the local authority before you make the final payment.</li>
        </ul>
        <p>For more questions to ask, read <Link href="/blog/questions-to-ask-before-buying-a-home-in-sri-lanka">questions to ask before buying a home in Sri Lanka</Link>.</p>
      </section>

      <section className="developer-projects-section profile-seo-section" aria-label="Buying from abroad">
        <h2>Buying from abroad</h2>
        <p>
          Many off-plan buyers live overseas. You can compare floor plans and payment plans online, send an enquiry from any listing and ask the developer for a site update by video.
          The rules for foreign buyers differ for apartments and for land, so read our <Link href="/guides/foreigners-buying-property">guide to buying property in Sri Lanka as a foreigner</Link> and
          ask a Sri Lankan attorney before you pay a reservation fee. For a view on returns, see the <Link href="/guides/investment-property">investment property guide</Link>.
        </p>
      </section>

      <section id="faq" className="developer-projects-section profile-seo-section" aria-label="Frequently asked questions">
        <h2>Pre-construction FAQs</h2>
        {faqs.map((faq) => (
          <details key={faq.question} className="guide-page-faq-item">
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
