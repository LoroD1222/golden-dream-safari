"use client";

import Link from "next/link";
import {type FormEvent, useEffect, useRef, useState} from "react";
import {FigmaIcon} from "@/components/figma-icon";
import {trackMetaEvent} from "@/components/meta-pixel";
import {trackGoogleEvent} from "@/features/analytics/google-events";
import {readMetaClickId} from "@/features/analytics/meta-click";
import {quoteAttributionKeys, quoteDurationChoices, quoteTourTypes, quoteTripChoices, travelStyleValues} from "@/features/quote/model";

const steps = ["Trip plans", "Travellers", "Contact details"];
const stayLabels = ["Camping", "Mid-range lodge", "Luxury lodge"];
const travellerFields = [{key: "adults", label: "Adults", min: 1}, {key: "children", label: "Children", min: 0}] as const;

type QuoteWizardProps = {
  initialTrip?: string;
  initialArrival?: string;
  initialDeparture?: string;
  initialAdults?: number;
  initialMessage?: string;
};

export function QuoteWizard({initialTrip, initialArrival, initialDeparture, initialAdults, initialMessage}: QuoteWizardProps) {
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const moved = useRef(false);
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  const [data, setData] = useState({
    trip: initialTrip || "Wildlife safari",
    arrival: initialArrival || "",
    departure: initialArrival && initialDeparture ? initialDeparture : "",
    days: initialTrip === "Day trip" ? "1 day" : "5 days",
    adults: String(initialAdults ?? 2),
    children: "0",
    travelStyle: "Mid-range lodge",
    groupType: "Private",
    name: "",
    email: "",
    whatsapp: "",
    country: "",
    message: initialMessage || "",
    consent: false,
    website: "",
  });

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({preventScroll: true});
    form.current?.scrollIntoView({block: "start"});
  }, [step]);

  function goToStep(next: number) {
    moved.current = true;
    setError("");
    setStep(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    if (step === 1 && data.departure && (!data.arrival || data.departure < data.arrival)) {
      setError("Choose an arrival date on or before your departure.");
      return;
    }
    if (step < steps.length) {
      goToStep(step + 1);
      return;
    }
    const name = data.name.trim();
    if (name.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    submitting.current = true;
    setStatus("sending");
    setError("");
    let leadEventId: string | undefined;

    try {
      const query = new URLSearchParams(window.location.search);
      const attribution = Object.fromEntries(quoteAttributionKeys.flatMap(key => {
        const value = key === "fbclid" ? readMetaClickId(query.get(key)) : query.get(key)?.trim().slice(0, 500);
        return value ? [[key, value]] : [];
      }));
      const {trip, ...details} = data;
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {"content-type": "application/json"},
        body: JSON.stringify({
          ...details, name, email: data.email.trim(), trips: [trip],
          adults: Number(data.adults), children: Number(data.children), interests: [],
          preferredContact: data.whatsapp.trim() ? "WhatsApp" : "Email", attribution,
        }),
      });
      const payload = await response.json().catch(() => null) as {success?: boolean; message?: string; leadEventId?: string} | null;
      if (!response.ok || payload?.success !== true) {
        setError(payload?.message || "We couldn’t send your request. Please try again.");
        setStatus("ready");
        return;
      }
      leadEventId = payload.leadEventId;
      setStatus("sent");
    } catch {
      setError("We couldn’t send your request. Please try again or contact Victor on WhatsApp.");
      setStatus("ready");
      return;
    } finally {
      submitting.current = false;
    }
    if (leadEventId) trackMetaEvent("Lead", leadEventId);
    trackGoogleEvent("generate_lead");
  }

  if (status === "sent") return <div className="quote-sent" id="quote" role="status">
    <span aria-hidden><FigmaIcon name="quote-success" width={40}/></span>
    <h2>Asante! Your request is on its way.</h2>
    <p>Victor will review your trip details and reply with a proposal and price.</p>
    <a className="button button--dark" href="https://wa.me/255763571646">Message Victor on WhatsApp</a>
  </div>;

  return <form ref={form} className="quote-wizard" id="quote" onSubmit={submit} aria-busy={status === "sending"}>
    <div className="quote-top"><h2>Get a free quote</h2><span>Step {step} of {steps.length}</span></div>
    <ol className="quote-progress" aria-label="Inquiry progress">
      {steps.map((label, index) => <li className={index < step ? "is-active" : ""} aria-current={index + 1 === step ? "step" : undefined} key={label}>
        <span/><small>{label}</small>
      </li>)}
    </ol>

    {step === 1 && <div className="quote-step">
      <h3 ref={heading} tabIndex={-1}>When would you like to travel?</h3>
      <div className="field-row">
        <label>Trip type
          <select value={data.trip} onChange={event => {
            const trip = event.target.value;
            setData(current => ({...current, trip, days: trip === "Day trip" ? "1 day" : current.trip === "Day trip" ? "5 days" : current.days}));
          }}>
            {quoteTripChoices.map(trip => <option key={trip}>{trip}</option>)}
          </select>
        </label>
        <label>Arrival date (optional)
          <input type="date" value={data.arrival} onChange={event => setData({...data, arrival: event.target.value})}/>
        </label>
        {initialDeparture && <label>Departure date (optional)
          <input type="date" min={data.arrival || undefined} value={data.departure} onChange={event => setData({...data, departure: event.target.value})}/>
        </label>}
        <label>Trip length
          <select value={data.days} onChange={event => setData({...data, days: event.target.value})}>
            {quoteDurationChoices.map(days => <option key={days}>{days}</option>)}
          </select>
        </label>
        <label>Tour type
          <select value={data.groupType} onChange={event => setData({...data, groupType: event.target.value})}>
            {quoteTourTypes.map(type => <option key={type}>{type}</option>)}
          </select>
        </label>
      </div>
    </div>}

    {step === 2 && <div className="quote-step">
      <h3 ref={heading} tabIndex={-1}>Who’s travelling?</h3>
      <div className="field-row">
        {travellerFields.map(({key, label, min}) => <label key={key}>{label}
          <input type="number" required min={min} max={40} step={1} value={data[key]} onChange={event => setData({...data, [key]: event.target.value})}/>
        </label>)}
      </div>
      <label>Accommodation style
        <select value={data.travelStyle} onChange={event => setData({...data, travelStyle: event.target.value})}>
          {travelStyleValues.map((style, index) => <option key={style} value={style}>{stayLabels[index]}</option>)}
        </select>
      </label>
    </div>}

    {step === 3 && <div className="quote-step">
      <h3 ref={heading} tabIndex={-1}>Where can we send your quote?</h3>
      <div className="field-row">
        <label>Full name<input required minLength={2} maxLength={120} value={data.name} autoComplete="name" onChange={event => setData({...data, name: event.target.value})}/></label>
        <label>Email<input required type="email" maxLength={200} value={data.email} autoComplete="email" onChange={event => setData({...data, email: event.target.value})}/></label>
        <label>Country (optional)<input maxLength={100} value={data.country} autoComplete="country-name" onChange={event => setData({...data, country: event.target.value})}/></label>
        <label>WhatsApp (optional)<input type="tel" maxLength={50} value={data.whatsapp} autoComplete="tel" onChange={event => setData({...data, whatsapp: event.target.value})}/></label>
      </div>
      <label>Anything else? (optional)<textarea maxLength={3000} value={data.message} onChange={event => setData({...data, message: event.target.value})}/></label>
      <label className="honeypot" aria-hidden>Website<input tabIndex={-1} autoComplete="off" value={data.website} onChange={event => setData({...data, website: event.target.value})}/></label>
      <label className="consent"><input type="checkbox" required checked={data.consent} onChange={event => setData({...data, consent: event.target.checked})}/><span>I agree to the <Link href="/privacy" target="_blank">privacy policy</Link>.</span></label>
    </div>}

    {error && <p className="form-message" role="alert">{error}</p>}
    <div className="quote-navigation">
      {step > 1
        ? <button className="back-button" type="button" disabled={status === "sending"} onClick={() => goToStep(step - 1)}><FigmaIcon name="quote-back" width={18}/>Back</button>
        : <p>Free and no obligation.</p>}
      <button className="button button--orange" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : step === steps.length ? "Send my request" : "Continue"}
        <span className="button__arrow"><FigmaIcon name="quote-arrow" width={22}/></span>
      </button>
    </div>
  </form>;
}
