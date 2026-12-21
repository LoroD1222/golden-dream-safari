import "server-only";

import {defineQuery} from "groq";
import type {AccommodationRecord, Review, ReviewCategory, SiteSettings} from "@/features/content/model";
import type {Itinerary, ItinerarySummary} from "@/features/itinerary/model";
import type {SafariCategory} from "@/features/safari/category";
import {sanityClient} from "@/sanity/client";

const imageProjection = `"src": image.asset->url, alt, caption`;
const seoProjection = `title, description, canonical, index, socialTitle, socialDescription, socialImage{${imageProjection}}`;

const safariCategoriesQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamSafariCategory"] | order(order asc, _updatedAt desc) {
    "slug": slug.current, title, heading, introduction, body, cta, order, "updatedAt": _updatedAt,
    featuredImage{${imageProjection}}, seo{${seoProjection}}, faqs[]{question, answer},
    "tripSlugs": trips[]->slug.current,
    "relatedSlugs": relatedCategories[]->slug.current,
    links[]{label, href}
  }
`);

const reviewCategoriesQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamReviewCategory"] | order(order asc, _updatedAt desc) {
    "id": _id, name, "slug": slug.current, description, status, order,
    "createdAt": _createdAt, "updatedAt": _updatedAt
  }
`);

const reviewsQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamReview"] | order(order asc, _updatedAt desc) {
    "id": _id, title, quote, rating, author, authorLocation, meta, travelDate,
    publishedDate, travelerType, source, sourceUrl, sourceReviewId, originalLanguage,
    translated, "categoryIds": categories[]._ref, "tripSlugs": trips[]->slug.current,
    images[]{${imageProjection}}, reply, replyAuthor, replyDate, verified,
    featuredOnHomepage, featuredOnTripPages, status, order,
    "createdAt": _createdAt, "updatedAt": _updatedAt
  }
`);

const accommodationsQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamAccommodation"] | order(order asc, _updatedAt desc) {
    "id": _id, name, "slug": slug.current, category, location, description,
    images[]{${imageProjection}}, website, availabilityNote, status, order,
    "createdAt": _createdAt, "updatedAt": _updatedAt
  }
`);

const settingsQuery = defineQuery(/* groq */ `
  *[_id == "goldenDreamSettings"][0] {
    "id": _id,
    company {name, description, "logo": logo.image.asset->url, email, phone, whatsapp, website, location},
    tripDefaults,
    reviews {pageTitle, pageIntroduction, "heroImage": heroImage.image.asset->url, sourceName, sourceUrl, aggregateRating, aggregateCount},
    "updatedAt": _updatedAt
  }
`);

const itinerarySummaryProjection = /* groq */ `
    "slug": slug.current, title, tripType,
    "heroImage": heroImage.image.asset->url, "heroImageAlt": heroImage.alt,
    catalog{ "category": category->slug.current, months, accommodation, interests, start, finish, cta, ratesProposed },
    durationDays, destinations, startingPrice, currency, status,
    priceTiers[]{_key, name, price, suffix, description}
`;

const itineraryProjection = /* groq */ `
    ${itinerarySummaryProjection},
    "id": _id, sourceId, sourcePath, sourceUrl, routeFamily, summary, seo{${seoProjection}},
    overviewTitle, overviewParagraphs, highlights,
    galleryImages[defined(image.asset->url)]{${imageProjection}},
    routeStops[]{_key, name, label, description, dayNumber, "coordinates": {"lat": coordinates.lat, "lng": coordinates.lng}},
    days[]{
      "id": _key, dayNumber, title, summary, narrative, habitat, driveTime, distance,
      activityLevel, "meals": coalesce(meals, []),
      "activities": coalesce(activities[]{"id": _key, title, description, time, location}, []),
      "accommodationIds": accommodations[]._ref,
      accommodation {name, category, location, description, "image": image.asset->url},
      "image": image.image.asset->url, "imageAlt": image.alt, dropOffNote
    },
    "inclusions": coalesce(inclusions, []), "exclusions": coalesce(exclusions, []), onRequestItems, priceIntroduction,
    optionalExperiences[]{_key, name, price, note}, travelStyle,
    practicalInformation, packingNotes, bookingConditions,
    faqs[]{_key, question, answer},
    "relatedTripSlugs": relatedTrips[]->slug.current,
    "createdAt": _createdAt, "updatedAt": _updatedAt
`;

const itinerariesQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamItinerary"] | order(_updatedAt desc) {${itineraryProjection}}
`);

const itinerarySummariesQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamItinerary"] | order(_updatedAt desc) {${itinerarySummaryProjection}}
`);

const itineraryBySlugQuery = defineQuery(/* groq */ `
  *[_type == "goldenDreamItinerary" && slug.current == $slug] | order(_updatedAt desc)[0] {${itineraryProjection}}
`);

export async function listSanityReviewCategories() {
  return sanityClient.fetch<ReviewCategory[]>(reviewCategoriesQuery);
}

export async function listSanityReviews() {
  return sanityClient.fetch<Review[]>(reviewsQuery);
}

export async function listSanityAccommodations() {
  return sanityClient.fetch<AccommodationRecord[]>(accommodationsQuery);
}

export async function getSanitySettings() {
  return sanityClient.fetch<SiteSettings | null>(settingsQuery);
}

function getEditorialClient(preview: boolean) {
  if (!preview) return sanityClient;
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token || process.env.VERCEL_ENV === "production") throw new Error("Sanity draft preview is unavailable");
  return sanityClient.withConfig({token, useCdn: false, maxRetries: 1});
}

function editorialQueryOptions(preview: boolean) {
  return preview
    ? {perspective: "drafts" as const, cache: "no-store" as const, timeout: 6_000}
    : {perspective: "published" as const, cache: "no-store" as const, signal: AbortSignal.timeout(10_000)};
}

export async function listSafariCategories(preview = false) {
  return getEditorialClient(preview).fetch<SafariCategory[]>(safariCategoriesQuery, {}, editorialQueryOptions(preview));
}

type SanityItinerary<T> = Omit<T, "startingPrice" | "heroImage" | "heroImageAlt"> & {
  startingPrice: number | null;
  heroImage: string | null;
  heroImageAlt: string | null;
};

function normalizeItinerary<T>(item: SanityItinerary<T>) {
  return {
    ...item,
    startingPrice: typeof item.startingPrice === "number" ? item.startingPrice : undefined,
    heroImage: item.heroImage ?? undefined,
    heroImageAlt: item.heroImage ? item.heroImageAlt?.trim() || undefined : undefined,
  };
}

export async function listSanityItineraries(): Promise<Itinerary[]> {
  const items = await sanityClient.fetch<SanityItinerary<Itinerary>[]>(itinerariesQuery, {}, editorialQueryOptions(false));
  return items.map(normalizeItinerary<Itinerary>);
}

export async function listSanityDraftItinerarySummaries(): Promise<ItinerarySummary[]> {
  const items = await getEditorialClient(true).fetch<SanityItinerary<ItinerarySummary>[]>(itinerarySummariesQuery, {}, editorialQueryOptions(true));
  return items.map(normalizeItinerary<ItinerarySummary>);
}

export async function getSanityDraftItinerary(slug: string): Promise<Itinerary | null> {
  const item = await getEditorialClient(true).fetch<SanityItinerary<Itinerary> | null>(itineraryBySlugQuery, {slug}, editorialQueryOptions(true));
  return item ? normalizeItinerary<Itinerary>(item) : null;
}
