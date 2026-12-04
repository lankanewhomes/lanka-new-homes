import { NextResponse } from "next/server";
import { isDigestHour, sendDailyDigest, torontoHour } from "@/lib/daily-digest";

// Daily report to the owner (owner, 2026-12-04: "I want a email at 9am everyday Canada time"). Cloudflare cron triggers run in UTC and
// Toronto changes between UTC-5 and UTC-4, so the worker calls this at BOTH 13:00 and 14:00 UTC (cloudflare/worker.js); only the call
// that lands in the 9 o'clock hour in Toronto sends, the other answers "skipped". Same auth as the other cron routes.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const now = new Date();
  if (!isDigestHour(now)) return NextResponse.json({ skipped: true, why: "not 9 am in Toronto", torontoHour: torontoHour(now) });
  const { getPayload } = await import("payload");
  const payloadConfig = (await import("../../../../../../payload.config")).default;
  const payload = await getPayload({ config: payloadConfig });
  return NextResponse.json(await sendDailyDigest(payload, now));
}
