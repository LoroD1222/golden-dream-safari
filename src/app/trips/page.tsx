import type {Metadata} from "next";
import {TripsDirectory} from "@/components/trips-directory";
import {formatItineraryDuration, formatItineraryPrice} from "@/features/itinerary/presentation";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {getSafariCategory, readSafariFilters} from "@/features/safari/catalog";
import {SafariDirectoryPage, directoryDescription, directoryHero, directoryTitle, safariDirectoryGroups} from "@/features/safari/directory-page";
import type {SafariSearch} from "@/features/safari/safari-listing";
import {readSafariCategories} from "@/features/safari/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({searchParams}: {searchParams: Promise<SafariSearch>}): Promise<Metadata> {
  const query = await searchParams;
  const filtered = Object.keys(readSafariFilters(query)).length > 0 || (typeof query.category === "string" &&
    (getSafariCategory(query.category) || Object.hasOwn(categoryLabels, query.category)));
  return {
    title: directoryTitle,
    description: directoryDescription,
    alternates: {canonical: "/trips"},
    robots: filtered ? {index: false, follow: true} : undefined,
    openGraph: {title: directoryTitle, url: "/trips", images: [{url: directoryHero.src, alt: directoryHero.alt}]},
  };
}

const categoryLabels: Record<string, string> = {
  "joining-safari": "Joining Safari",
  "great-migration-north": "Great Migration North",
  "ndutu-calving-safari": "Ndutu Calving Safari",
  "private-safari": "Private Safari",
  kilimanjaro: "Kilimanjaro",
  "mount-meru": "Mount Meru",
  zanzibar: "Zanzibar",
  "day-trips": "Day trips",
};

export default async function TripsPage({searchParams}: {searchParams: Promise<SafariSearch>}) {
  const [query, itineraries, categories] = await Promise.all([searchParams, getPublicItineraryRepository().list(), readSafariCategories()]);
  const groups = safariDirectoryGroups(categories, itineraries);
  const legacySelection = typeof query.category === "string" ? categoryLabels[query.category] : undefined;
  const curatedSlugs = new Set(groups.flatMap(group => group.trips.map(trip => trip.slug)));
  const remaining = legacySelection ? itineraries : itineraries.filter(trip => !curatedSlugs.has(trip.slug));
  const kilimanjaroTrips = remaining
    .filter(item => item.status === "published" && item.tripType === "Kilimanjaro trek")
    .map(item => ({slug: item.slug, title: item.title.replace(" Kilimanjaro Climb", "").replace(" Kilimanjaro Hut Climb", ""), category: "Trek" as const, locations: item.routeFamily || "Mount Kilimanjaro", duration: formatItineraryDuration(item), price: formatItineraryPrice(item, {prefix: "from", unavailable: "Price on request"}), image: item.heroImage || "/images/kilimanjaro-packages/8-days-lemosho-route-kilimanjaro-scenic-climb.jpg"}));
  const safariItineraryTrips = remaining
    .filter(item => item.tripType === "Wildlife safari" || item.tripType === "Day trip")
    .map(item => ({slug: item.slug, title: item.tripType === "Day trip" ? item.title : item.title.replace(/ Safari$/, ""), category: item.tripType === "Day trip" ? "Day trip" as const : "Wildlife safari" as const, locations: item.destinations.join(" · "), duration: formatItineraryDuration(item), price: formatItineraryPrice(item, {prefix: "from", unavailable: "Price on request"}), image: item.heroImage || "/images/figma/1a5404c8-be64-44f5-a5b7-387aa4da50b3.png", routeFamily: item.routeFamily}));
  const mountMeruTrips = remaining
    .filter(item => item.tripType === "Mount Meru trek")
    .map(item => ({slug: item.slug, title: item.title.replace(" in Tanzania", ""), category: "Trek" as const, locations: "Mount Meru · Arusha National Park", duration: formatItineraryDuration(item), price: formatItineraryPrice(item, {prefix: "from", unavailable: "Price on request"}), image: item.heroImage || "/images/figma/6a496e48-5dd1-4dc8-8023-5c6bc0d6dfb4.png", routeFamily: item.routeFamily}));
  const zanzibarTrips = remaining
    .filter(item => item.tripType === "Zanzibar stay")
    .map(item => ({slug: item.slug, title: item.title, category: "Island" as const, locations: item.destinations.join(" · "), duration: formatItineraryDuration(item), price: formatItineraryPrice(item, {prefix: "from", unavailable: "Price on request"}), image: item.heroImage || "/images/figma/37543361-a611-4b4f-9167-4a63269c4632.png", routeFamily: item.routeFamily}));
  return <SafariDirectoryPage groups={groups} query={query} showSafariListing={!legacySelection}>
    {remaining.length || !curatedSlugs.size ? <TripsDirectory
      key={legacySelection || "All trips"}
      initialCategory={legacySelection || "All trips"}
      allowWildlifeFallback={!curatedSlugs.size}
      kilimanjaroTrips={kilimanjaroTrips}
      mountMeruTrips={mountMeruTrips}
      zanzibarTrips={zanzibarTrips}
      safariItineraryTrips={safariItineraryTrips}
      itinerarySlugs={remaining.map(item => item.slug)}
    /> : null}
  </SafariDirectoryPage>;
}
