"use client";

import {useEffect, useRef, useState, type FormEvent} from "react";
import Link from "next/link";
import {ButtonLink} from "@/components/button-link";
import {FigmaIcon} from "@/components/figma-icon";
import {trackMetaEvent} from "@/components/meta-pixel";
import {trackGoogleEvent} from "@/features/analytics/google-events";
import {WhatsAppIcon} from "@/components/whatsapp-icon";
import {contactDetails} from "@/data/site";
import {portalQuoteEmailMaxLength, quoteAttributionKeys, safariZanzibarAccommodationStyles, safariZanzibarPackageIds, safariZanzibarPackages, travelStyleValues, type SafariZanzibarPackageId} from "@/features/quote/model";
import {campaignWhatsAppMessage} from "./campaign";

const attributionStorageKey = "safari-and-zanzibar-attribution";
const totalSteps = 3;
const initialQuote = {travelDate: "", adults: "2", children: "0", accommodation: "Mid-range", name: "", email: "", country: "", consent: false};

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
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const focusStep = useRef(false);
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [step, setStep] = useState(1);
  const [quote, setQuote] = useState(() => ({...initialQuote, packageId}));
  const [error, setError] = useState("");
  const [formVisible, setFormVisible] = useState(true);
  const isContactStep = step === totalSteps;
  const selectedPackage = safariZanzibarPackages[quote.packageId];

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

  useEffect(() => {
    if (!focusStep.current) return;
    focusStep.current = false;
    stepHeading.current?.focus();
  }, [step]);

  function goToStep(next: number) {
    focusStep.current = true;
    setError("");
    setStep(next);
  }

  function requestAnotherQuote() {
    setQuote({...initialQuote, packageId});
    setStatus("ready");
    goToStep(1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || status === "sent") return;
    if (!isContactStep) {
      goToStep(step + 1);
      return;
    }
    const name = quote.name.trim();
    const country = quote.country.trim();
    if (name.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!country) {
      setError("Please enter your country.");
      return;
    }
    submitting.current = true;
    setStatus("sending");
    setError("");

    const form = new FormData(event.currentTarget);
    const attribution = getCampaignAttribution();
    let leadEventId: string | undefined;

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          trips: ["Wildlife safari", "Zanzibar"],
          arrival: "",
          departure: "",
          days: `${selectedPackage.days} days`,
          adults: Number(quote.adults),
          children: Number(quote.children),
          travelStyle: travelStyleValues[1],
          groupType: "Private",
          interests: [],
          name,
          email: quote.email.trim(),
          whatsapp: "",
          country,
          preferredContact: "Email",
          message: "",
          consent: quote.consent,
          website: String(form.get("website") || ""),
          campaign: {
            packageId: quote.packageId,
            travelDate: quote.travelDate || undefined,
            accommodation: quote.accommodation,
            attribution,
          },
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
          <CampaignWhatsApp packageId={quote.packageId}/>
        </div>
      </div> : <>
        <h2 id="campaign-quote-title">Get a free quote</h2>
        <p>{selectedPackage.title}</p>
        <form onSubmit={submit} className="zanzibar-form" aria-labelledby="campaign-quote-title" aria-busy={status === "sending"}>
          <div className="zanzibar-form__progress">
            <span>Step {step} of {totalSteps}</span>
            <progress aria-label="Inquiry progress" value={step} max={totalSteps}/>
          </div>
          {step === 1 && <div className="zanzibar-form__step">
            <h3 tabIndex={-1} ref={stepHeading}>When would you like to travel?</h3>
            <div className="zanzibar-form__row">
              <label>
                <span>Arrival date <small>(optional)</small></span>
                <input name="travelDate" type="date" value={quote.travelDate}
                  onChange={event => setQuote({...quote, travelDate: event.target.value})}/>
              </label>
              <label>Trip length
                <select name="package" value={quote.packageId}
                  onChange={event => setQuote({...quote, packageId: event.target.value as SafariZanzibarPackageId})}>
                  {safariZanzibarPackageIds.map(id => <option key={id} value={id}>{safariZanzibarPackages[id].days} days</option>)}
                </select>
              </label>
            </div>
            <dl className="zanzibar-form__tour"><dt>Tour type</dt><dd>Private safari</dd></dl>
          </div>}
          {step === 2 && <div className="zanzibar-form__step">
            <h3 tabIndex={-1} ref={stepHeading}>Who’s travelling?</h3>
            <div className="zanzibar-form__row zanzibar-form__row--travellers">
              <label>Adults<input name="adults" type="number" min={1} max={40} value={quote.adults} required
                onChange={event => setQuote({...quote, adults: event.target.value})}/></label>
              <label>Children<input name="children" type="number" min={0} max={40} value={quote.children} required
                onChange={event => setQuote({...quote, children: event.target.value})}/></label>
            </div>
            <label>Accommodation style
              <select name="accommodation" value={quote.accommodation}
                onChange={event => setQuote({...quote, accommodation: event.target.value})}>
                {safariZanzibarAccommodationStyles.map(style => <option key={style} value={style}>{style}</option>)}
              </select>
            </label>
          </div>}
          {isContactStep && <div className="zanzibar-form__step">
            <h3 tabIndex={-1} ref={stepHeading}>Where can we send your quote?</h3>
            <div className="zanzibar-form__row">
              <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} required
                value={quote.name} onChange={event => setQuote({...quote, name: event.target.value})}/></label>
              <label>Email<input name="email" type="email" autoComplete="email" maxLength={portalQuoteEmailMaxLength} required
                value={quote.email} onChange={event => setQuote({...quote, email: event.target.value})}/></label>
            </div>
            <label>Country<input name="country" autoComplete="country-name" maxLength={100} required
              value={quote.country} onChange={event => setQuote({...quote, country: event.target.value})}/></label>
            <div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
            <label className="zanzibar-form__consent">
              <input name="consent" type="checkbox" required checked={quote.consent}
                onChange={event => setQuote({...quote, consent: event.target.checked})}/>
              <span>I agree to be contacted about this trip. <Link href="/privacy" target="_blank" rel="noreferrer">Privacy policy</Link></span>
            </label>
          </div>}
          {error && <p className="zanzibar-form__error" role="alert">{error}</p>}
          <div className="zanzibar-form__actions">
            {step > 1 && <button type="button" className="zanzibar-form__back" disabled={status === "sending"} onClick={() => goToStep(step - 1)}>Back</button>}
            <button type="submit" className="button button--orange zanzibar-form__submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending inquiry…" : isContactStep ? "Send my inquiry" : "Continue"}
              <span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={20}/></span>
            </button>
          </div>
        </form>
      </>}
    </section>
    {!formVisible && status !== "sent" && <div className="zanzibar-sticky">
      <ButtonLink href="#quote" variant="dark">Get a free quote</ButtonLink>
    </div>}
  </>;
}
