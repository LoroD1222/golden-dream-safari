import type {MetadataRoute} from "next";
import {siteOrigin} from "@/data/site";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {readSafariCategories} from "@/features/safari/server";
import {getSafariCategory} from "@/features/safari/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const core = ["", "/trips", "/kilimanjaro", "/reviews", "/about", "/contact", "/terms", "/privacy", "/cookies", "/disclaimer"];
  const [trips, categories] = await Promise.all([getPublicItineraryRepository().list(), readSafariCategories()]);
  return [...core.map(path => ({url: `${siteOrigin}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "weekly" as const : "monthly" as const, priority: path === "" ? 1 : .7})),
    ...categories.filter(item => getSafariCategory(item.slug) && item.seo?.index !== false && (!item.seo?.canonical || item.seo.canonical === `${siteOrigin}/${item.slug}`)).map(item => ({url: `${siteOrigin}/${item.slug}`, lastModified: new Date(item.updatedAt)})),
    ...trips.filter(trip => trip.status === "published" && trip.seo?.index !== false && (!trip.seo?.canonical || trip.seo.canonical === `${siteOrigin}/trips/${trip.slug}`)).map(trip => ({url: `${siteOrigin}/trips/${trip.slug}`, lastModified: new Date(trip.updatedAt), changeFrequency: "monthly" as const, priority: .8}))];
}
