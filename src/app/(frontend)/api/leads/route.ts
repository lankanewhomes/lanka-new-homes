import { after, NextResponse } from "next/server";
import { insertLead } from "@/lib/tracking-db";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { buildEventEnrichment, logRawAnalyticsEvent } from "@/lib/analytics-event";
import { isInternalRequest } from "@/lib/internal-traffic";
import { renderBrochureEmailHTML } from "@/lib/brochure-email";
import { requestOrigin } from "@/lib/request-origin";
import { rateLimited } from "@/lib/rate-limit";
import { cleanInterests, saveSubscriber, UPDATE_INTERESTS } from "@/lib/save-subscriber";
import { isProductionDeployment } from "@/lib/lead-alerts";

export async function POST(req: Request) {
  const limited = rateLimited(req, "leads", 30, 15 * 60 * 1000); // each enquiry alerts a developer. Generous on purpose: phone networks put many real buyers behind one address and a lead must never be lost
  if (limited) return limited;
  try {
    const body = await req.json();

    const required = [
      "name",
      "preferredContactMethod",
      "message",
      "projectSlug",
      "developerSlug",
    ] as const;

    for (const field of required) {
      if (!body?.[field] || typeof body[field] !== "string") {
        return NextResponse.json({ error: `Missing ${field}` }, { status: 400 });
      }
    }

    if (body.email !== undefined && typeof body.email !== "string") {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }
    // The request-info form asks for an email only; other forms still send a phone. One of the two is needed so the developer can reply.
    const hasPhone = typeof body.phone === "string" && body.phone.trim() !== "";
    const hasEmail = typeof body.email === "string" && /^\S+@\S+\.\S+$/.test(body.email.trim());
    if (!hasPhone && !hasEmail) return NextResponse.json({ error: "Please give an email or phone number." }, { status: 400 });
    if (!hasPhone) body.phone = "";

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Which floor plan the buyer was looking at, when they asked from a plan
    // page — named in the developer's alert and stored on the lead.
    const floorPlanName = typeof body.floorPlanName === "string" ? body.floorPlanName.trim().slice(0, 120) : "";
    // A buyer who tapped WhatsApp first leaves a name and number (whatsapp-capture dialog): stored as source "whatsapp". It is not a
    // form enquiry, so it does not create the "lead_submitted" analytics event; the WhatsApp lead is counted when they open WhatsApp.
    const isWhatsApp = body.isWhatsAppCapture === true;
    const whatsappContinuedAt = isWhatsApp && body.whatsappOpened === true ? new Date().toISOString() : undefined;
    const source = isWhatsApp ? "whatsapp" : body.isBrochureRequest ? "brochure_request" : "request_info";

    const updateInterests = cleanInterests(body.interests);
    const saved = await insertLead({
      name: body.name,
      email: typeof body.email === "string" ? body.email : "",
      phone: body.phone,
      preferredContactMethod: body.preferredContactMethod,
      message: body.message,
      projectSlug: body.projectSlug,
      developerSlug: body.developerSlug,
      // The lead's marketing flag is the EMAIL box only; the WhatsApp box is kept on the subscriber row (owner, 2026-12-27).
      marketingOptIn: updateInterests.some((v) => UPDATE_INTERESTS.includes(v)) ? true : typeof body.marketingOptIn === "boolean" ? body.marketingOptIn : undefined,
      userId: user?.id,
      floorPlan: floorPlanName || undefined,
      source,
      whatsappContinuedAt,
    });

    // Ticked "send me updates" boxes: add them to Contacts & subscribers (live site only; never blocks the enquiry).
    const buyerEmail = typeof body.email === "string" ? body.email.trim() : "";
    if (updateInterests.length && isProductionDeployment()) {
      after(async () => {
        try {
          const { getPayload } = await import("payload");
          const payloadConfig = (await import("../../../../../payload.config")).default;
          const payload = await getPayload({ config: payloadConfig });
          await saveSubscriber(payload, { email: buyerEmail, name: typeof body.name === "string" ? body.name : undefined, phone: typeof body.phone === "string" ? body.phone : undefined, interests: updateInterests, source: isWhatsApp ? "whatsapp-form" : "listing-form" });
        } catch (error) {
          console.error("Subscriber save failed:", error instanceof Error ? error.message : error);
        }
      });
    }

    // Best-effort mirror into Payload's Leads collection so builders can see
    // and manage this inquiry (status, analytics) in /cms.
    // Deferred with after() so the visitor isn't stuck waiting several
    // seconds on Payload's local API (project lookup + create + its
    // cascading count-increment hooks) before seeing "request sent" — the
    // user-facing submission above already succeeded on its own.
    // skipSupabaseSync stops the collection's own afterChange hook from
    // inserting a second, duplicate Supabase row for this lead.
    after(async () => {
      try {
        const { getPayload } = await import("payload");
        const payloadConfig = (await import("../../../../../payload.config")).default;
        const payload = await getPayload({ config: payloadConfig });
        const projectRes = await payload.find({
          collection: "projects",
          where: { slug: { equals: body.projectSlug } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        });
        const projectDoc = projectRes.docs[0];
        // A land plot page sends the land's slug: no project matches, so look it up in lands and file the lead against it.
        const landDoc = projectDoc
          ? undefined
          : (await payload.find({ collection: "lands", where: { slug: { equals: body.projectSlug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0];
        const listingDoc = projectDoc ?? landDoc;
        if (listingDoc) {
          // Also enriches the Analytics "lead_submitted" event that Leads'
          // own afterChange hook (logLeadSubmitted) auto-creates — see
          // hooks/increment-counts.ts's analyticsEnrichment context read.
          const analyticsEnrichment = buildEventEnrichment(req, { sessionId: body.sessionId, trafficSource: body.trafficSource, utm: body.utm });
          // Where the buyer was (country/city from Vercel's geo headers,
          // device, how they arrived) — shown to admins on Lead activity.
          const origin = requestOrigin(req);
          // Creating the Payload lead also fires the developer's instant
          // email/WhatsApp alert (Leads afterChange → hooks/lead-hooks.ts).
          await payload.create({
            collection: "leads",
            data: {
              ...(projectDoc ? { project: projectDoc.id } : { land: landDoc?.id }),
              name: body.name,
              email: typeof body.email === "string" && body.email.trim() ? body.email.trim() : undefined, // empty is not a valid email: leave it out
              phone: body.phone,
              message: body.message,
              preferred_contact_method: body.preferredContactMethod,
              floor_plan: floorPlanName || undefined,
              source,
              whatsapp_continued_at: whatsappContinuedAt,
              supabase_lead_id: saved.id,
              origin: {
                country: origin.country || undefined,
                region: origin.region || undefined,
                city: origin.city || undefined,
                device: origin.device,
                traffic_source: analyticsEnrichment.traffic_source,
                referrer: analyticsEnrichment.referrer,
              },
            } as never,
            context: { skipSupabaseSync: true, analyticsEnrichment, skipAnalytics: isInternalRequest(req) || isWhatsApp },
            overrideAccess: true,
          });

          // A WhatsApp lead is counted when the buyer is sent on to WhatsApp (the "whatsapp_click" event); it is not a form enquiry.
          if (whatsappContinuedAt) {
            await logRawAnalyticsEvent(req, { projectSlug: body.projectSlug, eventType: "whatsapp_click", sourcePage: "whatsapp-capture", sessionId: body.sessionId, trafficSource: body.trafficSource, utm: body.utm }).catch((error) => console.error("Failed to log whatsapp_click analytics event", error));
          }

          // Brochure requests also get emailed a copy — the dialog's
          // "Download Brochure" button still works as a fallback (the
          // auto-download this triggers client-side on submit can get
          // blocked by the browser's popup blocker), and the project's
          // own brochureUrl is looked up server-side here rather than
          // trusted from the request body, so this can't be used to email
          // an arbitrary link through this form.
          const brochureUrl = typeof listingDoc.brochureUrl === "string" ? listingDoc.brochureUrl : null;
          if (body.isBrochureRequest && brochureUrl && typeof body.email === "string" && body.email) {
            const serverURL = payload.config.serverURL || new URL(req.url).origin
            const absoluteBrochureUrl = brochureUrl.startsWith("http") ? brochureUrl : `${serverURL}${brochureUrl}`
            await payload.sendEmail({
              to: body.email,
              from: process.env.EMAIL_FROM,
              subject: `Your ${projectDoc?.name ?? landDoc?.title} brochure`,
              html: renderBrochureEmailHTML({ projectName: String(projectDoc?.name ?? landDoc?.title), brochureUrl: absoluteBrochureUrl }),
              text: `Here's your brochure for ${projectDoc?.name ?? landDoc?.title}: ${absoluteBrochureUrl}`,
            })
          }
        }
      } catch (mirrorError) {
        console.error("Failed to mirror lead into Payload", mirrorError);
      }
    });

    return NextResponse.json({ ok: true, id: saved.id, createdAt: saved.createdAt });
  } catch {
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
