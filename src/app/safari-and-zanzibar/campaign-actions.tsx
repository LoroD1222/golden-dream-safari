"use client";

import {useEffect, useRef, useState, type FormEvent} from "react";
import Link from "next/link";
import {ButtonLink} from "@/components/button-link";
import {FigmaIcon} from "@/components/figma-icon";
import {trackMetaEvent} from "@/components/meta-pixel";
import {trackGoogleEvent} from "@/features/analytics/google-events";
import {WhatsAppIcon} from "@/components/whatsapp-icon";
import {contactDetails} from "@/data/site";
import {quoteAttributionKeys, safariZanzibarPackages, safariZanzibarQuoteDuration, travelStyleValues, type SafariZanzibarPackageId} from "@/features/quote/model";
import {campaignWhatsAppMessage} from "./campaign";

const attributionStorageKey = "safari-and-zanzibar-attribution";

function getCampaignAttribution() {
  const params = new URLSearchParams(window.location.search);
  const current = Object.fromEntries(quoteAttributionKeys.flatMap(key => {
    const value = params.get(key)?.trim();
    return value ? [[key, value.slice(0, key === "fbclid" ? 500 : 180)]] : [];
  }));

  try {
    if (Object.keys(current).length) sessionStorage.setItem(attributionStorageKey, JSON.stringify(current));
    else return JSON.parse(sessionStorage.getItem(attributionStorageKey) ?? "{}") as typeof current;
  } catch {
    // Use the current URL when browser storage is unavailable.
  }

  return current;
}

export function CampaignWhatsApp({packageId, className = "", label = "WhatsApp Victor", showIcon = true}: {
  packageId: SafariZanzibarPackageId;
  className?: string;
  label?: string;
  showIcon?: boolean;
}) {
  const whatsappUrl = `${contactDetails.whatsapp}?text=${encodeURIComponent(campaignWhatsAppMessage(packageId))}`;
  return <a className={`zanzibar-whatsapp ${className}`.trim()} href={whatsappUrl} target="_blank" rel="noreferrer" onClick={() => trackMetaEvent("WhatsAppClick")}>
    {showIcon && <WhatsAppIcon/>}{label}
  </a>;
}

export function CampaignQuoteForm({packageId}: {packageId: SafariZanzibarPackageId}) {
  const card = useRef<HTMLElement>(null);
  const success = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  const [hasTravelDate, setHasTravelDate] = useState(false);
  const [formVisible, setFormVisible] = useState(true);

  useEffect(() => {
    getCampaignAttribution();
    if (/^(?:#quote){2,}$/.test(window.location.hash)) {
      window.history.replaceState(window.history.state, "", "#quote");
      card.current?.scrollIntoView();
    }
  }, []);

  useEffect(() => {
    const section = card.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status === "sent") success.current?.focus();
  }, [status]);

  function requestAnotherQuote() {
    setHasTravelDate(false);
    setStatus("ready");
    card.current?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || status === "sent") return;
    submitting.current = true;
    setStatus("sending");
    setError("");

    const form = new FormData(event.currentTarget);
    const attribution = getCampaignAttribution();
    const whatsapp = String(form.get("whatsapp") || "").trim();
    let leadEventId: string | undefined;

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          trips: ["Wildlife safari", "Zanzibar"],
          arrival: "",
          departure: "",
          days: safariZanzibarQuoteDuration,
          adults: Number(form.get("adults")),
          children: Number(form.get("children")),
          travelStyle: travelStyleValues[1],
          groupType: "Private",
          interests: [],
          name: String(form.get("name") || "").trim(),
          email: String(form.get("email") || "").trim(),
          whatsapp,
          country: "",
          preferredContact: whatsapp ? "WhatsApp" : "Email",
          message: String(form.get("message") || ""),
          consent: form.has("consent"),
          website: String(form.get("website") || ""),
          campaign: {packageId, travelDate: form.get("travelDate") || undefined, attribution},
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || data?.success !== true) {
        setError(!response.ok && typeof data?.message === "string" ? data.message : "We couldn’t send your request. Please try again or contact Victor on WhatsApp.");
        setStatus("ready");
        return;
      }
      leadEventId = data.leadEventId;
    } catch {
      setError("We couldn’t send your request. Please try again or contact Victor on WhatsApp.");
      setStatus("ready");
      return;
    } finally {
      submitting.current = false;
    }
    setStatus("sent");
    if (leadEventId) trackMetaEvent("Lead", leadEventId);
    trackGoogleEvent("generate_lead");
  }

  return <>
    <section id="quote" className="zanzibar-quote" ref={card} aria-labelledby="campaign-quote-title" tabIndex={-1}>
      {status === "sent" ? <div className="zanzibar-quote__success">
        <FigmaIcon name="quote-success" width={44}/>
        <h2 ref={success} tabIndex={-1} id="campaign-quote-title">Your request is in</h2>
        <p>Victor’s team will be in touch with a quote for your trip.</p>
        <div className="zanzibar-quote__actions">
          <button type="button" className="button button--orange" onClick={requestAnotherQuote}>Send another request</button>
          <CampaignWhatsApp packageId={packageId}/>
        </div>
      </div> : <>
        <h2 id="campaign-quote-title">Get a free quote</h2>
        <p>{safariZanzibarPackages[packageId].title}</p>
        <form onSubmit={submit} className="zanzibar-form" aria-busy={status === "sending"}>
          <div className="zanzibar-form__row">
            <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} required/></label>
            <label>Email<input name="email" type="email" autoComplete="email" maxLength={200} required/></label>
          </div>
          <div className="zanzibar-form__row zanzibar-form__row--travellers">
            <label>Adults<input name="adults" type="number" min={1} max={40} defaultValue={2} required/></label>
            <label>Children<input name="children" type="number" min={0} max={40} defaultValue={0} required/></label>
          </div>
          <div className="zanzibar-form__row">
            <label>
              <span>Travel date <small>(optional)</small></span>
              <input name="travelDate" type="date" data-empty={!hasTravelDate} onInput={event => setHasTravelDate(Boolean(event.currentTarget.value))}/>
            </label>
            <label><span>WhatsApp <small>(optional)</small></span><input name="whatsapp" type="tel" autoComplete="tel" maxLength={50}/></label>
          </div>
          <details className="zanzibar-form__notes">
            <summary>Add a note <span>(optional)</span></summary>
            <label className="sr-only" htmlFor="campaign-notes">Anything else we should know?</label>
            <textarea id="campaign-notes" name="message" rows={3} maxLength={3000}/>
          </details>
          <div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
          <label className="zanzibar-form__consent">
            <input name="consent" type="checkbox" required/>
            <span>I agree to be contacted about this trip. <Link href="/privacy">Privacy policy</Link></span>
          </label>
          {error && <p className="zanzibar-form__error" role="alert">{error}</p>}
          <button type="submit" className="button button--orange zanzibar-form__submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending request…" : "Request my quote"}
            <span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={20}/></span>
          </button>
        </form>
      </>}
    </section>
    {!formVisible && status !== "sent" && <div className="zanzibar-sticky">
      <ButtonLink href="#quote" variant="dark">Get a free quote</ButtonLink>
    </div>}
  </>;
}
