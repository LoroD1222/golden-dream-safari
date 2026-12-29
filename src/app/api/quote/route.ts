import {createHash} from "node:crypto";
import {isIP} from "node:net";
import {after, NextRequest, NextResponse} from "next/server";
import {Resend} from "resend";
import {z} from "zod";
import {siteOrigin} from "@/data/site";
import {formatMetaClickCookie, metaClickCookieName, readMetaClickCookie, readMetaClickId} from "@/features/analytics/meta-click";
import {sendMetaWebsiteLead} from "@/features/analytics/meta-lead";
import {createItineraryAccessToken, itineraryAccessCookieName, itineraryAccessCookieOptions} from "@/features/itinerary/access";
import {getItineraryDownloadConfig} from "@/features/itinerary/download-config";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {legacySafariZanzibarOffer, portalQuoteEmailMaxLength, quoteAttributionKeys, quoteComfortChoices, quoteDurationChoices, quoteMaxDurationDays, quoteTourTypes, quoteTravelTimingMaxLength, quoteTripChoices, safariZanzibarAccommodationStyles, safariZanzibarPackageIds, safariZanzibarPackages, travelStyleValues} from "@/features/quote/model";

export const runtime = "nodejs";

const RESEND_DEFAULT_SENDER = "Golden Dream Safaris <info@golden-dream-safaris.com>";
const RESEND_DEFAULT_RECIPIENT = "goldendreamsafaris@gmail.com";
const RETIRED_QUOTE_RECIPIENT = "info@golden-dream-safaris.com";
const PORTAL_INQUIRY_URL = "https://safari-digital-portal.vercel.app/api/inquiries";
const quoteDate = z.union([z.literal(""), z.iso.date()]);
const attributionFields = z.partialRecord(z.enum(quoteAttributionKeys), z.string().trim().max(500));

const quoteSchema = z.object({
  trips: z.array(z.enum(quoteTripChoices)).min(1).max(6),
  arrival: z.string().trim().pipe(quoteDate),
  departure: z.string().trim().pipe(quoteDate),
  travelTiming: z.string().trim().max(quoteTravelTimingMaxLength).optional(),
  days: z.enum(["", ...quoteDurationChoices, "2–3 days", "4–5 days", "6–7 days", "8+ days"]),
  durationDays: z.number().int().min(1).max(quoteMaxDurationDays).optional(),
  adults: z.number().int().min(1).max(40),
  children: z.number().int().min(0).max(40),
  travelStyle: z.enum(travelStyleValues).optional(),
  comfortPreference: z.enum(["", ...quoteComfortChoices]).optional(),
  groupType: z.enum(quoteTourTypes),
  interests: z.array(z.enum(["The Big Five", "Great Migration", "Photography", "Honeymoon", "Travelling with kids", "Vegetarian or special diet"])).max(10),
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  whatsapp: z.string().trim().max(50),
  country: z.string().trim().max(100),
  preferredContact: z.enum(["WhatsApp", "Email"]),
  message: z.string().trim().max(3000),
  consent: z.literal(true),
  website: z.string().max(0),
  fbclid: z.string().optional(),
  attribution: attributionFields.optional(),
  tripSlug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional(),
  downloadIntent: z.boolean().optional(),
  campaign: z.object({
    offer: z.literal(legacySafariZanzibarOffer).optional(),
    packageId: z.enum(safariZanzibarPackageIds).optional(),
    travelDate: z.iso.date().optional(),
    travelMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    accommodation: z.enum(safariZanzibarAccommodationStyles).optional(),
    attribution: attributionFields,
  }).refine(campaign => Boolean(campaign.packageId || campaign.offer)).optional(),
}).superRefine((data, context) => {
  if (data.departure && !data.arrival) {
    context.addIssue({code: "custom", path: ["arrival"], message: "Please add an arrival date or clear the departure date."});
  }
  if (data.arrival && data.departure && data.departure < data.arrival) {
    context.addIssue({code: "custom", path: ["departure"], message: "Departure must be on or after arrival."});
  }
  if (data.preferredContact === "WhatsApp" && !data.whatsapp) {
    context.addIssue({code: "custom", path: ["whatsapp"], message: "A WhatsApp number is required when WhatsApp is selected."});
  }
  if (data.campaign && data.email.length > portalQuoteEmailMaxLength) {
    context.addIssue({code: "custom", path: ["email"], message: `The email address must be at most ${portalQuoteEmailMaxLength} characters.`});
  }
  if (data.travelStyle === undefined && (data.comfortPreference === undefined || data.downloadIntent)) {
    context.addIssue({code: "custom", path: ["travelStyle"], message: "Choose a travel style or leave your comfort preference open."});
  }
  if (data.downloadIntent) {
    if (!data.tripSlug) context.addIssue({code: "custom", path: ["tripSlug"], message: "A trip is required."});
    if (!data.arrival || !data.departure) context.addIssue({code: "custom", path: ["arrival"], message: "Preferred travel dates are required."});
    if (data.message.length < 10) context.addIssue({code: "custom", path: ["message"], message: "Tell us a little about your trip."});
  }
});

