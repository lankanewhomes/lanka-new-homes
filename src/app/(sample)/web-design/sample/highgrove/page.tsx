import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { HighgroveSite } from "@/components/web-design-sample/sites/highgrove";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.highgrove;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample/highgrove" });

// Highgrove Estate: tea-country villas, with a section through the hill.
export default function SamplePage() {
  return <HighgroveSite />;
}
