import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { ObsidianSite } from "@/components/web-design-sample/sites/obsidian";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.obsidian;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample/obsidian" });

// Obsidian Villas: black and white only, with a drawing-to-photograph slider.
export default function SamplePage() {
  return <ObsidianSite />;
}
