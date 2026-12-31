import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import { samplePageList, samplePath, type SampleSiteId } from "./sample-pages";
import { SAMPLE_THEMES } from "./sample-themes";

/** Title and description of an inner page of a sample site. */
export function samplePageMetadata(site: SampleSiteId, page: string): Metadata {
  const info = samplePageList(site).find((item) => item.id === page);
  const name = Object.values(SAMPLE_THEMES).find((theme) => theme.id === site)?.name ?? "Sample";
  if (!info) return {};
  return withSocial(
    { title: `${info.title} | ${name} | Sample website by LankaNewHomes Web Design`, description: `${info.about} A sample developer website for a fictional development.` },
    { path: samplePath(site, page) },
  );
}
