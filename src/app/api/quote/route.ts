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
import {legacySafariZanzibarOffer, quoteAttributionKeys, safariZanzibarPackageIds, safariZanzibarPackages, travelStyleValues} from "@/features/quote/model";

export const runtime = "nodejs";

const RESEND_DEFAULT_SENDER = "Golden Dream Safaris <info@golden-dream-safaris.com>";
const RESEND_DEFAULT_RECIPIENT = "goldendreamsafaris@gmail.com";
const RETIRED_QUOTE_RECIPIENT = "info@golden-dream-safaris.com";
const PORTAL_INQUIRY_URL = "https://safari-digital-portal.vercel.app/api/inquiries";

const quoteSchema = z.object({
  trips: z.array(z.enum(["Wildlife safari", "Kilimanjaro", "Mount Meru", "Zanzibar", "Day trip", "Not sure yet"])).min(1).max(6),
  arrival: z.string().trim().max(30).refine(value => !value || /^\d{4}-\d{2}-\d{2}$/.test(value)),
  departure: z.string().trim().max(30).refine(value => !value || /^\d{4}-\d{2}-\d{2}$/.test(value)),
  days: z.enum(["1 day", "2–3 days", "4–5 days", "6–7 days", "8+ days"]),
  adults: z.number().int().min(1).max(40),
  children: z.number().int().min(0).max(40),
  travelStyle: z.enum(travelStyleValues),
  groupType: z.enum(["Private", "Join a group", "No preference"]),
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
  tripSlug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional(),
  downloadIntent: z.boolean().optional(),
  campaign: z.object({
    offer: z.literal(legacySafariZanzibarOffer).optional(),
    packageId: z.enum(safariZanzibarPackageIds).optional(),
    travelDate: z.iso.date().optional(),
    travelMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    attribution: z.partialRecord(z.enum(quoteAttributionKeys), z.string().trim().max(500)),
  }).refine(campaign => Boolean(campaign.packageId || campaign.offer)).optional(),
}).superRefine((data, context) => {
  if (Boolean(data.arrival) !== Boolean(data.departure)) {
    context.addIssue({code: "custom", path: [data.arrival ? "departure" : "arrival"], message: "Provide both dates or leave both blank."});
  }
  if (data.arrival && data.departure && data.departure < data.arrival) {
    context.addIssue({code: "custom", path: ["departure"], message: "Departure must be on or after arrival."});
  }
  if (data.preferredContact === "WhatsApp" && !data.whatsapp) {
    context.addIssue({code: "custom", path: ["whatsapp"], message: "A WhatsApp number is required when WhatsApp is selected."});
  }
  if (data.campaign && data.email.length > 200) {
    context.addIssue({code: "custom", path: ["email"], message: "The email address must be at most 200 characters."});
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
type CampaignQuote = Quote & {campaign: NonNullable<Quote["campaign"]>};

function quoteMetaAttribution(request: NextRequest, quote: Quote, observedAt: number) {
  const fbclid = readMetaClickId(quote.campaign?.attribution.fbclid ?? quote.fbclid);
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

async function deliverCampaignInquiry(key: string, data: CampaignQuote, meta: ReturnType<typeof quoteMetaAttribution>) {
  const {packageId, attribution} = data.campaign;
  const {utm_source, utm_medium, utm_campaign} = attribution;
  const interestedIn = packageId
    ? safariZanzibarPackages[packageId].title
    : `${safariZanzibarPackages["8-day"].title} (one free day in Zanzibar)`;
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
        travel_dates: data.campaign.travelDate || data.campaign.travelMonth,
        travellers: `${data.adults} adults, ${data.children} children`,
        country: data.country,
        message: data.message,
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
    console.error("Safari Digital did not accept the campaign inquiry", response.status);
  } catch {
    console.error("Could not reach Safari Digital for campaign inquiry delivery");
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
  const itinerary = data.downloadIntent && data.tripSlug ? await getPublicItineraryRepository().get(data.tripSlug) : null;
  if (data.downloadIntent && (!itinerary || itinerary.status !== "published")) return NextResponse.json({message: "This trip is no longer available."}, {status: 404});
  if (itinerary && !getItineraryDownloadConfig(itinerary).enabled) return NextResponse.json({message: "PDF downloads are not available for this trip."}, {status: 403});
  const fingerprint = createHash("sha256").update(JSON.stringify([data.email, data.name, data.trips, data.arrival, data.message, data.campaign?.packageId ?? data.campaign?.offer, data.campaign?.travelDate ?? data.campaign?.travelMonth])).digest("hex");
  const duplicateAt = duplicates.get(fingerprint);
  if (duplicateAt && now - duplicateAt < DUPLICATE_WINDOW) return NextResponse.json({message: "This request was already sent recently."}, {status: 409});

  const portalKey = process.env.SAFARI_DIGITAL_INQUIRY_KEY?.trim();
  const meta = quoteMetaAttribution(request, data, now);
  if (data.campaign && !data.downloadIntent && portalKey) {
    duplicates.set(fingerprint, now);
    if (await deliverCampaignInquiry(portalKey, {...data, campaign: data.campaign}, meta)) {
      return NextResponse.json({success: true, message: "Your request was sent.", downloadAccess: false, delivery: "portal"});
    }
    duplicates.delete(fingerprint);
    return NextResponse.json({message: "Your request couldn’t be sent. Please try again or contact Victor on WhatsApp."}, {status: 502});
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || RESEND_DEFAULT_SENDER;
  const recipients = process.env.RESEND_TO_EMAIL?.split(",").map(email => email.trim())
    .filter(email => email && email.toLowerCase() !== RETIRED_QUOTE_RECIPIENT);
  const to = recipients?.length ? recipients : [RESEND_DEFAULT_RECIPIENT];
  if (!apiKey) return NextResponse.json({message: "Email delivery is not configured yet. Please use WhatsApp or email us directly."}, {status: 503});

  const resend = new Resend(apiKey);
  const fields = [
    ["Name", data.name], ["Email", data.email], ["WhatsApp", data.whatsapp], ["Country", data.country],
    ["Trip", data.trips.join(" + ")],
    ["Dates", data.arrival && data.departure ? `${data.arrival} to ${data.departure}` : "Flexible"],
    ["Length", data.days],
    ["Travellers", `${data.adults} adults, ${data.children} children`],
    ["Travel style", data.campaign ? "To be discussed" : data.travelStyle],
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
  const subject = data.campaign ? `Safari + Zanzibar quote request from ${data.name}` : `Quote request from ${data.name}: ${data.trips.join(" + ")}`;
  duplicates.set(fingerprint, now);
  const result = await resend.emails.send({from, to, replyTo: data.email, subject, html, text}).catch(() => null);
  if (!result || result.error || !result.data?.id) {
    duplicates.delete(fingerprint);
    return NextResponse.json({message: "Your request couldn’t be sent. Please try again or contact Victor on WhatsApp."}, {status: 502});
  }

  const leadEventId = data.downloadIntent ? undefined : `${data.campaign ? "campaign" : "contact"}-quote:${result.data.id}`;
  if (leadEventId) {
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
  const response = NextResponse.json({success: true, message: "Your request was sent.", downloadAccess: Boolean(data.downloadIntent), leadEventId});
  if (data.downloadIntent && data.tripSlug) {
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
