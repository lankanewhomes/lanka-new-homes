// The six sample developer websites (/web-design/sample/*). Every development here is made up. Each site has its own page component and
// stylesheet in ./sites; this file only holds what the route files need (titles) and each site's font pair.
import {
  archivoObsidian,
  cormorantSample,
  dmSansSample,
  frauncesAzure,
  interMeridian,
  karlaHighgrove,
  manropeObsidian,
  newsreaderHighgrove,
  poppinsWillow,
  sourceSansWillow,
  spaceGroteskMeridian,
  workSansAzure,
} from "@/lib/local-fonts";

export type SampleTheme = { id: "halcyon" | "meridian" | "azure-cove" | "obsidian" | "highgrove" | "willow-court"; name: string; metaTitle: string; metaDescription: string; fontVariables: string };

const theme = (id: SampleTheme["id"], name: string, fontVariables: string): SampleTheme => ({
  id,
  name,
  fontVariables,
  metaTitle: `${name} | Sample website by LankaNewHomes Web Design`,
  metaDescription: "A sample developer website by LankaNewHomes Web Design. Fictional development, illustrative content.",
});

export const SAMPLE_THEMES = {
  halcyon: theme("halcyon", "Halcyon Residences", `${cormorantSample.variable} ${dmSansSample.variable}`),
  meridian: theme("meridian", "Meridian Heights", `${spaceGroteskMeridian.variable} ${interMeridian.variable}`),
  azureCove: theme("azure-cove", "Azure Cove", `${frauncesAzure.variable} ${workSansAzure.variable}`),
  obsidian: theme("obsidian", "Obsidian Villas", `${archivoObsidian.variable} ${manropeObsidian.variable}`),
  highgrove: theme("highgrove", "Highgrove Estate", `${newsreaderHighgrove.variable} ${karlaHighgrove.variable}`),
  willowCourt: theme("willow-court", "Willow Court", `${poppinsWillow.variable} ${sourceSansWillow.variable}`),
} as const;

export const SAMPLE_NOTE =
  "Sample website for a fictional development, designed by LankaNewHomes Web Design. Names, availability, sizes, travel times and contact details are made up. Photography from Unsplash.";

/** An Unsplash photo by id (free licence), never a real project's own renders. */
export const photo = (id: string, width = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=78&w=${width}`;
