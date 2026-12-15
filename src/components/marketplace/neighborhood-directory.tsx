"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type DirectoryArea = { slug: string; name: string; homes: number; plots: number };
export type DirectoryGroup = { id: string; label: string; items: DirectoryArea[] };

// /neighborhoods directory (redesigned 2026-12-15, owner: "the user needs to scroll through too much to see all the listings"):
// one box instead of 21, a search box, "only areas with listings" (on by default) and district jump chips; districts sit side by side
// in compact columns with one row per area. Every area link stays in the HTML (hidden rows use the `hidden` attribute), so
// crawlers still see all of them.
export function NeighborhoodDirectory({ groups }: { groups: DirectoryGroup[] }) {
  const [query, setQuery] = useState("");
  const [onlyListed, setOnlyListed] = useState(true);
  const needle = query.trim().toLowerCase();

  const view = useMemo(
    () =>
      groups.map((group) => {
        const items = group.items.map((item) => ({
          ...item,
          visible: (!onlyListed || item.homes + item.plots > 0) && (!needle || item.name.toLowerCase().includes(needle) || group.label.toLowerCase().includes(needle)),
        }));
        return { ...group, items, shown: items.filter((item) => item.visible).length, homes: group.items.reduce((sum, i) => sum + i.homes, 0), plots: group.items.reduce((sum, i) => sum + i.plots, 0) };
      }),
    [groups, needle, onlyListed],
  );
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const shownTotal = view.reduce((sum, group) => sum + group.shown, 0);

  return (
    <div className="nb-dir">
      <div className="nb-dir-tools" data-reveal>
        <label className="nb-dir-search">
          <Search className="h-4 w-4" aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search an area, e.g. Nugegoda" aria-label="Search areas" />
        </label>
        <label className="nb-dir-toggle">
          <input type="checkbox" checked={onlyListed} onChange={(event) => setOnlyListed(event.target.checked)} />
          Only areas with listings
        </label>
        <span className="nb-dir-count" aria-live="polite">Showing {shownTotal} of {total} areas</span>
      </div>

      <nav className="nb-dir-chips" aria-label="Jump to a district" data-reveal>
        {view.map((group) => (
          <a key={group.id} href={`#${group.id}`} className={group.shown === 0 ? "is-empty" : undefined}>
            {group.label.replace(/ \(Colombo 1 to 15\)$/, "").replace(/ Districts?\b/g, "")}
            <b title={`${group.homes + group.plots} listings`}>{group.homes + group.plots}</b>
          </a>
        ))}
      </nav>

      <div className="nb-dir-grid">
        {view.map((group) => (
          <section key={group.id} id={group.id} className="nb-dir-group" hidden={group.shown === 0} aria-label={group.label}>
            <h2>{group.label}</h2>
            <p className="nb-dir-group-meta">{group.homes} new {group.homes === 1 ? "home" : "homes"} · {group.plots} land {group.plots === 1 ? "plot" : "plots"}</p>
            <ul>
              {group.items.map((item) => (
                <li key={item.slug} hidden={!item.visible}>
                  <Link href={`/neighborhoods/${item.slug}`}>
                    <span>{item.name}</span>
                    <em className={item.homes + item.plots > 0 ? "has-listings" : undefined}>
                      {item.homes + item.plots > 0 ? `${item.homes} ${item.homes === 1 ? "home" : "homes"} · ${item.plots} land` : "none yet"}
                    </em>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {shownTotal === 0 ? <p className="nb-dir-none">No area matches that search. Clear the search or untick “Only areas with listings”.</p> : null}
    </div>
  );
}
