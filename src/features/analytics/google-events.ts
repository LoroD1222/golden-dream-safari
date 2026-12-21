"use client";

type GoogleEvent = "generate_lead" | "whatsapp_click" | "email_click" | "phone_click";

const tagManagerId = process.env.NEXT_PUBLIC_GTM_ID || "";
const analyticsId = process.env.NEXT_PUBLIC_GA4_ID || "";
export const googleTagManager = /^GTM-[A-Z0-9]+$/.test(tagManagerId) ? tagManagerId : "";
export const googleAnalytics = /^G-[A-Z0-9]+$/.test(analyticsId) ? analyticsId : "";
export const analyticsPreference = "golden-dream-google-analytics";

type GoogleWindow = Window & {dataLayer?: unknown[]};

export function googleDataLayer() {
  const browser = window as GoogleWindow;
  return browser.dataLayer ??= [];
}

export function sendGoogleCommand(...args: unknown[]): void;
export function sendGoogleCommand() {
  // Google Tag expects the documented gtag arguments object in its queue.
  // eslint-disable-next-line prefer-rest-params
  googleDataLayer().push(arguments);
}

export function trackGoogleEvent(event: GoogleEvent) {
  if ((!googleTagManager && !googleAnalytics) || !googleConsent() || window.location.pathname.startsWith("/preview")) return;
  if (googleTagManager) googleDataLayer().push({event});
  else sendGoogleCommand("event", event);
}

export function googleConsent() {
  try {
    return window.localStorage.getItem(analyticsPreference) === "allow";
  } catch {
    return false;
  }
}
