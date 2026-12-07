"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { shouldSkipAnalytics } from "@/lib/bots";

// GA4 + GTM are ~200 KiB of third-party script that competed with the hero image on first load (PageSpeed,
// 2026-10-01: mobile 68, LCP 6.1 s). Load them once the page has finished loading and the browser is idle —
// or on the first interaction, whichever comes first. dataLayer is created straight away so events fired
// before the tags arrive are queued and replayed, not lost.
export function DeferredGoogleTags({ gaId, gtmId }: { gaId?: string; gtmId?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Bots and automated browsers never load Google Analytics (owner, 2026-11-02: fake "users" from data-centre towns). Real browsers, even
    // from a data centre or a VPN, load it as before.
    if (shouldSkipAnalytics(navigator.userAgent, navigator.webdriver)) return;
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    // The idle timer only counts while the page is on screen. Facebook and Instagram open every shared link from their own servers (Prineville,
    // Luleå, Forest City, Boardman, Dublin, Fort Worth) in a Chrome nobody is looking at; GA4 recorded those as ~270 "users" in 28 days with
    // 0-3 seconds of engagement, which pulled the site average down (owner, 2026-12-06). A real visitor who opens the page in a background tab
    // still gets counted as soon as they switch to it (visibilitychange), or when they touch the page.
    const onVisible = () => { if (document.visibilityState === "visible") go(); };
    const timer = window.setTimeout(() => { if (document.visibilityState === "visible") go(); }, 4000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      events.forEach((e) => window.removeEventListener(e, go));
    };
  }, []);

  if (!ready) return null;
  return (
    <>
      {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
    </>
  );
}
