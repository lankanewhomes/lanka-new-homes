// Page-not-found screen for the public site (owner, 2026-12-01: Search Console showed 184 "Not found (404)" pages; "fix it").
// Replaces Next.js's bare "404: This page could not be found." with the normal header/footer, a search box and the main sections,
// so a visitor on a dead link still has somewhere to go. Still answers with HTTP 404 (Next.js sets it), so Google drops dead pages.
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const SECTIONS = [
  { label: "New homes for sale", href: "/projects" },
  { label: "Land for sale", href: "/land" },
  { label: "Apartments in Colombo", href: "/projects/colombo" },
  { label: "Luxury homes", href: "/projects/luxury" },
  { label: "Developers", href: "/developers" },
  { label: "Guides", href: "/guides" },
];

export default function NotFound() {
  return (
    <main className="lnh-not-found">
      <section className="lnh-not-found-box" aria-labelledby="lnh-not-found-title">
        <p className="lnh-not-found-code">404</p>
        <h1 id="lnh-not-found-title">This page is no longer here</h1>
        <p className="lnh-not-found-lead">
          The listing may have been sold, renamed or taken down by the developer. Search for it below, or browse what is on
          LankaNewHomes right now.
        </p>
        <form action="/search" method="get" className="lnh-not-found-search" role="search">
          <label htmlFor="lnh-not-found-q" className="sr-only">Search projects and land</label>
          <input id="lnh-not-found-q" name="q" type="search" placeholder="Search projects, land or a town" />
          <button type="submit">Search</button>
        </form>
        <ul className="lnh-not-found-links">
          {SECTIONS.map((section) => (
            <li key={section.href}>
              <Link href={section.href} className="seo-link-button">{section.label}</Link>
            </li>
          ))}
        </ul>
        <p className="lnh-not-found-home">
          <Link href="/">Go to the home page →</Link>
        </p>
      </section>
    </main>
  );
}
