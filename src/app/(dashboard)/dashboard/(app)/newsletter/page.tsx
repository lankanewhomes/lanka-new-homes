import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import config from "../../../../../../payload.config";
import { getSession } from "../../_data/session";
import { renderNewsletter } from "@/lib/newsletter-email";
import { NEWSLETTER_APPROVER, findWeeklyIssue, issueItems, listIssues, prepareWeeklyIssue, weekLabel, type Issue } from "@/lib/newsletter-weekly";
import { loadSendableRecipients } from "@/lib/subscribers";
import { approveAndSendAction, rebuildDraftAction, sendTestAction, skipWeekAction } from "./actions";

export const metadata: Metadata = { title: "Newsletter" };
export const dynamic = "force-dynamic";

// Admin only. The weekly newsletter (owner, 2026-11-29: "you need to send weekly emails newsletter ... once I approve it, you send it"):
// this week's draft with its preview and the Approve / test / rebuild / skip buttons, the past issues, the subscriber counts and who
// unsubscribed. The Thursday cron creates the draft; opening this page earlier in the week creates it too, so there is always one to look at.
const STATUS: Record<Issue["status"], { label: string; bg: string; fg: string }> = {
  draft: { label: "Draft, waiting for your approval", bg: "#e8f1fd", fg: "#1a53a3" },
  sent: { label: "Sent", bg: "#e8f4e8", fg: "#1a6b2f" },
  skipped: { label: "Skipped", bg: "#f1f0ec", fg: "#6b6a66" },
};
const card = { background: "#fff", border: "1px solid #e4e2db", padding: 16 } as const;
const button = { fontSize: 14, fontWeight: 600, padding: "10px 16px", border: "1px solid #1c1c20", background: "#fff", color: "#1c1c20", cursor: "pointer" } as const;
const primary = { ...button, background: "#f47b36", border: "1px solid #f47b36" } as const;
const th = { padding: 6, textAlign: "left" as const, color: "#6b6a66", fontWeight: 600 };
const td = { padding: 6, borderTop: "1px solid #eee", verticalAlign: "top" as const };
const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Colombo" }) : "");

