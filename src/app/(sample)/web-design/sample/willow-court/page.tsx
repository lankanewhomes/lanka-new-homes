import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { WillowCourtSite } from "@/components/web-design-sample/sites/willow-court";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.willowCourt;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample/willow-court" });

// Willow Court: family townhouses, with a clickable street and a monthly payment planner.
export default function SamplePage() {
  return <WillowCourtSite />;
}
