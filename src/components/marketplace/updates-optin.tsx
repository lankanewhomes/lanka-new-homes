"use client";

import Link from "next/link";

/** What the email tick means: all four kinds of update (the contact API and Contacts & subscribers store these values). */
export const ALL_UPDATES = ["newsletter", "news", "listings", "launches"];
/** The second, separate box (owner, 2026-12-27): new listings on WhatsApp. Needs a phone number, never adds anyone to the email list. */
export const WHATSAPP_UPDATES = "whatsapp";
export const wantsEmailUpdates = (value: string[]) => value.some((v) => ALL_UPDATES.includes(v));
export const wantsWhatsAppUpdates = (value: string[]) => value.includes(WHATSAPP_UPDATES);

/** The one optional "send me updates" tick box, shared by the /contact form, the Request info / Brochure / Land form and the WhatsApp popup
 * (owner, 2026-11-18: a single tick box with a sentence, on every form). Ticked = every update; value is the list saved with the contact. */
export function UpdatesOptIn({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  return (
    <div className="contact-form-updates">
      <label className="contact-form-consent">
        <input type="checkbox" checked={wantsEmailUpdates(value)} onChange={(event) => onChange([...(event.target.checked ? ALL_UPDATES : []), ...value.filter((v) => !ALL_UPDATES.includes(v))])} />
        <span>Yes, email me the newsletter, price updates and the latest projects. Unsubscribe any time.</span>
      </label>
      <label className="contact-form-consent">
        <input type="checkbox" checked={wantsWhatsAppUpdates(value)} onChange={(event) => onChange([...value.filter((v) => v !== WHATSAPP_UPDATES), ...(event.target.checked ? [WHATSAPP_UPDATES] : [])])} />
        <span>Yes, send me new listings on WhatsApp. Reply STOP any time.</span>
      </label>
      <p className="contact-form-updates-note">
        See our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
}