export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string; ok?: string }> }) {
  if ((await getSession())?.role !== "admin") notFound();
  const { notice, ok } = await searchParams;
  const payload = await getPayload({ config });
  const count = async (status: string) => (await payload.count({ collection: "subscribers", where: { status: { equals: status } }, overrideAccess: true })).totalDocs;
  const [subscribed, contactOnly, unsubscribed, recipients] = await Promise.all([count("subscribed"), count("contact_only"), count("unsubscribed"), loadSendableRecipients(payload)]);
  const issue = (await findWeeklyIssue(payload)) ?? (await prepareWeeklyIssue(payload)).issue;
  const items = issueItems(issue);
  const [history, gone, preview] = await Promise.all([
    listIssues(payload, 12),
    payload.find({ collection: "subscribers", where: { status: { equals: "unsubscribed" } }, sort: "-updatedAt", limit: 100, depth: 0, overrideAccess: true }),
    renderNewsletter({ subject: issue.subject, intro: issue.intro ?? "", items, email: "sample.reader@example.com" }),
  ]);
  const status = STATUS[issue.status];
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 1100 }}>
      <h1 style={{ margin: 0 }}>Newsletter</h1>
      {notice ? <p style={{ margin: 0, padding: "12px 16px", fontSize: 14, border: `1px solid ${ok === "1" ? "#1a6b2f" : "#d8d2c4"}`, background: ok === "1" ? "#e8f4e8" : "#f7f4ec" }}>{notice}</p> : null}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {[["Subscribed (gets newsletters)", subscribed], ["Contact only (never ticked a box)", contactOnly], ["Unsubscribed", unsubscribed]].map(([label, n]) => (
          <div key={String(label)} style={{ ...card, minWidth: 200 }}><div style={{ fontSize: 28, fontWeight: 600 }}>{n}</div><div style={{ fontSize: 13, color: "#6b6a66" }}>{label}</div></div>
        ))}
      </div>

      <div style={card}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <h2 style={{ margin: 0 }}>This week&apos;s newsletter</h2>
          <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 8px", background: status.bg, color: status.fg }}>{status.label}</span>
          <span style={{ fontSize: 13, color: "#6b6a66" }}>{weekLabel(new Date(issue.weekOf))}</span>
        </div>
        <p style={{ margin: "12px 0 4px", fontSize: 15 }}><strong>Subject:</strong> {issue.subject}</p>
        <p style={{ margin: "0 0 12px", fontSize: 14, color: "#6b6a66" }}>{issue.intro}</p>
        {items.length === 0 ? <p style={{ fontSize: 14, color: "#6b6a66" }}>Nothing went live this week, so the draft has no items.</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr><th style={th}>#</th><th style={th}>Item</th><th style={th}>Line under it</th><th style={th}>Link</th></tr></thead>
            <tbody>{items.map((it, i) => (
              <tr key={`${it.href}-${i}`}><td style={td}>{i + 1}</td><td style={td}>{it.title}</td><td style={td}>{it.text}</td><td style={td}>{it.href ? <a href={it.href} target="_blank" rel="noreferrer" style={{ color: "#1c1c20" }}>{it.cta ?? "Open"}</a> : ""}</td></tr>
            ))}</tbody>
          </table>
        )}
        {issue.status === "draft" ? (
          <div style={{ display: "grid", gap: 12, marginTop: 16, paddingTop: 16, borderTop: "1px solid #e4e2db" }}>
            <form action={approveAndSendAction} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <input type="hidden" name="issue" value={String(issue.id)} />
              <label style={{ fontSize: 14, display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" name="confirm" /> I checked the preview, send it</label>
              <button type="submit" style={primary}>Approve and send to {recipients.length} subscriber{recipients.length === 1 ? "" : "s"}</button>
            </form>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <form action={sendTestAction}><input type="hidden" name="issue" value={String(issue.id)} /><button type="submit" style={button}>Send me a test copy ({NEWSLETTER_APPROVER})</button></form>
              <form action={rebuildDraftAction}><button type="submit" style={button}>Rebuild draft from the latest listings</button></form>
              <form action={skipWeekAction}><input type="hidden" name="issue" value={String(issue.id)} /><button type="submit" style={button}>Skip this week</button></form>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#6b6a66" }}>
              Every Thursday at 9:00 am the draft is rebuilt and you get a &quot;ready to approve&quot; email. Nothing goes to subscribers until you press Approve.
              {issue.testSentAt ? ` Last test copy: ${day(issue.testSentAt)}.` : ""}{issue.noticeSentAt ? ` Notice emailed: ${day(issue.noticeSentAt)}.` : ""}
            </p>
          </div>
        ) : (
          <p style={{ margin: "16px 0 0", fontSize: 14, color: "#6b6a66" }}>
            {issue.status === "sent" ? `Sent ${day(issue.sentAt)} to ${issue.sentCount ?? 0} subscriber${issue.sentCount === 1 ? "" : "s"}${issue.failedCount ? `, ${issue.failedCount} failed: ${issue.failedTo ?? ""}` : "."}` : "Skipped this week. The next draft comes on Thursday."}
          </p>
        )}
      </div>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>Preview</h2>
        <p style={{ fontSize: 14, color: "#6b6a66" }}>Exactly what a subscriber gets. The unsubscribe line at the bottom is different for each reader and works for real.</p>
        <iframe title="Newsletter preview" srcDoc={preview.html} style={{ width: "100%", height: 760, border: "1px solid #e4e2db", background: "#f3efe8" }} />
      </div>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>Past newsletters</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr><th style={th}>Week</th><th style={th}>Subject</th><th style={th}>Status</th><th style={th}>Sent to</th><th style={th}>When</th></tr></thead>
          <tbody>{history.map((h) => (
            <tr key={String(h.id)}><td style={td}>{weekLabel(new Date(h.weekOf))}</td><td style={td}>{h.subject}</td><td style={td}>{STATUS[h.status].label}</td><td style={td}>{h.status === "sent" ? `${h.sentCount ?? 0}${h.failedCount ? ` (${h.failedCount} failed)` : ""}` : ""}</td><td style={td}>{day(h.sentAt ?? h.updatedAt)}</td></tr>
          ))}</tbody>
        </table>
      </div>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>Unsubscribed ({unsubscribed})</h2>
        {gone.docs.length === 0 ? <p style={{ fontSize: 14, color: "#6b6a66" }}>Nobody has unsubscribed yet.</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr><th style={th}>Email</th><th style={th}>Name</th><th style={th}>Date</th></tr></thead>
            <tbody>{gone.docs.map((d) => (<tr key={d.id}><td style={td}>{d.email}</td><td style={td}>{d.name ?? ""}</td><td style={td}>{new Date(d.updatedAt).toISOString().slice(0, 10)}</td></tr>))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
