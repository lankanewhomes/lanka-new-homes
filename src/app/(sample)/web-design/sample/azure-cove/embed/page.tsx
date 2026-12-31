import { AzureCoveSite } from "@/components/web-design-sample/sites/azure-cove";

// The same page without the sample bar, loaded by the device frames on /web-design.
export default function SampleEmbedPage() {
  return <AzureCoveSite embedded />;
}
