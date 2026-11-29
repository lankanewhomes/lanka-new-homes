import { NextResponse } from "next/server";
import { runWeeklyNewsletterDraft } from "@/lib/newsletter-weekly";

// Weekly newsletter draft (owner, 2026-11-29: "you need to send weekly emails newsletter ... once I approve it, you send it"). Called by
// the Cloudflare worker on Thursdays at 03:30 UTC (9:00 am in Sri Lanka), see cloudflare/worker.js. Builds this week's draft from the
// listings and articles that went live in the last 7 days and emails the owner a "ready to approve" notice. Sends nothing to
// subscribers: that happens only when the owner approves in /dashboard/newsletter. Same auth as the other cron routes. Safe to call
// twice: the draft is rebuilt, the notice goes once per week, a sent or skipped issue is left alone.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { getPayload } = await import("payload");
  const payloadConfig = (await import("../../../../../../payload.config")).default;
  const payload = await getPayload({ config: payloadConfig });
  const result = await runWeeklyNewsletterDraft(payload);
  return NextResponse.json(result);
}
