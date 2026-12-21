import "server-only";

import {cache} from "react";
import type {Itinerary} from "@/features/itinerary/model";
import {localItineraryRepository} from "@/features/itinerary/storage/local-json";
import {listSanityItineraries} from "@/sanity/content";

const list = cache(async (): Promise<Itinerary[]> => {
  let sanityItems: Itinerary[] | undefined;
  try {
    sanityItems = await listSanityItineraries();
  } catch (error) {
    console.error("Sanity trip read failed; using the local fallback.", error);
  }

  if (sanityItems && process.env.ITINERARY_CONTENT_SOURCE === "sanity") {
    return sanityItems.filter(item => item.status === "published");
  }

  const localItems = await localItineraryRepository.list();
  const bySlug = new Map((sanityItems ?? []).map(item => [item.slug, item]));
  for (const item of localItems) bySlug.set(item.slug, item);
  return [...bySlug.values()]
    .filter(item => item.status === "published")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
});

export const publicItineraryRepository = {
  list,
  async get(idOrSlug: string) {
    return (await list()).find((item) => item.id === idOrSlug || item.slug === idOrSlug) || null;
  },
};
