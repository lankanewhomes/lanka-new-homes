"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type PostalDirItem = { href: string; name: string; detail?: string; count?: string; listed?: boolean };
export type PostalDirGroup = { id: string; label: string; chip?: string; meta?: string; badge?: number; items: PostalDirItem[] };

// Postal code hub and district pages, in the same look as the /neighborhoods directory (owner 2026-12-15: "i like how the neighbourhood
// page looks"): search, "Only with listings" tick, "Showing X of Y", jump chips, and white group cards in 3 columns with one row per item.
// Hidden rows and cards use `hidden`, so every link stays in the HTML.
export function PostalDirectory({ groups, searchLabel, chipsLabel = "Jump to a group" }: { groups: PostalDirGroup[]; searchLabel: string; chipsLabel?: string }) {
  const [query, setQuery] = useState("");
  const [onlyListed, setOnlyListed] = useState(false);
  const needle = query.trim().toLowerCase();

  const view = useMemo(
    () =>
      groups.map((group) => {
        const items = group.items.map((item) => ({
          ...item,
          visible: (!onlyListed || Boolean(item.listed)) && (!needle || `${item.name} ${item.detail ?? ""}`.toLowerCase().includes(needle)),
        }));
        return { ...group, items, shown: items.filter((item) => item.visible).length };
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
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={searchLabel} aria-label={searchLabel} />
        </label>
        <label className="nb-dir-toggle">
          <input type="checkbox" checked={onlyListed} onChange={(event) => setOnlyListed(event.target.checked)} />
          Only with listings
        </label>
        <span className="nb-dir-count" aria-live="polite">Showing {shownTotal} of {total}</span>
      </div>

      <nav className="nb-dir-chips" aria-label={chipsLabel} data-reveal>
        {view.map((group) => (
          <a key={group.id} href={`#${group.id}`} className={group.shown === 0 ? "is-empty" : undefined}>
            {group.chip ?? group.label}
            {group.badge ? <b title={`${group.badge} listings`}>{group.badge}</b> : null}
          </a>
        ))}
      </nav>

      <div className="nb-dir-grid">
        {view.map((group) => (
          <section key={group.id} id={group.id} className="nb-dir-group" hidden={group.shown === 0} aria-label={group.label}>
            <h2>{group.label}</h2>
            {group.meta ? <p className="nb-dir-group-meta">{group.meta}</p> : null}
            <ul>
              {group.items.map((item) => (
                <li key={item.href} hidden={!item.visible}>
                  <Link href={item.href}>
                    <span>{item.name}</span>
                    <em>
                      {item.detail ? <span className="pc-dir-detail">{item.detail}</span> : null}
                      {item.detail && item.count ? " · " : null}
                      {item.count ? <span className={`pc-dir-count${item.listed === false ? " is-none" : ""}`}>{item.count}</span> : null}
                    </em>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {shownTotal === 0 ? <p className="nb-dir-none">Nothing matches. Clear the search or untick “Only with listings”.</p> : null}
    </div>
  );
}
