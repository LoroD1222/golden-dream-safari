import "server-only";

import {cache} from "react";
import {headers} from "next/headers";
import {notFound} from "next/navigation";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {getSanityDraftItinerary, listSafariCategories, listSanityDraftItinerarySummaries} from "@/sanity/content";
import {previewAuthorized} from "./preview-access";

const authorizePreview = cache(async () => {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host")?.split(":")[0] || "";
  if (!previewAuthorized(host, requestHeaders.get("authorization") || "")) notFound();
});

async function readDraft<T>(read: () => Promise<T>): Promise<T | undefined> {
  await authorizePreview();
  try {
    return await read();
  } catch (error) {
    console.error("Sanity draft preview request failed", error instanceof Error ? error.name : "Unknown error");
    return undefined;
  }
}

export const readSafariCategories = cache(async () => {
  try {
    return await listSafariCategories();
  } catch (error) {
    console.error("Could not read safari categories", error);
    return [];
  }
});

export const readWebsiteTrips = cache(() => getPublicItineraryRepository().list());
export const readWebsiteTrip = cache(async (slug: string) => (await readWebsiteTrips()).find(trip => trip.slug === slug) ?? null);
export const readPreviewCategories = cache(() => readDraft(() => listSafariCategories(true)));
export const readPreviewTrips = cache(() => readDraft(listSanityDraftItinerarySummaries));
export const readPreviewTrip = cache((slug: string) => readDraft(() => getSanityDraftItinerary(slug)));
