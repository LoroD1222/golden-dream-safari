"use client";

import Link from "next/link";
import {type FormEvent, useEffect, useRef, useState, useSyncExternalStore} from "react";
import {FigmaIcon} from "@/components/figma-icon";
import {trackMetaEvent} from "@/components/meta-pixel";
import {contactDetails} from "@/data/site";
import {trackGoogleEvent} from "@/features/analytics/google-events";
import {readMetaClickId} from "@/features/analytics/meta-click";
import {portalQuoteEmailMaxLength, quoteAttributionKeys, quoteComfortChoices, quoteMaxDurationDays, quoteTravelTimingMaxLength, quoteTripChoices} from "@/features/quote/model";

const combinedTrips = [
  {value: "Wildlife safari,Zanzibar", label: "Safari and Zanzibar"},
  {value: "Wildlife safari,Kilimanjaro", label: "Safari and Kilimanjaro"},
  {value: "Wildlife safari,Kilimanjaro,Zanzibar", label: "Safari, Kilimanjaro and Zanzibar"},
];

const subscribeToHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

type QuoteFormProps = {
  initialTrip?: string;
  initialItinerary?: {slug: string; title: string};
  initialTiming?: string;
  initialAdults?: number;
  initialMessage?: string;
};

export function QuoteForm({initialTrip, initialItinerary, initialTiming, initialAdults, initialMessage}: QuoteFormProps) {
  const submitting = useRef(false);
  const success = useRef<HTMLHeadingElement>(null);
  const hydrated = useSyncExternalStore(subscribeToHydration, clientSnapshot, serverSnapshot);
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  const [itinerary, setItinerary] = useState(initialItinerary);

  useEffect(() => {
    if (status === "sent") success.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || submitting.current || status !== "ready") return;

    const fields = new FormData(event.currentTarget);
    const read = (key: string) => String(fields.get(key) ?? "").trim();
    const duration = Number(read("duration"));
    const params = new URLSearchParams(window.location.search);
    const attribution = Object.fromEntries(quoteAttributionKeys.flatMap(key => {
      const value = key === "fbclid" ? readMetaClickId(params.get(key)) : params.get(key)?.trim().slice(0, 180);
      return value ? [[key, value]] : [];
    }));
    const quote = {
      name: `${read("firstName")} ${read("lastName")}`,
      email: read("email"),
      whatsapp: read("whatsapp"),
      trips: read("experience").split(","),
      travelTiming: read("travelTiming"),
      arrival: "",
      departure: "",
      days: "",
      durationDays: duration || undefined,
      adults: Number(read("adults")),
      children: Number(read("children")),
      comfortPreference: read("comfort"),
      groupType: "No preference",
      interests: [],
      country: "",
      preferredContact: "Email",
      message: read("message"),
      consent: fields.has("consent"),
      website: read("website"),
      tripSlug: itinerary?.slug,
      attribution,
    };

    submitting.current = true;
    setStatus("sending");
    setError("");
    let leadEventId: string | undefined;
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {"content-type": "application/json"},
        body: JSON.stringify(quote),
      });
      const result = await response.json().catch(() => null) as {success?: boolean; message?: string; leadEventId?: string} | null;
      if (!response.ok || result?.success !== true) throw new Error(result?.message || "Your request could not be sent. Please try again.");
      leadEventId = result.leadEventId;
      setStatus("sent");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Your request could not be sent. Please try again.");
      setStatus("ready");
      submitting.current = false;
      return;
    }
    if (leadEventId) trackMetaEvent("Lead", leadEventId);
    trackGoogleEvent("generate_lead");
  }

  if (status === "sent") return <div className="quote-sent" id="quote" role="status">
    <span aria-hidden><FigmaIcon name="quote-success" width={40}/></span>
    <h1 ref={success} tabIndex={-1}>Asante! Your request is on its way.</h1>
    <p>Victor will review your trip details and reply with a proposal and a price.</p>
    <a className="button button--dark" href={contactDetails.whatsapp}>Message Victor on WhatsApp</a>
  </div>;

  return <form id="quote" className="quote-form" aria-labelledby="quote-title" method="post" onSubmit={submit}>
    <header className="quote-form__header">
      <h1 id="quote-title">Get a free quote</h1>
      <p>Tell us what you have in mind for Tanzania. We’ll reply with a proposal and a price.</p>
    </header>

    {itinerary && <div className="quote-itinerary">
      <div><small>Selected itinerary</small><Link href={`/trips/${itinerary.slug}`}>{itinerary.title}</Link></div>
      <button type="button" aria-label="Remove selected itinerary" disabled={status === "sending"} onClick={() => {setItinerary(undefined); setError("");}}>Remove</button>
    </div>}

    <fieldset className="quote-form__section" disabled={status === "sending"}>
      <legend>Your contact details</legend>
      <div className="quote-form__grid">
        <label><span>First name <span aria-hidden>*</span></span><input name="firstName" autoComplete="given-name" maxLength={59} pattern=".*\S.*" required/></label>
        <label><span>Last name <span aria-hidden>*</span></span><input name="lastName" autoComplete="family-name" maxLength={59} pattern=".*\S.*" required/></label>
        <label><span>Email address <span aria-hidden>*</span></span><input name="email" type="email" autoComplete="email" maxLength={portalQuoteEmailMaxLength} required/></label>
        <label><span>Phone or WhatsApp <span className="quote-form__optional">(optional)</span></span><input name="whatsapp" type="tel" autoComplete="tel" maxLength={50} placeholder="Include your country code"/></label>
      </div>
    </fieldset>

    <fieldset className="quote-form__section" disabled={status === "sending"}>
      <legend>Your trip</legend>
      <div className="quote-form__grid">
        <label><span>Trip experience <span aria-hidden>*</span></span>
          <select name="experience" defaultValue={initialTrip ?? ""} required>
            <option value="" disabled>Choose an experience</option>
            {quoteTripChoices.filter(choice => choice !== "Not sure yet").map(choice => <option key={choice}>{choice}</option>)}
            {combinedTrips.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
            <option>Not sure yet</option>
          </select>
        </label>
        <label>Preferred comfort
          <select name="comfort" defaultValue="">
            <option value="">Select a preference</option>
            {quoteComfortChoices.map(choice => <option key={choice}>{choice}</option>)}
          </select>
        </label>
        <label className="quote-form__wide">Travel month or dates
          <input name="travelTiming" defaultValue={initialTiming} maxLength={quoteTravelTimingMaxLength} placeholder="e.g. July 2027 or 10–18 July"/>
        </label>
        <div className="quote-form__grid quote-form__counts quote-form__wide">
          <label><span>Adults <span aria-hidden>*</span></span><input name="adults" type="number" inputMode="numeric" min={1} max={40} defaultValue={initialAdults ?? 2} required/></label>
          <label>Children<input name="children" type="number" inputMode="numeric" min={0} max={40} defaultValue={0}/></label>
          <label>Days available<input name="duration" type="number" inputMode="numeric" min={1} max={quoteMaxDurationDays}/></label>
        </div>
        <label className="quote-form__wide">Anything else we should know?
          <textarea name="message" defaultValue={initialMessage} rows={3} maxLength={3000} placeholder="Places you’d like to visit, special occasions or questions"/>
        </label>
      </div>
    </fieldset>

    <label className="honeypot" aria-hidden>Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <label className="quote-form__consent">
      <input name="consent" type="checkbox" required disabled={status === "sending"}/>
      <span>I agree to the <Link href="/privacy" target="_blank">privacy policy</Link>.</span>
    </label>
    {error && <p className="quote-form__error" role="alert">{error}</p>}
    <button className="button button--orange" type="submit" disabled={!hydrated || status !== "ready"}>
      {status === "sending" ? "Sending…" : "Send my quote request"}
      <span className="button__arrow" aria-hidden><FigmaIcon name="quote-arrow" width={22}/></span>
    </button>
  </form>;
}
