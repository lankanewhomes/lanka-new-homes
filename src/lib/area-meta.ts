import { compactLkr } from "@/lib/format";

// Title, heading and description for a neighbourhood page. Search Console (2026-11-02): area words such as "meegoda" were shown 700+ times
// at position 8 to 10 with almost no clicks, and many searches are "which district is X in". The description opens with the district and
// the lowest published price; since 2026-12-15 the title is short (count, no district) and the district moved to the H1.

export type AreaMetaInput = {
  name: string;
  city?: string;
  district?: string;
  homeCount: number;
  plotCount: number;
  /** Lowest published price per perch among the area's plots, 0 when none. */
  lowestPerPerch: number;
  /** Lowest starting price among the area's new homes, 0 when none. */
  lowestHomePrice: number;
  /** First sentences of the area's own overview. */
  intro: string;
};

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** The wider place to show after the name: the district, else the city, and nothing when it just repeats the name. */
function wherePart({ name, city, district }: Pick<AreaMetaInput, "name" | "city" | "district">): string {
  const place = (district || city || "").trim();
  return place && place.toLowerCase() !== name.trim().toLowerCase() ? place : "";
}

const TITLE_SUFFIX = " | LankaNewHomes"; // added by the root layout title template
const MAX_TITLE_WITH_SUFFIX = 65;

/**
 * Owner request 2026-12-15 (site audit: titles were 90 to 100 characters and got cut): "Houses & Land for Sale in {Area} ({count})".
 * The district stays out of the title (it is in the H1 and the description). The count is homes plus land plots; with none, no count.
 * Shorter forms are used only when the full one would pass about 65 characters with the site name.
 */
export function areaTitle(input: AreaMetaInput): string {
  const count = input.homeCount + input.plotCount;
  const tiers = [count > 0 ? `Houses & Land for Sale in ${input.name} (${count})` : "", `Houses & Land for Sale in ${input.name}`, `Houses & Land in ${input.name}`].filter(Boolean);
  return tiers.find((title) => title.length + TITLE_SUFFIX.length <= MAX_TITLE_WITH_SUFFIX) ?? tiers[tiers.length - 1];
}

/** The page heading: "Houses & Land for Sale in {Area}, {District}" ("Colombo District" reads "Colombo"). */
export function areaHeading(input: Pick<AreaMetaInput, "name" | "city" | "district">): string {
  const where = wherePart(input).replace(/\s+district$/i, "");
  return `Houses & Land for Sale in ${input.name}${where && where.toLowerCase() !== input.name.trim().toLowerCase() ? `, ${where}` : ""}`;
}

export function areaDescription(input: AreaMetaInput, max = 160): string {
  const where = wherePart(input);
  const bits = [
    input.homeCount > 0 ? plural(input.homeCount, "new home", "new homes") + (input.lowestHomePrice > 0 ? ` from ${compactLkr(input.lowestHomePrice)}` : "") : "",
    input.plotCount > 0 ? plural(input.plotCount, "land plot", "land plots") + (input.lowestPerPerch > 0 ? ` from ${compactLkr(input.lowestPerPerch)} per perch` : "") : "",
  ].filter(Boolean);
  const lead = `${input.name}${where ? ` is in ${where}` : ""}. ` + (bits.length ? `${bits.join(" and ")} for sale, with prices and developers. ` : "Houses and land for sale: area guide and new homes. ");
  const room = max - lead.length;
  const intro = room >= 50 ? trimToSentence(input.intro, room) : "";
  return `${lead}${intro}`.trim();
}

/** Cut at the last full sentence that fits, else at a word with an ellipsis. */
function trimToSentence(text: string, max: number): string {
  const first = (text.split(/\n{2,}/)[0] ?? "").replace(/\s+/g, " ").trim();
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const stop = cut.lastIndexOf(". ");
  return stop > 40 ? cut.slice(0, stop + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}
