"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { trackEvent as trackMetaEvent } from "@/lib/metaPixel";
import { SIGNUP_DONE_KEY } from "@/components/auth/developer-signup-thanks";

// Same order as auth-form.tsx's buyer-facing PROVIDERS (Facebook, LinkedIn,
// Google) — the two were inconsistent before (this list only had Google and
// Facebook, in the opposite order), which is exactly what showed up as
// visually inconsistent once someone compared both login screens side by
// side. Facebook and LinkedIn are marked comingSoon (2026-09-23) — Facebook
// login itself works end to end, but Meta still restricts it to
// Admin/Developer/Tester-listed accounts until Business Verification clears,
// so it isn't usable by a real developer signing up yet; LinkedIn was never
// wired up. Only Google is live for everyone.
const SOCIAL_PROVIDERS = [
  {
    id: "google",
    label: "Continue with Google",
    comingSoon: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62Z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.98v2.33A9 9 0 0 0 9 18Z" />
        <path fill="#FBBC05" d="M3.95 10.7A5.41 5.41 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.03l2.97-2.33Z" />
        <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.97l2.97 2.33C4.66 5.17 6.65 3.58 9 3.58Z" />
      </svg>
    ),
  },
  {
    id: "facebook",
    label: "Continue with Facebook",
    comingSoon: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path fill="#1877F2" d="M18 9a9 9 0 1 0-10.4 8.89v-6.29H5.31V9h2.29V7.02c0-2.26 1.35-3.51 3.41-3.51.99 0 2.02.18 2.02.18v2.22h-1.14c-1.12 0-1.47.7-1.47 1.41V9h2.5l-.4 2.6h-2.1v6.29A9 9 0 0 0 18 9Z" />
      </svg>
    ),
  },
  {
    id: "linkedin_oidc",
    label: "Continue with LinkedIn",
    comingSoon: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <rect width="18" height="18" rx="2" fill="#0A66C2" />
        <path fill="#fff" d="M5.34 7.5H3.02V15h2.32V7.5ZM4.18 3.6a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7ZM15 15h-2.32v-4.06c0-.97-.02-2.21-1.35-2.21-1.35 0-1.56 1.05-1.56 2.14V15H7.45V7.5h2.23v1.03h.03c.31-.58 1.06-1.2 2.19-1.2 2.34 0 2.77 1.54 2.77 3.54V15Z" />
      </svg>
    ),
  },
];

// useSearchParams() in a client component opts the page out of static
// prerendering, and Next fails `next build` outright unless that read sits
// under a Suspense boundary. Without this wrapper every page rendering the
// form (/admin-login, /developers/login, /developers/register) errored at
// build time — which is what silently broke every Vercel deploy from the
// Google OAuth commit (38cdcd3, 2026-09-05) until it was caught on
// 2026-09-07. Kept here rather than in each page so a new page can't forget.
export function PayloadLoginForm(props: { mode?: "login" | "signup" }) {
  return (
    <Suspense fallback={null}>
      <PayloadLoginFormInner {...props} />
    </Suspense>
  );
}

// Same look as the buyer login/signup forms (AuthForm) on purpose — one
// consistent design across the whole site — but authenticates against
// Payload's own Users collection instead of Supabase, and lands in /cms
// rather than /account. Kept as a separate component (not a mode on
// AuthForm) so the buyer flow stays completely untouched.
function PayloadLoginFormInner({ mode = "login" }: { mode?: "login" | "signup" }) {
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();

  // Google sign-in failures redirect back here with ?error= (there's no
  // client-side state to carry it otherwise, since the whole round trip
  // goes through Google's own domain in between).
  useEffect(() => {
    const oauthError = searchParams.get("error");
    if (oauthError) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(oauthError);
      window.history.replaceState(null, "", window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmitLogin = async () => {
    const response = await fetch("/payload-api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const body = await response.json();
    if (!response.ok) {
      const message = body?.errors?.[0]?.message ?? body?.message;
      if (response.status === 403 && message?.toLowerCase().includes("verify")) {
        throw new Error("Please confirm your email first — check your inbox for the link we sent when you signed up.");
      }
      throw new Error(message ?? "Invalid email or password.");
    }
  };

  // A new account (any role) needs to confirm its email before it can log
  // in (see Users.ts's auth.verify) — so this only ever creates the
  // account and stops there. The linked company profile is created
  // automatically server-side (Users.ts's afterChange hook), not by a
  // second request here, since there's no authenticated session yet to make
  // one with.
  const onSubmitSignup = async () => {
    const createRes = await fetch("/payload-api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, full_name: fullName, role: "developer", company_name: companyName }),
    });
    const createBody = await createRes.json();
    if (!createRes.ok) {
      throw new Error(createBody?.errors?.[0]?.message ?? createBody?.message ?? "Couldn't create your account.");
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup") {
        await onSubmitSignup(); // throws when the account was not created
        trackMetaEvent("CompleteRegistration", { content_name: "developer" }); // Meta Pixel: a developer account was created
        try { sessionStorage.setItem(SIGNUP_DONE_KEY, email.trim() || "1"); } catch { /* storage blocked: the thank-you page still shows, only the GA event is skipped */ }
        window.location.href = "/developers/register/thank-you"; // thank-you page: tells them to confirm their email and sends the GA4 sign_up event
        return;
      }
      await onSubmitLogin();
      window.location.href = "/dashboard/overview";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div>
      <form className="static-page-form" onSubmit={onSubmit}>
        {mode === "signup" && (
          <>
            <label>
              <span className="sr-only">Your name</span>
              <input type="text" placeholder="Full name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </label>
            <label>
              <span className="sr-only">Company name</span>
              <input type="text" placeholder="Company name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </label>
          </>
        )}
        <label>
          <span className="sr-only">Email</span>
          <input type="email" placeholder="Email address" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">Password</span>
          <input type="password" placeholder="Password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {mode === "login" && (
          <p className="auth-forgot-password">
            <Link href="/developers/forgot-password">Forgot password?</Link>
          </p>
        )}
        {error && <p className="auth-error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
        </button>
      </form>

      <div className="auth-divider">Or continue with</div>
      <div className="auth-social-buttons">
        {SOCIAL_PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            type="button"
            className="auth-social-button"
            disabled={provider.comingSoon}
            aria-disabled={provider.comingSoon}
            onClick={() => {
              if (provider.comingSoon) return;
              if (provider.id === "google") {
                window.location.href = `/api/auth/admin-google?from=${encodeURIComponent(window.location.pathname)}`;
              }
            }}
          >
            {provider.icon}
            <span>
              {provider.label}
              {provider.comingSoon && <span className="auth-social-button-soon">Coming soon</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
