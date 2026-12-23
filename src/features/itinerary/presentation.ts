import type {Itinerary, ItineraryImage} from "@/features/itinerary/model";

const tripCardImages = new Map<string, ItineraryImage>([
  ["3-day-serengeti-ngorongoro-safari", {
    src: "/images/itineraries/golden-dream-safari-land-cruiser.webp",
    alt: "Golden Dream Safaris Land Cruiser with its pop-up roof open",
  }],
  ["4-days-northern-tanzania-joining-safari", {
    src: "/images/itineraries/cheetahs-on-termite-mound.webp",
    alt: "Two cheetahs on a termite mound in open grassland",
  }],
  ["5-days-northern-tanzania-joining-safari", {
    src: "/images/itineraries/cheetah-beside-safari-vehicle.webp",
    alt: "A cheetah looking over the edge of a safari vehicle",
  }],
  ["materuni-waterfalls-coffee-day-trip", {
    src: "/images/itineraries/materuni-waterfall.webp",
    alt: "Materuni Waterfall plunging down a forested cliff",
  }],
  ["ngorongoro-crater-day-trip", {
    src: "/images/itineraries/ngorongoro-crater-guide-and-guests.webp",
    alt: "A safari guide pointing out Ngorongoro Crater to two guests",
  }],
]);

export function getTripCardImage(slug: string, fallback: ItineraryImage): ItineraryImage {
  return tripCardImages.get(slug) ?? fallback;
}

export function formatItineraryDuration(itinerary: Pick<Itinerary, "durationDays" | "tripType">) {
  if (itinerary.tripType === "Day trip") return "Full day";
  if (itinerary.tripType === "Kilimanjaro trek" || itinerary.tripType === "Mount Meru trek") {
    return `${itinerary.durationDays} mountain days`;
  }
  const nights = Math.max(0, itinerary.durationDays - 1);
  return `${itinerary.durationDays} ${itinerary.durationDays === 1 ? "day" : "days"} · ${nights} ${nights === 1 ? "night" : "nights"}`;
}

export function itineraryPriceSuffix() {
  return "/pp";
}

export function formatItineraryPrice(
  itinerary: Pick<Itinerary, "startingPrice" | "currency" | "tripType">,
  options: {prefix?: "From" | "from"; unavailable?: string} = {},
) {
  if (typeof itinerary.startingPrice !== "number") return options.unavailable || "Price on request";
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: itinerary.currency,
    maximumFractionDigits: 0,
  }).format(itinerary.startingPrice);
  return `${options.prefix || "From"} ${amount}${itineraryPriceSuffix()}`;
}
