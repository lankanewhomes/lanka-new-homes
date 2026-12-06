"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getLandingPage, getStoredUtmParams, getTrafficSource, trackEvent } from "@/lib/ga4";

// Written by the developer sign-up form (payload-login-form.tsx) the moment the account is created, read here, never put in the URL.
export const SIGNUP_DONE_KEY = "lnh-dev-signup";
const SIGNUP_TRACKED_KEY = "lnh-dev-signup-tracked";
// The id of the inline script <GoogleAnalytics> renders when the tag is mounted (see deferred-google-tags.tsx).
const GA_READY_SELECTOR = "#_next-ga-init";

// The card on /developers/register/thank-you. Fires the GA4 recommended `sign_up` event once per sign-up: only when the form left its flag
// in sessionStorage (so opening the URL by hand never counts), and only once GA is on the page. GA loads on the first tap or after at most
// 4 seconds, and `sendGAEvent` drops anything sent before that, so this waits (up to 15 s) instead of firing on mount. The flag is marked
// as sent only after the event goes out, so a refresh before that retries and a refresh after it does not count twice. The owner's own
// browser is never counted (trackEvent skips it, see src/lib/internal-traffic.ts); bots never load GA, so nothing is sent for them.
export function DeveloperSignupThanks() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    let signedUp = false;
    try {
      const done = sessionStorage.getItem(SIGNUP_DONE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the browser-only flag after mount
      if (done && done !== "1") setEmail(done);
      signedUp = !!done && !sessionStorage.getItem(SIGNUP_TRACKED_KEY);
    } catch {
      return; // storage blocked: skip the event rather than risk counting a page view as a sign-up
    }
    if (!signedUp) return;

    const send = () => {
      try { sessionStorage.setItem(SIGNUP_TRACKED_KEY, "1"); } catch { /* ignore */ }
      const { utm_campaign } = getStoredUtmParams();
      trackEvent("sign_up", {
        method: "email",
        role: "developer",
        landing_page: getLandingPage(),
        traffic_source: getTrafficSource(),
        ...(utm_campaign ? { utm_campaign } : {}),
      });
    };

    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (document.querySelector(GA_READY_SELECTOR)) {
        window.clearInterval(timer);
        send();
      } else if (tries >= 60) {
        window.clearInterval(timer);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="signup-thanks" style={{ textAlign: "center" }}>
      <h2 className="login-card-title">Check your email</h2>
      <p className="auth-success">
        {email ? <>We sent a confirmation link to <strong>{email}</strong>.</> : "We sent a confirmation link to your inbox."} Open it to activate your account, then log in.
      </p>
      <p className="login-card-note">No email after a few minutes? Check your spam folder, or write to developers@lankanewhomes.com.</p>
      <Link href="/developers/login" className="signup-thanks-button">Go to log in</Link>
    </div>
  );
}