const attempts = new Map<string, number[]>();
const duplicates = new Map<string, number>();
const RATE_WINDOW = 15 * 60 * 1000;
const DUPLICATE_WINDOW = 10 * 60 * 1000;
const MAX_BODY_BYTES = 25_000;

function pruneTracking(now: number) {
  if (attempts.size > 5_000) {
    for (const [key, timestamps] of attempts) {
      const recent = timestamps.filter(timestamp => now - timestamp < RATE_WINDOW);
      if (recent.length) attempts.set(key, recent); else attempts.delete(key);
    }
  }
  if (duplicates.size > 5_000) {
    for (const [key, timestamp] of duplicates) if (now - timestamp >= DUPLICATE_WINDOW) duplicates.delete(key);
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, character => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"}[character] || character));
}

function row(label: string, value: string) {
  return `<tr><td style="padding:9px 12px;color:#6f675d;border-bottom:1px solid #eee9e2">${escapeHtml(label)}</td><td style="padding:9px 12px;font-weight:600;border-bottom:1px solid #eee9e2">${escapeHtml(value || "—")}</td></tr>`;
}

type Quote = z.infer<typeof quoteSchema>;

function quoteMetaAttribution(request: NextRequest, quote: Quote, observedAt: number) {
  const fbclid = readMetaClickId(quote.campaign?.attribution.fbclid ?? quote.attribution?.fbclid ?? quote.fbclid);
  const clickCookie = readMetaClickCookie(request.cookies.get(metaClickCookieName)?.value);
  const forwardedFor = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",", 1)[0]?.trim();
  return {
    fbclid,
    fbc: clickCookie ?? (fbclid ? formatMetaClickCookie(fbclid, observedAt) : undefined),
    fbp: request.cookies.get("_fbp")?.value.slice(0, 200),
    clientIp: ip && isIP(ip) ? ip : undefined,
    userAgent: request.headers.get("user-agent")?.slice(0, 1000),
  };
}

function quoteTravelDates(data: Quote) {
  if (data.campaign) return data.campaign.travelDate || data.campaign.travelMonth;
  if (data.departure) return `${data.arrival} to ${data.departure}`;
  return data.arrival || data.travelTiming || undefined;
}

function quoteLength(data: Quote) {
  if (!data.durationDays) return data.days;
  return data.durationDays === 1 ? "1 day" : `${data.durationDays} days`;
}

