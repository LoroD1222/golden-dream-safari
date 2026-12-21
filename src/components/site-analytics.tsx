"use client";

import Script from "next/script";
import Link from "next/link";
import {Analytics} from "@vercel/analytics/next";
import {usePathname} from "next/navigation";
import {useEffect, useRef, useSyncExternalStore} from "react";
import {analyticsPreference, googleAnalytics, googleDataLayer, googleTagManager, sendGoogleCommand, trackGoogleEvent} from "@/features/analytics/google-events";
import "./site-analytics.css";

const preferencesChanged = "golden-dream-analytics-preference";
const configured = Boolean(googleTagManager || googleAnalytics);

function subscribe(callback: () => void) {
  window.addEventListener(preferencesChanged, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(preferencesChanged, callback);
    window.removeEventListener("storage", callback);
  };
}

function getPreference() {
  try { return window.localStorage.getItem(analyticsPreference) || "unset"; }
  catch { return "decline"; }
}

function setPreference(preference: "allow" | "decline") {
  try {
    window.localStorage.setItem(analyticsPreference, preference);
    window.dispatchEvent(new Event(preferencesChanged));
  } catch { /* Keep tracking off if consent cannot be stored. */ }
  if (preference === "decline") window.location.reload();
}

function GoogleTracking() {
  const pathname = usePathname();
  const preference = useSyncExternalStore(subscribe, getPreference, () => "initial");
  const enabled = preference === "allow";
  const initialized = useRef(false);
  const lastPage = useRef("");
  useEffect(() => {
    if (!enabled) return;
    if (!initialized.current) {
      initialized.current = true;
      if (googleTagManager) googleDataLayer().push({"gtm.start": Date.now(), event: "gtm.js"});
      else {
        sendGoogleCommand("js", new Date());
        sendGoogleCommand("config", googleAnalytics, {send_page_view: false});
      }
    }
    if (!googleTagManager && pathname && lastPage.current !== pathname) {
      lastPage.current = pathname;
      sendGoogleCommand("event", "page_view", {page_location: window.location.origin + pathname});
    }
    const contactClicked = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.protocol === "mailto:") trackGoogleEvent("email_click");
      else if (anchor.protocol === "tel:") trackGoogleEvent("phone_click");
      else if (["wa.me", "api.whatsapp.com", "web.whatsapp.com"].includes(anchor.hostname)) trackGoogleEvent("whatsapp_click");
    };
    document.addEventListener("click", contactClicked);
    return () => document.removeEventListener("click", contactClicked);
  }, [enabled, pathname]);

  if (!enabled) {
    if (preference === "unset") return <aside className="google-consent" aria-label="Google Analytics preference">
      <p>Allow Google Analytics to measure how visitors use the site? <Link href="/privacy">Privacy policy</Link></p>
      <div><button type="button" onClick={() => setPreference("allow")}>Allow</button><button type="button" onClick={() => setPreference("decline")}>Decline</button></div>
    </aside>;
    return pathname === "/cookies" && preference === "decline" ? <div className="section-shell"><button type="button" onClick={() => setPreference("allow")}>Allow Google Analytics</button></div> : null;
  }

  const src = googleTagManager ? `https://www.googletagmanager.com/gtm.js?id=${googleTagManager}` : `https://www.googletagmanager.com/gtag/js?id=${googleAnalytics}`;
  return <><Script src={src} strategy="afterInteractive"/>{pathname === "/cookies" && <div className="section-shell"><button type="button" onClick={() => setPreference("decline")}>Turn off Google Analytics</button></div>}</>;
}

export function SiteAnalytics() {
  const pathname = usePathname();
  if (!pathname || pathname === "/preview" || pathname.startsWith("/preview/") || pathname.startsWith("/admin")) return null;
  return <><Analytics/>{configured && <GoogleTracking/>}</>;
}
