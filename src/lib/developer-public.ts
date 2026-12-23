import type { Developer } from "@/types";

// Backend-only developer fields that must never reach a visitor's browser (2026-12-23: the whole stored developer record, including our
// outreach notes in contactLog, the lead-alert inbox, the verification email and the linked login account with its sessions, was being
// sent inside every listing and developer page). The values stay in Supabase and the backend; this only drops them on the public read path.
export const PRIVATE_DEVELOPER_FIELDS = [
  "contactLog",
  "lead_alerts",
  "verified_email",
  "verify_token_hash",
  "verify_expires",
  "verify_pending_email",
  "verify_last_sent",
  "extra_email_domains",
  "first_subscribed_at",
  "team_members",
] as const;

/** The developer as the public site may see it. A populated login account is reduced to its id (public code only checks that one exists). */
export function withoutPrivateFields(developer: Developer): Developer {
  const copy = { ...developer } as Record<string, unknown>;
  for (const field of PRIVATE_DEVELOPER_FIELDS) delete copy[field];
  const user = copy.user;
  if (user && typeof user === "object") copy.user = (user as { id?: unknown }).id ?? true;
  return copy as Developer;
}

/** A listing (project or land) as the public site may see it. Listings stored with their developer populated carry the developer's whole
 *  record (and its login account) inside them; each populated relation is cleaned the same way, a populated account is reduced to its id. */
export function listingWithoutPrivateFields<T extends object>(listing: T): T {
  const copy = { ...listing } as Record<string, unknown>;
  for (const [key, value] of Object.entries(copy)) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const record = value as Record<string, unknown>;
    // Polymorphic relation (e.g. a land seller): { relationTo, value: {...populated record} }.
    if ("relationTo" in record && record.value && typeof record.value === "object") {
      copy[key] = { ...record, value: withoutPrivateFields(record.value as unknown as Developer) };
      continue;
    }
    if (key === "user" || record.collection === "users") copy[key] = record.id ?? true;
    else if (PRIVATE_DEVELOPER_FIELDS.some((field) => field in record) || (record.user && typeof record.user === "object")) copy[key] = withoutPrivateFields(record as unknown as Developer);
  }
  return copy as T;
}
