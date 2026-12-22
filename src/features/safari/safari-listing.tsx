import Image from "next/image";
import Link from "next/link";
import {FigmaIcon} from "@/components/figma-icon";
import type {ItinerarySummary, ItineraryImage} from "@/features/itinerary/model";
import {formatItineraryDuration, getTripCardImage} from "@/features/itinerary/presentation";
import {readSafariFilters, safariFilterKeys} from "./catalog";
import type {SafariCategory} from "./category";
import {filterSafariTrips, safariFilterOptions, tripFilterPrice} from "./filters";
import "./safari-category.css";

export type SafariSearch = Record<string, string | string[] | undefined>;

const labels = {duration: "Duration", month: "Travel month", price: "Budget per person (USD)", accommodation: "Accommodation", destination: "Destination", interest: "Interest"};
const dollars = (value: number) => new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0}).format(value);

export function tripsInSafariCategory(category: SafariCategory, trips: ItinerarySummary[]) {
  const index = new Map(trips.map(trip => [trip.slug, trip]));
  const slugs = new Set([...(category.tripSlugs ?? []), ...trips.filter(trip => trip.catalog?.category === category.slug).map(trip => trip.slug)]);
  return [...slugs].flatMap(slug => index.get(slug) || []);
}

export function SafariListing({
  trips,
  categories,
  query,
  action,
  fallback,
  heading = "Explore the itineraries",
  preview = false,
}: {
  trips: ItinerarySummary[];
  categories?: {slug: string; title: string; trips: ItinerarySummary[]}[];
  query: SafariSearch;
  action: string;
  fallback: ItineraryImage;
  heading?: string;
  preview?: boolean;
}) {
  const category = categories?.find(item => item.slug === query.category);
  const categoryTrips = category?.trips ?? trips;
  const filters = readSafariFilters(query);
  const visible = filterSafariTrips(categoryTrips, filters, preview);
  const selections = safariFilterOptions(trips, preview);
  const prefix = preview ? "/preview" : "";
  const target = action + "#itineraries";

  return <section className="section-shell safari-category__listing" id="itineraries" aria-labelledby="itineraries-title">
    <h2 id="itineraries-title">{heading}</h2>
    <form method="get" action={target} className="safari-filters" aria-label="Filter safaris">
      {categories?.length ? <label htmlFor="safari-filter-category">Safari type
        <select id="safari-filter-category" name="category" defaultValue={category?.slug || ""}>
          <option value="">All safari types</option>
          {categories.map(item => <option value={item.slug} key={item.slug}>{item.title}</option>)}
        </select>
      </label> : null}
      {safariFilterKeys.map(key => <label htmlFor={`safari-filter-${key}`} key={key}>{labels[key]}
        <select id={`safari-filter-${key}`} name={key} defaultValue={filters[key] || ""} disabled={!selections[key].length}>
          <option value="">Any</option>
          {selections[key].map(value => <option key={value} value={value}>{key === "price" ? `Up to ${dollars(Number(value))}` : key === "duration" ? `${value} days` : value}</option>)}
        </select>
      </label>)}
      <div className="safari-filters__actions">
        <button type="submit" className="button button--orange">Apply filters</button>
        <Link href={target} prefetch={preview ? false : undefined}>Clear filters</Link>
      </div>
    </form>
    <p className="safari-listing__count" role="status">{visible.length} {visible.length === 1 ? "itinerary" : "itineraries"}</p>
    {visible.length ? <div className="safari-itinerary-grid">
      {visible.map(item => {
        const price = tripFilterPrice(item, preview);
        const categoryLabel = categories?.find(category => category.trips.some(trip => trip.slug === item.slug))?.title;
        const href = `${prefix}/trips/${item.slug}`;
        const image = getTripCardImage(item.slug, item.heroImage ? {src: item.heroImage, alt: item.heroImageAlt || ""} : fallback);
        return <article className="safari-itinerary-card" key={item.slug}>
          <Link className="safari-itinerary-card__link" href={href} prefetch={preview ? false : undefined} aria-label={`View itinerary for ${item.title}`}>
            <div className="safari-itinerary-card__image">
              <Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 980px) 50vw, 33vw"/>
              <span>{formatItineraryDuration(item)}</span>
            </div>
            <div className="safari-itinerary-card__body">
              {categoryLabel && <p className="safari-itinerary-card__type">{categoryLabel}</p>}
              <h3>{item.title}</h3>
              <p className="safari-itinerary-card__locations">{item.destinations.join(" · ")}</p>
              <footer>
                <strong>{price === undefined ? "Price on request" : `${item.catalog?.ratesProposed ? "Proposed from" : "From"} ${dollars(price)}`}</strong>
                <span>View itinerary <FigmaIcon name="arrow-card" width={16}/></span>
              </footer>
            </div>
          </Link>
        </article>;
      })}
    </div> : <p>No itineraries match these filters.</p>}
  </section>;
}
