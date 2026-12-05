import { NextResponse, type NextRequest } from "next/server";
import { getPayload } from "payload";
import config from "../../../../../../payload.config";

// Open-tracking pixel used in platform emails (src/lib/email-tracking.ts): /e/<trackId>/open
// Counts one open on that email's row in the email log and returns a 1x1 transparent GIF. Opens are approximate: Apple Mail and some
// other clients load images in advance, and clients that block images never load it. A database hiccup never blocks the image.
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|scanner|safelinks|proofpoint|mimecast|barracuda|headless|curl|python|go-http|java\//i;
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

const pixel = () =>
  new NextResponse(GIF, { headers: { "Content-Type": "image/gif", "Cache-Control": "no-store, max-age=0", "Content-Length": String(GIF.length) } });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{8,24}$/.test(id)) return pixel();

  const ua = request.headers.get("user-agent") ?? "";
  if (!BOT.test(ua)) {
    try {
      await Promise.race([
        (async () => {
          const payload = await getPayload({ config });
          const pool = (payload.db as unknown as { pool: { query: (text: string, values: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> } }).pool;
          const res = await pool.query(
            `update payload.email_log e
                set open_count = coalesce(e.open_count, 0) + 1,
                    first_opened_at = coalesce(e.first_opened_at, now())
               from (select id, first_opened_at from payload.email_log where track_id = $1) old
              where e.id = old.id
          returning old.first_opened_at as was_opened, e.developer_name, e.subject, e.to_email`,
            [id],
          );
          // Owner reminder (2026-12-04): the first open of each email tells the owner which developer opened it.
          const row = res.rows[0];
          if (row && !row.was_opened && !/lankanewhomes@gmail\.com/i.test(String(row.to_email ?? ""))) {
            const { sendActivityNotice } = await import("@/lib/developer-activity-notice");
            await sendActivityNotice({ what: "opened", developer: String(row.developer_name || "A developer"), subject: String(row.subject ?? ""), sentTo: String(row.to_email ?? ""), at: new Date() });
          }
        })(),
        new Promise((resolve) => setTimeout(resolve, 6000)),
      ]);
    } catch (error) {
      console.error("email open not recorded:", error instanceof Error ? error.message : error);
    }
  }
  return pixel();
}
