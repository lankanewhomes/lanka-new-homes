import localFont from "next/font/local";

// The site's own typeface (Archivo), on its own so the site and dashboard layouts load only these four files. It used to live in
// local-fonts.ts next to the 13 sample-theme fonts; importing that one module made Next preload all 16 font files (~580 KB) on every
// page, ahead of the homepage hero photo (PageSpeed mobile, 2026-12-15: LCP 7.1 s). Same files, weights and CSS variable as before.
export const archivoSite = localFont({
  src: [
    { path: "../fonts/archivo-normal-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/archivo-normal-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/archivo-normal-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/archivo-normal-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-avenir-trial",
  display: "swap",
});
