import "server-only";

import {cache} from "react";
import {headers} from "next/headers";
import {notFound} from "next/navigation";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {listSafariCategories, listSanityItineraries} from "@/sanity/content";
import {previewAuthorized} from "./preview-access";

const authorizePreview = cache(async () => {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host")?.split(":")[0] || "";
  if (!previewAuthorized(host, requestHeaders.get("authorization") || "")) notFound();
});

export const readSafariCategories = cache(async (preview = false) => {
  if (preview) {
    await authorizePreview();
    return listSafariCategories(true);
  }
  try {
    return await listSafariCategories();
  } catch (error) {
    console.error("Could not read safari categories", error);
    return [];
  }
});

export const readWebsiteTrips = cache(async (preview = false) => {
  if (!preview) return getPublicItineraryRepository().list();
  await authorizePreview();
  return listSanityItineraries(true);
});