async function deliverPortalInquiry(key: string, data: Quote, meta: ReturnType<typeof quoteMetaAttribution>, itinerary?: {title: string; url: string}) {
  const campaign = data.campaign;
  const {utm_source, utm_medium, utm_campaign} = campaign?.attribution ?? data.attribution ?? {};
  const interestedIn = campaign?.packageId
    ? safariZanzibarPackages[campaign.packageId].title
    : campaign ? `${safariZanzibarPackages["8-day"].title} (one free day in Zanzibar)` : itinerary?.title ?? data.trips.join(" + ");
  const length = quoteLength(data);
  const lengthLabel = !data.durationDays && data.trips.includes("Wildlife safari") ? "Safari length" : "Trip length";
  const comfort = data.comfortPreference ?? data.travelStyle;
  const tripDetails = campaign
    ? [campaign.accommodation && `Accommodation preference: ${campaign.accommodation}`]
    : [
      itinerary && `Itinerary page: ${itinerary.url}`,
      itinerary && `Trip interests: ${data.trips.join(" + ")}`,
      length && `${lengthLabel}: ${length}`,
      `Tour type: ${data.groupType}`,
      comfort && `Accommodation: ${comfort}`,
      `Preferred reply: ${data.preferredContact}`,
      data.interests.length && `Interests: ${data.interests.join(", ")}`,
    ];
  const message = [...tripDetails, data.message].filter(Boolean).join("\n");
  try {
    const response = await fetch(PORTAL_INQUIRY_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Portal-Key": key},
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.whatsapp,
        interested_in: interestedIn,
        travel_dates: quoteTravelDates(data),
        travellers: `${data.adults} adults, ${data.children} children`,
        country: data.country,
        message,
        utm_source,
        utm_medium,
        utm_campaign,
        fbclid: meta.fbclid,
        fbc: meta.fbc,
        fbp: meta.fbp,
        client_ip_address: meta.clientIp,
        client_user_agent: meta.userAgent,
      }),
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.ok === true) return true;
    console.error("Safari Digital did not accept the website inquiry", response.status);
  } catch {
    console.error("Could not reach Safari Digital for website inquiry delivery");
  }
  return false;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  pruneTracking(now);
  const recent = (attempts.get(ip) || []).filter(timestamp => now - timestamp < RATE_WINDOW);
  if (recent.length >= 5) return NextResponse.json({message: "Too many requests. Please wait a few minutes and try again."}, {status: 429, headers: {"Retry-After": "900"}});
  attempts.set(ip, [...recent, now]);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) return NextResponse.json({message: "The request is too large."}, {status: 413});

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({message: "Invalid request."}, {status: 400}); }
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({message: "Please check the required fields and try again."}, {status: 400});

  const data = parsed.data;
  const itinerary = data.tripSlug ? await getPublicItineraryRepository().get(data.tripSlug) : null;
  if (data.tripSlug && !itinerary) {
    const message = data.downloadIntent ? "This trip is no longer available." : "This itinerary is no longer available. Remove it to send a general inquiry.";
    return NextResponse.json({message}, {status: 404});
  }
  if (data.downloadIntent && itinerary && !getItineraryDownloadConfig(itinerary).enabled) return NextResponse.json({message: "PDF downloads are not available for this trip."}, {status: 403});
  const itineraryDetails = itinerary ? {title: itinerary.title, url: `${siteOrigin}/trips/${itinerary.slug}`} : undefined;
  const fingerprint = createHash("sha256").update(JSON.stringify([
    data.email, data.name, data.trips, quoteTravelDates(data), quoteLength(data), data.message,
    data.campaign?.packageId ?? data.campaign?.offer, data.campaign?.travelDate ?? data.campaign?.travelMonth,
    itinerary?.slug, Boolean(data.downloadIntent),
  ])).digest("hex");
  const duplicateAt = duplicates.get(fingerprint);
  if (duplicateAt && now - duplicateAt < DUPLICATE_WINDOW) return NextResponse.json({message: "This request was already sent recently."}, {status: 409});

  const portalKey = process.env.SAFARI_DIGITAL_INQUIRY_KEY?.trim();
  const meta = quoteMetaAttribution(request, data, now);
  if (!data.downloadIntent && portalKey && data.email.length <= portalQuoteEmailMaxLength) {
    duplicates.set(fingerprint, now);
    // The portal already emails the client and sends its Meta Lead when configured.
    if (await deliverPortalInquiry(portalKey, data, meta, itineraryDetails)) {
      return NextResponse.json({success: true, message: "Your request was sent.", downloadAccess: false, delivery: "portal"});
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || RESEND_DEFAULT_SENDER;
  const recipients = process.env.RESEND_TO_EMAIL?.split(",").map(email => email.trim())
    .filter(email => email && email.toLowerCase() !== RETIRED_QUOTE_RECIPIENT);
  const to = recipients?.length ? recipients : [RESEND_DEFAULT_RECIPIENT];
  if (!apiKey) {
    duplicates.delete(fingerprint);
    return NextResponse.json({message: "Email delivery is not available right now. Please use WhatsApp or try again later."}, {status: 503});
  }

  const resend = new Resend(apiKey);
  const fields = [
    ["Name", data.name], ["Email", data.email], ["WhatsApp", data.whatsapp], ["Country", data.country],
    ...(itineraryDetails ? [["Itinerary", itineraryDetails.title], ["Itinerary page", itineraryDetails.url]] : []),
    ["Trip", data.trips.join(" + ")],
    ["Dates", !data.campaign && quoteTravelDates(data) || "Flexible"],
    ["Length", quoteLength(data)],
    ["Travellers", `${data.adults} adults, ${data.children} children`],
    ["Travel style", data.campaign ? data.campaign.accommodation ?? "To be discussed" : data.comfortPreference ?? data.travelStyle ?? ""],
    ["Group type", data.groupType], ["Interests", data.interests.join(", ")],
    ["Preferred reply", data.preferredContact], ["Message", data.message],
  ];
  if (data.campaign) {
    fields.push(["Package", safariZanzibarPackages[data.campaign.packageId ?? "8-day"].title]);
    if (!data.campaign.packageId) fields.push(["Offer", "One free day in Zanzibar"]);
    fields.push(data.campaign.travelMonth && !data.campaign.travelDate
      ? ["Preferred travel month", data.campaign.travelMonth]
      : ["Preferred travel date", data.campaign.travelDate || "Flexible"]);
    for (const key of quoteAttributionKeys) {
      const value = data.campaign.attribution[key];
      if (value) fields.push([key, value]);
    }
  }

  const html = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#141210"><div style="background:#0b0907;color:white;padding:24px 28px;border-radius:18px 18px 0 0"><p style="color:#ef8a33;margin:0 0 8px">Golden Dream Safaris</p><h1 style="margin:0;font-size:28px">New quote request</h1></div><table style="width:100%;border-collapse:collapse;background:#faf9f7">${fields.map(([label, value]) => row(label, value)).join("")}</table><p style="padding:18px 24px;color:#6f675d">Submitted from the Golden Dream website quote form.</p></div>`;
  const text = [`New quote request from ${data.name}`, ...fields.slice(1).map(([label, value]) => `${label}: ${value || "-"}`)].join("\n");
  const subject = data.campaign ? `Safari + Zanzibar quote request from ${data.name}` : `Quote request from ${data.name}: ${itineraryDetails?.title ?? data.trips.join(" + ")}`;
  duplicates.set(fingerprint, now);
  const result = await resend.emails.send({from, to, replyTo: data.email, subject, html, text}).catch(() => null);
  if (!result || result.error || !result.data?.id) {
    duplicates.delete(fingerprint);
    return NextResponse.json({message: "Your request couldn’t be sent. Please try again or contact Victor on WhatsApp."}, {status: 502});
  }

  const form = data.campaign ? "campaign" : "contact";
  const leadEventId = data.downloadIntent ? undefined : `${form}-quote:${result.data.id}`;
  if (leadEventId) {
    // The Resend message ID lets operators reconcile this fallback without logging visitor details.
    console.warn("Quote delivered by email fallback", {form, resendId: result.data.id});
    const lead = {
      eventId: leadEventId,
      eventTime: Math.floor(Date.now() / 1000),
      sourceUrl: `${siteOrigin}${data.campaign ? "/safari-and-zanzibar" : "/contact"}`,
      email: data.email,
      userAgent: meta.userAgent,
      clientIp: meta.clientIp,
      fbc: meta.fbc,
      fbp: meta.fbp,
    };
    after(() => sendMetaWebsiteLead(lead));
  }
  const response = NextResponse.json({
    success: true,
    message: "Your request was sent.",
    downloadAccess: Boolean(data.downloadIntent),
    delivery: leadEventId ? "email_fallback" : undefined,
    leadEventId,
  });
  if (data.downloadIntent && data.tripSlug && data.travelStyle) {
    response.cookies.set(itineraryAccessCookieName(data.tripSlug), createItineraryAccessToken(data.tripSlug, Date.now(), undefined, {
      arrival: data.arrival,
      departure: data.departure,
      adults: data.adults,
      children: data.children,
      travelStyle: data.travelStyle,
    }), itineraryAccessCookieOptions);
  }
  return response;
}
