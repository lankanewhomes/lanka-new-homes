"use server";

import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "../../../../../../payload.config";
import { prepareWeeklyIssue, sendNewsletterIssue, sendNewsletterTest, skipNewsletterIssue } from "@/lib/newsletter-weekly";
import { getSession } from "../../_data/session";

// Buttons on /dashboard/newsletter (owner, 2026-11-29: the owner approves the weekly newsletter, then it is sent). Admin only.
// Each action runs, then redirects back to the page with a one-line notice. The redirect is outside the try block on purpose:
// Next's redirect works by throwing, so a catch around it would swallow it.
const PAGE = "/dashboard/newsletter";
const back = (message: string, ok: boolean): never => redirect(`${PAGE}?${new URLSearchParams({ notice: message, ok: ok ? "1" : "0" })}`);
const issueId = (form: FormData) => String(form.get("issue") ?? "").trim();
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function adminPayload() {
  const session = await getSession();
  if (session?.role !== "admin") redirect("/developers/login");
  return getPayload({ config });
}

export async function sendTestAction(form: FormData) {
  const payload = await adminPayload();
  let message = "";
  let ok = false;
  try {
    const r = await sendNewsletterTest(payload, issueId(form));
    message = `Test copy sent to ${r.to}. The issue is still a draft.`;
    ok = true;
  } catch (e) {
    message = `Test copy failed: ${errorText(e)}`;
  }
  back(message, ok);
}

export async function approveAndSendAction(form: FormData) {
  const payload = await adminPayload();
  if (form.get("confirm") !== "on") back("Tick the box to confirm, then press Approve and send.", false);
  let message = "";
  let ok = false;
  try {
    const r = await sendNewsletterIssue(payload, issueId(form));
    if (r.mode === "live") {
      message = `Sent to ${r.sent} of ${r.recipients} subscribers${r.failed.length ? `, ${r.failed.length} failed (see the issue)` : ""}.`;
      ok = r.failed.length === 0;
    } else if (r.mode === "test") {
      message = `This is not the live site, so one sample went to the test inbox (${r.testInbox}) and the issue stays a draft.`;
    } else {
      message = `Nothing sent: ${r.why}.`;
    }
  } catch (e) {
    message = `Send failed: ${errorText(e)}`;
  }
  back(message, ok);
}

export async function rebuildDraftAction() {
  const payload = await adminPayload();
  let message = "";
  let ok = false;
  try {
    const r = await prepareWeeklyIssue(payload);
    message = r.action === "unchanged" ? `This week's issue was already ${r.issue.status}, so it was left alone.` : `Draft ${r.action} from the latest listings.`;
    ok = r.action !== "unchanged";
  } catch (e) {
    message = `Rebuild failed: ${errorText(e)}`;
  }
  back(message, ok);
}

export async function skipWeekAction(form: FormData) {
  const payload = await adminPayload();
  let message = "";
  let ok = false;
  try {
    await skipNewsletterIssue(payload, issueId(form));
    message = "This week's newsletter is marked skipped. Nothing was sent.";
    ok = true;
  } catch (e) {
    message = `Skip failed: ${errorText(e)}`;
  }
  back(message, ok);
}
