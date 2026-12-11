import type { Developer } from "@/types";

// Developers whose phone number and website must NOT appear on the public site (owner, 2026-12-10, Access Residencies: "make sure on the listing page or
// developers page we don't show the number and the website; keep it in the developer's profile, not in the front end"). The values stay in the dashboard
// profile (and the admin-only contact log); this only blanks them on the way to the public pages, structured data and the "Source" credit under a
// listing's description. Enquiries still go to the developer's email.
export const PRIVATE_CONTACT_DEVELOPERS = new Set(["access-residencies"]);

export function hasPrivateContact(slug: string | undefined | null): boolean {
  return Boolean(slug) && PRIVATE_CONTACT_DEVELOPERS.has(slug as string);
}

/** The developer as the public site may see it: no phone, no website, no WhatsApp link. Anyone else is returned unchanged. */
export function withPrivateContact(developer: Developer): Developer {
  if (!hasPrivateContact(developer.slug)) return developer;
  const socialLinks = developer.socialLinks ? { ...developer.socialLinks, whatsapp: undefined } : developer.socialLinks;
  return { ...developer, phone: "", website: "", socialLinks };
}
