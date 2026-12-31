"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { samplePageList, samplePath, type SampleSiteId } from "./sample-pages";
import type { SampleTheme } from "./sample-themes";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** 0..1: how far the page has moved through an element. Taller than the screen: from its top reaching the top to its end reaching the
 * bottom (what a pinned section needs). Shorter: from entering the screen to leaving it. */
function progressOf(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const span = rect.height - window.innerHeight;
  return span > 40 ? clamp(-rect.top / span) : clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
}

/** Runs `onScroll` once now and then at most once per frame while the page scrolls or resizes. */
function listenToScroll(onScroll: () => void) {
  let frame = 0;
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      onScroll();
    });
  };
  queue();
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
  };
}

/** For a pinned section with `count` scenes: which scene the scroll position is on. */
export function useScrollScene<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null);
  const [scene, setScene] = useState(0);
  useEffect(() => listenToScroll(() => {
    if (ref.current) setScene(Math.min(count - 1, Math.floor(progressOf(ref.current) * count)));
  }), [count]);
  return { ref, scene };
}

/**
 * The frame around every sample site: the "this is a sample" bar, the phone-only action bar, and the shared motion.
 * - `data-rv` on an element: it rises into place the first time it is scrolled to. Anything on screen at load, and everything when
 *   motion is reduced or JavaScript is off, is simply visible.
 * - `data-track` on an element: gets `--p` (0..1, see progressOf) for its stylesheet to use.
 * `embedded` drops the sample bar, for the live previews inside the device frames on /web-design. A page opened by a link inside such a
 * preview notices that it is in a frame and hides the bar itself.
 * `solid` keeps the header filled from the top, for pages that do not start with a dark photo.
 */
export function SampleShell({ theme, embedded = false, solid = false, children }: { theme: SampleTheme; embedded?: boolean; solid?: boolean; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.self !== window.top) root.dataset.embedded = "yes";
    let observer: IntersectionObserver | undefined;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          (entry.target as HTMLElement).dataset.rv = "in";
          observer?.unobserve(entry.target);
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      for (const element of root.querySelectorAll<HTMLElement>("[data-rv]")) {
        if (element.getBoundingClientRect().top < window.innerHeight * 0.92) continue;
        element.dataset.rv = "wait";
        observer.observe(element);
      }
    }
    const tracks = [...root.querySelectorAll<HTMLElement>("[data-track]")];
    const stop = listenToScroll(() => {
      root.dataset.scrolled = solid || window.scrollY > 40 ? "yes" : "no";
      for (const track of tracks) track.style.setProperty("--p", progressOf(track).toFixed(4));
    });
    return () => {
      observer?.disconnect();
      stop();
    };
  }, [solid]);

  const contact = `${samplePath(theme.id, "contact")}#enquire`;
  return (
    <div ref={rootRef} id="top" className={`smp-root ${theme.fontVariables}`} data-theme={theme.id} data-embedded={embedded ? "yes" : "no"} data-scrolled={solid ? "yes" : "no"}>
      {!embedded ? (
        <div className="smp-banner" role="note">
          <span><strong>Sample design.</strong><span className="smp-banner-long"> A made-up development, to show what your website could look like.</span></span>
          <span className="smp-banner-links">
            <Link href="/web-design#sample">All samples</Link>
            <Link href="/contact" className="smp-banner-cta">Get a site like this</Link>
          </span>
        </div>
      ) : null}
      {children}
      <nav className="smp-action-bar" aria-label="Quick actions">
        <Link href={contact}><Phone size={18} strokeWidth={1.6} aria-hidden="true" /> Call</Link>
        <Link href={contact}><MessageCircle size={18} strokeWidth={1.6} aria-hidden="true" /> WhatsApp</Link>
        <Link href={contact} className="is-primary">Enquire</Link>
      </nav>
    </div>
  );
}

/** Header with a phone menu. Each site's stylesheet decides where the brand, links and button sit. `pages` are page ids from sample-pages.ts. */
export function SampleHeader({ site, brand, label, pages, cta }: { site: SampleSiteId; brand: ReactNode; label: string; pages: readonly (readonly [page: string, label: string])[]; cta: string }) {
  const [open, setOpen] = useState(false);
  const here = usePathname();
  const links = pages.map(([page, text]) => {
    const href = samplePath(site, page);
    return <Link key={page} href={href} aria-current={here === href ? "page" : undefined} onClick={() => setOpen(false)}>{text}</Link>;
  });
  return (
    <header className={`smp-header${open ? " is-open" : ""}`}>
      <Link href={samplePath(site)} className="smp-brand" aria-label={`${label}, home page`}>{brand}</Link>
      <nav className="smp-nav" aria-label="Main">{links}</nav>
      <Link href={samplePath(site, "contact")} className="smp-header-cta">{cta}</Link>
      <button type="button" className="smp-menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={24} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.5} aria-hidden="true" />}
      </button>
      {open ? (
        <nav className="smp-mobile-menu" aria-label="Phone menu">
          {links}
          <Link href={samplePath(site, "contact")} onClick={() => setOpen(false)}>{cta}</Link>
        </nav>
      ) : null}
    </header>
  );
}

/** Footer menu: the home types in one list, every other page in the next. */
export function SampleFooterMenu({ site, homes }: { site: SampleSiteId; homes: string }) {
  const pages = samplePageList(site);
  const list = (items: typeof pages) => <ul>{items.map((page) => <li key={page.id}><Link href={samplePath(site, page.id)}>{page.title}</Link></li>)}</ul>;
  return (
    <nav className="smp-footer-menu" aria-label="All pages">
      <div><p>{homes}</p>{list(pages.filter((page) => page.home))}</div>
      <div><p>Explore</p>{list(pages.filter((page) => !page.home))}</div>
    </nav>
  );
}
