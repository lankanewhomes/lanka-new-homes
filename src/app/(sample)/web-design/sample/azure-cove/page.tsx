import type { Metadata } from "next";
import { SAMPLE_THEMES } from "@/components/web-design-sample/sample-themes";
import { AzureCoveSite } from "@/components/web-design-sample/sites/azure-cove";
import { withSocial } from "@/lib/seo";

const theme = SAMPLE_THEMES.azureCove;

export const metadata: Metadata = withSocial({ title: theme.metaTitle, description: theme.metaDescription }, { path: "/web-design/sample/azure-cove" });

// Azure Cove: beachfront villas, told as one day from sunrise to night.
export default function SamplePage() {
  return <AzureCoveSite />;
}
