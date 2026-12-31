import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { HalcyonSite } from "@/components/web-design-sample/sites/halcyon";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.halcyon;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample" });

// Halcyon Residences: garden villas, with a clickable site plan.
export default function SamplePage() {
  return <HalcyonSite />;
}
