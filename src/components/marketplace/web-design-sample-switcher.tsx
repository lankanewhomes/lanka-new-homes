"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_PAGE_SHOTS, SAMPLE_SITES, SampleDevices } from "./web-design-frames";

type SampleId = (typeof SAMPLE_SITES)[number]["id"];
type Side = "left" | "right";

/** How long each design stays before the next one slides in. */
const SLIDE_MS = 7000;
/** Longer stay after a visitor picks a design themselves. */
const PICKED_MS = 20000;

function nextId(id: SampleId): SampleId {
  const index = SAMPLE_SITES.findIndex((site) => site.id === id);
  return SAMPLE_SITES[(index + 1) % SAMPLE_SITES.length].id;
}

/**
 * Lets a visitor browse all the sample sites from the live-sample band on
 * /web-design (owner, 2026-09-28: "need more sample websites, built them").
 * The designs slide by themselves (owner, 2026-12-30: "can you make the
 * designs slide automatically"); the tabs still pick one directly.
 *
 * Each preview is a real page in an iframe, so only the current design, the
 * one sliding out and the one coming next are loaded, and it never slides to a
 * design that has not finished loading. It waits while the band is off screen,
 * the mouse is over a preview, or the visitor pressed pause, and does not
 * start at all for people who ask their device for less motion.
 */
export function SampleSiteSwitcher() {
  const [slide, setSlide] = useState<{ current: SampleId; previous: SampleId | null; exit: Side; picked: boolean }>({
    current: SAMPLE_SITES[0].id,
    previous: null,
    exit: "left",
    picked: false,
  });
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [loadedId, setLoadedId] = useState<SampleId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const currentId = slide.current;
  const upcoming = nextId(currentId);
  const selected = SAMPLE_SITES.find((site) => site.id === slide.current) ?? SAMPLE_SITES[0];

  const goTo = useCallback((id: SampleId, picked: boolean) => {
    setSlide((now) => {
      if (id === now.current) return { ...now, picked };
      // Going back to the design that just left: it comes back from its own side.
      const exit: Side = id === now.previous && now.exit === "left" ? "right" : "left";
      return { current: id, previous: now.current, exit, picked };
    });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const nextIsLoaded = loadedId === upcoming;
  useEffect(() => {
    if (!playing || !inView || hovering || !nextIsLoaded) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => goTo(upcoming, false), slide.picked ? PICKED_MS : SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [playing, inView, hovering, nextIsLoaded, upcoming, slide, goTo]);

  // On phones the tabs are one sideways-scrolling row: keep the active one in
  // sight. Scrolls the row only, never the page.
  useEffect(() => {
    const row = tabsRef.current;
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const offset = tab.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollTo({ left: row.scrollLeft + offset - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [currentId]);

  return (
    <div>
      <div className="wdx-sample-tabs" role="tablist" aria-label="Choose a sample site" ref={tabsRef}>
        {SAMPLE_SITES.map((site) => (
          <button
            key={site.id}
            type="button"
            role="tab"
            aria-selected={site.id === slide.current}
            className={`wdx-sample-tab${site.id === slide.current ? " is-active" : ""}`}
            onClick={() => goTo(site.id, true)}
          >
            <span className="wdx-sample-tab-name">{site.label}</span>
            <span className="wdx-sample-tab-type">{site.propertyType}</span>
          </button>
        ))}
      </div>

      <div
        className="wdx-slides"
        ref={stageRef}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        {SAMPLE_SITES.map((site) => {
          const isCurrent = site.id === slide.current;
          const isPrevious = site.id === slide.previous;
          const isUpcoming = inView && site.id === upcoming;
          if (!isCurrent && !isPrevious && !isUpcoming) return null;
          const position = isCurrent ? "is-current" : isPrevious ? `is-leaving-${slide.exit}` : "is-waiting";
          return (
            <div key={site.id} className={`wdx-slide ${position}`} aria-hidden={!isCurrent}>
              <SampleDevices
                embedSrc={site.embedSrc}
                browserUrl={site.browserUrl}
                label={site.label}
                eager={inView}
                onLoad={isUpcoming ? () => setLoadedId(site.id) : undefined}
              />
            </div>
          );
        })}
      </div>

      {/* Pictures of the pages inside. The next design's are fetched ahead, so a slide never arrives with empty boxes. */}
      <div className="wdx-shots-stack">
        {SAMPLE_SITES.map((site) => {
          const isCurrent = site.id === currentId;
          if (!isCurrent && !(inView && site.id === upcoming)) return null;
          return (
            <ul className={`wdx-shots${isCurrent ? " is-current" : ""}`} key={site.id} aria-label={`Pages inside ${site.label}`} aria-hidden={!isCurrent}>
              {SAMPLE_PAGE_SHOTS[site.id].map((shot) => (
                <li key={shot.page}>
                  <Link href={`/web-design/sample/${site.id}/${shot.page}`} className="wdx-shot">
                    <span className="wdx-shot-photo"><Image src={`/web-design/pages/${site.id}-${shot.page}.webp`} alt="" fill loading={inView ? "eager" : "lazy"} sizes="(max-width: 900px) 68vw, 290px" /></span>
                    <span className="wdx-shot-label">{shot.label} <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          );
        })}
      </div>

      <div className="wdx-sample-foot">
        <Link href={selected.href} className="fdv-cta-primary">Open the full website <ArrowRight size={16} aria-hidden="true" /></Link>
        {/* All captions share one grid cell, so a longer one never moves the page below. */}
        <div className="wdx-slide-captions">
          {SAMPLE_SITES.map((site) => (
            <p key={site.id} className={site.id === slide.current ? "is-current" : undefined} aria-hidden={site.id !== slide.current}>
              Special feature: {site.feature.charAt(0).toLowerCase() + site.feature.slice(1)}. The development is made up, to show what yours could look like.
            </p>
          ))}
        </div>
        <button type="button" className="wdx-slide-toggle" onClick={() => setPlaying((now) => !now)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {playing ? "Pause slides" : "Play slides"}
        </button>
      </div>
    </div>
  );
}
