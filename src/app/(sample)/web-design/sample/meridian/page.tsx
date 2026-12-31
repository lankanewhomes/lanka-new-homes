import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { MeridianSite } from "@/components/web-design-sample/sites/meridian";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.meridian;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample/meridian" });

// Meridian Heights: an apartment tower you can explore floor by floor.
export default function SamplePage() {
  return <MeridianSite />;
}
