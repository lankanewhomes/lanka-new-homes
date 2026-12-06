import type { Metadata } from "next";
import Link from "next/link";
import { AuthBoxes, AuthSplitPage } from "@/components/auth/auth-split-page";
import { DeveloperSignupThanks } from "@/components/auth/developer-signup-thanks";
import { withSocial } from "@/lib/seo";

export const metadata: Metadata = withSocial({
  title: "Thank you for registering",
  robots: { index: false, follow: false },
}, { path: "/developers/register/thank-you" });

const NEXT_STEPS = [
  { title: "Confirm your email", body: "Open the link we just sent. Your account is active as soon as you do." },
  { title: "We review your profile", body: "A new company profile starts pending until our team approves it." },
  { title: "See your enquiries and publish", body: "Buyer enquiries for your projects show their full contact details once you are registered, and you can add listings, plans and pricing from your dashboard." },
] as const;

// Where /developers/register sends a developer right after the account is created (payload-login-form.tsx). Same layout as the register and
// confirm-email pages. Not indexed. The GA4 `sign_up` event is sent by DeveloperSignupThanks.
export default function DeveloperThankYouPage() {
  return (
    <AuthSplitPage
      label="Thank you for registering"
      headline="Thank you."
      sub="Your account and company profile are created. One last step and your dashboard is ready."
      ctas={<Link href="/for-developers" className="fdv-cta-secondary fdv-hero-explore-link">Why list with us</Link>}
      below={<AuthBoxes title="What happens next." lede="Three steps from here to a live listing." items={NEXT_STEPS} />}
    >
      <DeveloperSignupThanks />
    </AuthSplitPage>
  );
}
