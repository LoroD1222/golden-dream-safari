import type {ItinerarySummary} from "@/features/itinerary/model";
import {months, type SafariFilters} from "./catalog";

export function tripFilterPrice(trip: ItinerarySummary, preview: boolean) {
  if (trip.catalog?.ratesProposed && !preview) return undefined;
  if (typeof trip.startingPrice === "number") return trip.startingPrice;
  const publishedRates = trip.catalog && !trip.catalog.ratesProposed;
  if (!preview && !publishedRates) return undefined;
  const amounts = (trip.priceTiers ?? []).flatMap(tier => {
    const amount = /^\$([\d,]+)$/.exec(tier.price.trim())?.[1];
    return amount ? [Number(amount.replaceAll(",", ""))] : [];
  });
  return amounts.length ? Math.min(...amounts) : undefined;
}

export function filterSafariTrips(trips: ItinerarySummary[], filters: SafariFilters, preview: boolean) {
  return trips.filter(trip => {
    const price = filters.price ? tripFilterPrice(trip, preview) : undefined;
    return (!filters.duration || trip.durationDays === Number(filters.duration)) &&
      (!filters.month || trip.catalog?.months?.includes(filters.month)) &&
      (!filters.price || (price !== undefined && price <= Number(filters.price))) &&
      (!filters.accommodation || trip.catalog?.accommodation?.includes(filters.accommodation)) &&
      (!filters.destination || trip.destinations.includes(filters.destination)) &&
      (!filters.interest || trip.catalog?.interests?.includes(filters.interest));
  });
}

export function safariFilterOptions(trips: ItinerarySummary[], preview: boolean) {
  const ordered = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));
  const prices = trips.flatMap(trip => {
    const amount = tripFilterPrice(trip, preview);
    return amount === undefined ? [] : [amount];
  });
  const ceilings = [...new Set([500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, Math.ceil(Math.max(0, ...prices) / 500) * 500])].sort((a, b) => a - b);
  return {
    duration: [...new Set(trips.map(t => t.durationDays))].sort((a, b) => a - b).map(String),
    month: months.filter(month => trips.some(t => t.catalog?.months?.includes(month))),
    price: prices.length ? ceilings.filter(p => p >= Math.min(...prices) && p <= Math.ceil(Math.max(...prices) / 500) * 500).map(String) : [],
    accommodation: ordered(trips.flatMap(t => t.catalog?.accommodation ?? [])),
    destination: ordered(trips.flatMap(t => t.destinations)),
    interest: ordered(trips.flatMap(t => t.catalog?.interests ?? [])),
  };
}
