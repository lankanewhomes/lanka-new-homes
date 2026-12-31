import { ObsidianSite } from "@/components/web-design-sample/sites/obsidian";

// The same page without the sample bar, loaded by the device frames on /web-design.
export default function SampleEmbedPage() {
  return <ObsidianSite embedded />;
}
