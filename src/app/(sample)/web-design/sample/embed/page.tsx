import { HalcyonSite } from "@/components/web-design-sample/sites/halcyon";

// The same page without the sample bar, loaded by the device frames on /web-design.
export default function SampleEmbedPage() {
  return <HalcyonSite embedded />;
}
