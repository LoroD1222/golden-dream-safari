import Image from "next/image";
import Link from "next/link";
import type {ReactNode} from "react";
import {ButtonLink} from "@/components/button-link";
import {FigmaIcon} from "@/components/figma-icon";
import {MarketingShell, publicHeroImageSizes} from "@/components/marketing-shell";
import {StructuredData} from "@/components/structured-data";
import {siteOrigin} from "@/data/site";
import type {ItinerarySummary} from "@/features/itinerary/model";
import {getSafariCategory} from "./catalog";
import type {SafariCategory} from "./category";
import {SafariListing, tripsInSafariCategory, type SafariSearch} from "./safari-listing";
import "./safari-directory.css";

export const directoryHero = {src: "/images/figma/trips-hero-figma.png", alt: "Zebras crossing the Tanzanian plains"};
export const directoryTitle = "Safaris, treks and Zanzibar";
export const directoryDescription = "Compare private and shared safaris, find the right season for the Great Migration, or pair Tanzania’s wildlife with Zanzibar’s beaches.";

const categoryGuide: Record<string, string> = {
  "private-tanzania-safaris": "Explore Tanzania with your own guide and a flexible itinerary.",
  "great-migration-safaris": "Follow the herds through Ndutu, Grumeti, and the Northern Serengeti.",
  "joining-group-safaris": "Share a safari vehicle and choose camping or lodge accommodation.",
  "tanzania-safari-and-zanzibar": "Pair wildlife drives with time on the Zanzibar coast.",
};

export function safariDirectoryGroups(categories: SafariCategory[], trips: ItinerarySummary[]) {
  return categories.filter(category => getSafariCategory(category.slug)).map(category => ({
    ...category,
    trips: tripsInSafariCategory(category, trips),
  }));
}

export function SafariDirectoryPage({
  groups,
  query,
  children,
  preview = false,
  showSafariListing = true,
}: {
  groups: ReturnType<typeof safariDirectoryGroups>;
  query: SafariSearch;
  children?: ReactNode;
  preview?: boolean;
  showSafariListing?: boolean;
}) {
  const prefix = preview ? "/preview" : "";
  const action = preview ? "/preview" : "/trips";
  const safariTrips = [...new Map(groups.flatMap(group => group.trips).map(trip => [trip.slug, trip])).values()];
  const hasSafariListing = Boolean(showSafariListing && safariTrips.length);
  const structuredData = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: directoryTitle, description: directoryDescription, url: siteOrigin + "/trips",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: groups.map((group, index) => ({
        "@type": "ListItem", position: index + 1, name: group.title, url: `${siteOrigin}/${group.slug}`,
      })),
    },
  };

  return <MarketingShell preview={preview} mainClassName="safari-directory">
    <StructuredData data={structuredData}/>
    <section className="trips-intro safari-directory__hero section-shell">
      <Image src={directoryHero.src} alt={directoryHero.alt} fill loading="eager" quality={90} sizes={publicHeroImageSizes}/>
      <div>
        <h1>Tanzania safari itineraries</h1>
        <p>{directoryDescription}</p>
        <ButtonLink href={hasSafariListing ? "#itineraries" : "#all-trips"}>Browse itineraries</ButtonLink>
      </div>
    </section>
    {groups.length > 0 && <section className="safari-directory__categories section-shell" aria-labelledby="safari-types-title">
      <h2 id="safari-types-title">Choose your safari</h2>
      <div className="safari-directory__category-grid">
        {groups.map(group => <Link href={`${prefix}/${group.slug}`} prefetch={preview ? false : undefined} className="safari-directory__category" key={group.slug}>
          <div className="safari-directory__category-image">
            <Image src={group.featuredImage?.src || directoryHero.src} alt="" fill sizes="(max-width: 360px) 100vw, (max-width: 950px) 50vw, 25vw"/>
          </div>
          <div className="safari-directory__category-copy">
            <h3>{group.title}</h3>
            <p>{categoryGuide[group.slug]}</p>
            <span>{group.trips.length} {group.trips.length === 1 ? "itinerary" : "itineraries"} <FigmaIcon aria-hidden name="arrow-card" width={18}/></span>
          </div>
        </Link>)}
      </div>
    </section>}
    {hasSafariListing && <SafariListing trips={safariTrips} categories={groups} query={query} action={action} fallback={directoryHero} heading="All safari itineraries" preview={preview}/>}
    {children}
  </MarketingShell>;
}
