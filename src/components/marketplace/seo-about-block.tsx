// A short written explainer under a listing/directory page. Pages that are mostly cards have very little text for
// search engines and AI assistants to read (SEO audit 2026-10-01: 23 pages under ~200 words) — this adds plain,
// factual context in the site's contained-box style. Content must be general and true; never prices or estimates.
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

// Paragraphs may contain [link text](/site-path) for an internal link.
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\(\/[^)\s]*\))/g).map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
    return match ? <Link key={index} href={match[2]}>{match[1]}</Link> : part;
  });
}

export function SeoAboutBlock({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  if (paragraphs.length === 0) return null;
  return (
    <section className="developer-about-box" aria-label={title}>
      <h2>{title}</h2>
      {paragraphs.map((text) => (
        <p key={text.slice(0, 40)}>{withLinks(text)}</p>
      ))}
    </section>
  );
}

// Owner, 2026-11-27 ("i realy dont like it", about the "About property for sale in Sri Lanka." text on /projects): listing and
// directory pages show their links as one row of buttons instead of the About paragraphs. The links stay for visitors and search
// engines; the text block is gone.
export type SeoLink = { label: string; href: string };

export function linksFromParagraphs(paragraphs: string[]): SeoLink[] {
  const seen = new Set<string>();
  const links: SeoLink[] = [];
  for (const text of paragraphs) {
    for (const match of text.matchAll(/\[([^\]]+)\]\((\/[^)\s]*)\)/g)) {
      if (seen.has(match[2])) continue;
      seen.add(match[2]);
      links.push({ label: match[1].charAt(0).toUpperCase() + match[1].slice(1), href: match[2] });
    }
  }
  return links;
}

export function SeoLinkButtons({ links, heading = "Browse more" }: { links: SeoLink[]; heading?: string }) {
  if (links.length === 0) return null;
  return (
    <nav className="seo-link-buttons" aria-label={heading}>
      <h2 className="seo-link-buttons-heading">{heading}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="seo-link-tile">
              <span>{link.label}</span>
              <ArrowUpRight className="seo-link-tile-arrow" size={18} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
