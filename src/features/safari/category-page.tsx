import Image from "next/image";
import Link from "next/link";
import {notFound, permanentRedirect} from "next/navigation";
import {PortableText} from "@portabletext/react";
import {ButtonLink} from "@/components/button-link";
import {FaqSection} from "@/components/faq-section";
import {MarketingShell, publicHeroImageSizes} from "@/components/marketing-shell";
import {StructuredData} from "@/components/structured-data";
import {siteOrigin} from "@/data/site";
import {formatItineraryDuration} from "@/features/itinerary/presentation";
import {getSafariCategory, readSafariFilters, safariFilterKeys} from "./catalog";
import {filterSafariTrips, safariFilterOptions, tripFilterPrice} from "./filters";
import {websiteMetadata} from "./metadata";
import {readSafariCategories, readWebsiteTrips} from "./server";
import "./safari-category.css";

type Search = Promise<Record<string, string | string[] | undefined>>;
const fallback = {src: "/images/figma/trips-hero-figma.png", alt: "Zebras crossing the Tanzanian plains"};
const labels = {duration: "Duration", month: "Travel month", price: "Budget per person (USD)", accommodation: "Accommodation", destination: "Destination", interest: "Interest"};
const dollars = (value: number) => new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0}).format(value);

function internalPath(href: string) {
  return /^\/(?!\/)[a-zA-Z0-9/?#%&=._-]*$/.test(href);
}

export async function safariCategoryMetadata(slug: string, searchParams: Search, preview = false) {
  const [categories, query] = await Promise.all([readSafariCategories(preview), searchParams]);
  const category = categories.find(item => item.slug === slug);
  const metadata = websiteMetadata({
    title: category?.title || getSafariCategory(slug)?.title || "Safari category",
    description: category?.introduction,
    path: `/${slug}`,
    image: category?.featuredImage?.src ? category.featuredImage : fallback,
    seo: category?.seo,
  }, preview || !category);
  if (!preview && category && category.seo?.index !== false && Object.keys(readSafariFilters(query)).length) {
    return {...metadata, robots: {index: false, follow: true}};
  }
  return metadata;
}

export async function SafariCategoryPage({slug, searchParams, preview = false}: {slug: string; searchParams: Search; preview?: boolean}) {
  if (!getSafariCategory(slug)) notFound();
  const [categories, query] = await Promise.all([readSafariCategories(preview), searchParams]);
  const category = categories.find(item => item.slug === slug);
  if (!category) {
    if (!preview && slug === "private-tanzania-safaris") permanentRedirect("/trips?category=private-safari");
    if (!preview && slug === "great-migration-safaris") permanentRedirect("/trips?category=great-migration-north");
    notFound();
  }
  const trips = await readWebsiteTrips(preview);
  const index = new Map(trips.map(item => [item.slug, item]));
  const orderedSlugs = [...new Set([...(category.tripSlugs ?? []), ...trips.filter(item => item.catalog?.category === slug).map(item => item.slug)])];
  const categoryTrips = orderedSlugs.flatMap(tripSlug => index.get(tripSlug) || []);
  const filters = readSafariFilters(query);
  const visible = filterSafariTrips(categoryTrips, filters, preview);
  const selections = safariFilterOptions(categoryTrips, preview);
  const path = `/${slug}`;
  const prefix = preview ? "/preview" : "";
  const allTripsHref = preview ? "/preview" : "/trips";
  const hero = category.featuredImage?.src ? category.featuredImage : fallback;
  const collectionUrl = siteOrigin + path;
  const breadcrumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [ ["Home", siteOrigin], ["Trips", siteOrigin + "/trips"], [category.title, collectionUrl] ]
      .map(([name, item], i) => ({"@type": "ListItem", position: i+1, name, item})),
  };
  const collection = {
    "@context": "https://schema.org", "@type": "CollectionPage", url: collectionUrl,
    name: category.heading, description: category.introduction,
    image: {"@type": "ImageObject", contentUrl: new URL(hero.src, siteOrigin).href, caption: "caption" in hero ? hero.caption || hero.alt : hero.alt},
    mainEntity: {"@type": "ItemList", itemListElement: visible.map((item, index) => ({
      "@type": "ListItem", position: index+1, name: item.title, url: `${siteOrigin}/trips/${item.slug}`,
    }))},
  };

  return <MarketingShell preview={preview} mainClassName="safari-category">
    <StructuredData data={[breadcrumbs, collection]}/>
    <section className="trips-intro section-shell safari-category__hero">
      <Image src={hero.src} alt={hero.alt} fill loading="eager" quality={90} sizes={publicHeroImageSizes}/>
      <div>
        <nav aria-label="Breadcrumb"><Link href={preview ? "/preview" : "/"}>Home</Link> / <Link href={allTripsHref}>Trips</Link> / <span>{category.title}</span></nav>
        <h1>{category.heading}</h1>
        <p>{category.introduction}</p>
        <ButtonLink href={preview ? "#itineraries" : "/contact#quote"}>{category.cta || "Get a free quote"}</ButtonLink>
      </div>
    </section>
    {category.featuredImage?.caption && <p className="section-shell safari-category__caption">{category.featuredImage.caption}</p>}
    {category.body?.length ? <div className="safari-category__content section-shell"><PortableText value={category.body} components={{marks: {link: ({children,value}) =>
      typeof value?.href === "string" && (internalPath(value.href) || /^https?:\/\//i.test(value.href))
        ? <a href={value.href}>{children}</a> : <>{children}</>}}}/></div> : null}
    <section className="section-shell safari-category__listing" id="itineraries">
      <h2>Explore the itineraries</h2>
      <form method="get" action={prefix + path + "#itineraries"} className="safari-filters" aria-label="Filter safaris">
        {safariFilterKeys.map(key => <label key={key}>{labels[key]}
          <select name={key} defaultValue={filters[key] || ""} disabled={!selections[key].length}>
            <option value="">Any</option>
            {selections[key].map(value => <option key={value} value={value}>{key === "price" ? `Up to ${dollars(Number(value))}` : key === "duration" ? `${value} days` : value}</option>)}
          </select>
        </label>)}
        <div><button type="submit" className="button button--orange">Apply filters</button> <Link href={prefix + path + "#itineraries"}>Clear filters</Link></div>
      </form>
      <p role="status">{visible.length} {visible.length === 1 ? "itinerary" : "itineraries"}</p>
      {visible.length ? <div className="trip-card-grid">
        {visible.map(item => {
          const price = tripFilterPrice(item, preview);
          return <article className="trip-directory-card" key={item.slug}>
            <div><Image src={item.heroImage || hero.src} alt={item.heroImageAlt || (item.heroImage ? "" : hero.alt)} fill sizes="(max-width: 720px) 100vw, 33vw"/><span>{formatItineraryDuration(item)}</span></div>
            <h3>{item.title}</h3>
            <p>{item.destinations.join(" · ")}</p>
            <footer><strong>{price === undefined ? "Price on request" : `${item.catalog?.ratesProposed ? "Proposed from" : "From"} ${dollars(price)}`}</strong>
              <Link href={`${prefix}/trips/${item.slug}`}>View itinerary<span className="sr-only"> for {item.title}</span></Link></footer>
          </article>;
        })}
      </div> : <p>No itineraries match these filters.</p>}
    </section>
    {category.faqs?.length ? <FaqSection items={category.faqs} compact/> : null}
    {Boolean(category.relatedSlugs?.length || category.links?.length) && <section className="section-shell safari-category__content">
      <h2>Keep exploring</h2>
      <ul>{categories.filter(item => category.relatedSlugs?.includes(item.slug)).map(item => <li key={item.slug}><Link href={`${prefix}/${item.slug}`}>{item.title}</Link></li>)}
        {(category.links ?? []).filter(link => internalPath(link.href)).map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
    </section>}
  </MarketingShell>;
}
