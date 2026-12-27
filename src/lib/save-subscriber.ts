import type { Payload } from "payload";

/** The email box (newsletter, price updates, latest projects). */
export const UPDATE_INTERESTS = ["newsletter", "news", "listings", "launches"];
/** The WhatsApp box (owner, 2026-12-27: "send me new listings on WhatsApp"). Kept apart: it never puts anyone on the email list. */
export const WHATSAPP_INTEREST = "whatsapp";
const KNOWN = [...UPDATE_INTERESTS, WHATSAPP_INTEREST];

/** Keeps only the known update choices from untrusted input. */
export function cleanInterests(input: unknown): string[] {
  return Array.isArray(input) ? Array.from(new Set(input.filter((v): v is string => typeof v === "string" && KNOWN.includes(v)))) : [];
}

/** Digits only, for matching phone numbers typed in different formats. */
export const phoneDigits = (v?: string | null) => String(v ?? "").replace(/\D/g, "");

/** Adds the buyer to "Contacts & subscribers" with what they ticked (status subscribed). Merges with an existing row for the same email,
 * or, for a WhatsApp-only tick with no email, the same phone number. Needs an email for the email box and a phone for the WhatsApp box;
 * a box without its contact detail is dropped. Callers must not let a failure block the enquiry. */
export async function saveSubscriber(payload: Payload, input: { email?: string; name?: string; phone?: string; interests: string[]; source: string; note?: string }) {
  const email = (input.email ?? "").trim().toLowerCase();
  const phone = (input.phone ?? "").trim();
  const interests = input.interests.filter((v) => (v === WHATSAPP_INTEREST ? phoneDigits(phone).length >= 8 : Boolean(email)));
  if (!interests.length) return;
  const byEmail = email ? (await payload.find({ collection: "subscribers", where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] : undefined;
  const byPhone = !byEmail && !email ? (await payload.find({ collection: "subscribers", where: { phone: { equals: phone } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] : undefined;
  const existing = byEmail ?? byPhone;
  const merged = Array.from(new Set([...(existing?.interests ? existing.interests.split(", ") : []), ...interests])).join(", ");
  const whatsappOptInAt = interests.includes(WHATSAPP_INTEREST) ? existing?.whatsappOptInAt || new Date().toISOString() : existing?.whatsappOptInAt || undefined;
  const data = { name: input.name || existing?.name || undefined, phone: phone || existing?.phone || undefined, interests: merged, status: "subscribed" as const, whatsappOptInAt };
  if (existing) await payload.update({ collection: "subscribers", id: existing.id, data, overrideAccess: true });
  else await payload.create({ collection: "subscribers", data: { ...data, email: email || undefined, source: input.source, message: input.note }, overrideAccess: true });
}
