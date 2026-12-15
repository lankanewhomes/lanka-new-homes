"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type PostalListItem = { href: string; name: string; detail?: string; count?: string };

// Compact list for the postal code pages (2026-12-15, owner: same idea as the /neighborhoods redesign, "the user needs to scroll
// through too much"): one row per district / town instead of one big card, in 2 to 4 columns, with an optional search box. Rows that do
// not match the search use the `hidden` attribute, so every link stays in the HTML for crawlers.
export function PostalList({ items, searchLabel, columns = 3 }: { items: PostalListItem[]; searchLabel?: string; columns?: 2 | 3 | 4 }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = useMemo(() => items.filter((item) => !needle || `${item.name} ${item.detail ?? ""}`.toLowerCase().includes(needle)).length, [items, needle]);

  return (
    <div className="pc-list">
      {searchLabel ? (
        <div className="pc-list-tools" data-reveal>
          <label className="nb-dir-search">
            <Search className="h-4 w-4" aria-hidden="true" />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={searchLabel} aria-label={searchLabel} />
          </label>
          <span className="nb-dir-count" aria-live="polite">Showing {shown} of {items.length}</span>
        </div>
      ) : null}
      <ul className={`pc-list-grid pc-list-cols-${columns}`}>
        {items.map((item) => (
          <li key={item.href} hidden={Boolean(needle) && !`${item.name} ${item.detail ?? ""}`.toLowerCase().includes(needle)}>
            <Link href={item.href}>
              <span className="pc-list-name">{item.name}</span>
              {item.detail ? <span className="pc-list-detail">{item.detail}</span> : null}
              {item.count ? <span className="pc-list-count">{item.count}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      {needle && shown === 0 ? <p className="nb-dir-none">Nothing matches that search.</p> : null}
    </div>
  );
}
