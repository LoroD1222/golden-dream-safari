import Image from "next/image";
import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import {PortableText} from "@portabletext/react";
import {ButtonLink} from "@/components/button-link";
import {FaqSection} from "@/components/faq-section";
import {MarketingShell, publicHeroImageSizes} from "@/components/marketing-shell";
import {StructuredData} from "@/components/structured-data";
import {siteOrigin} from "@/data/site";
import {getSafariCategory, readSafariFilters} from "./catalog";
import {filterSafariTrips} from "./filters";
import {SafariListing, tripsInSafariCategory, type SafariSearch} from "./safari-listing";
import {websiteMetadata} from "./metadata";
import {PreviewUnavailable} from "./preview-unavailable";
import {readPreviewCategories, readPreviewTrips, readSafariCategories, readWebsiteTrips} from "./server";
import "./safari-category.css";

type Search = Promise<SafariSearch>;
const fallback = {src: "/images/figma/trips-hero-figma.png", alt: "Zebras crossing the Tanzanian plains"};
const existingCategoryPages: Record<string, string> = {
  "private-tanzania-safaris": "/trips?category=private-safari",
  "great-migration-safaris": "/trips?category=great-migration-north",
  "joining-group-safaris": "/trips?category=joining-safari",
  "tanzania-safari-and-zanzibar": "/safari-and-zanzibar",
};

function internalPath(href: string) {
  return /^\/(?!\/)[a-zA-Z0-9/?#%&=._-]*$/.test(href);
}

export async function safariCategoryMetadata(slug: string, searchParams: Search, preview = false) {
  const [categories, query] = await Promise.all([preview ? readPreviewCategories() : readSafariCategories(), searchParams]);
  const category = categories?.find(item => item.slug === slug);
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
  const [categories, draftTrips, query] = await Promise.all([
    preview ? readPreviewCategories() : readSafariCategories(),
    preview ? readPreviewTrips() : undefined,
    searchParams,
  ]);
  if (!categories || (preview && !draftTrips)) return <PreviewUnavailable/>;
  const category = categories.find(item => item.slug === slug);
  if (!category) {
    if (!preview && existingCategoryPages[slug]) redirect(existingCategoryPages[slug]);
    notFound();
  }
  const trips = draftTrips ?? await readWebsiteTrips();
  const categoryTrips = tripsInSafariCategory(category, trips);
  const visible = filterSafariTrips(categoryTrips, readSafariFilters(query), preview);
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
        <nav aria-label="Breadcrumb"><Link href={allTripsHref} prefetch={preview ? false : undefined}>All safaris</Link> <span aria-hidden> / </span> <span>{category.title}</span></nav>
        <h1>{category.heading}</h1>
        <p>{category.introduction}</p>
        <ButtonLink href="#itineraries">Browse {categoryTrips.length === 1 ? "the itinerary" : "itineraries"}</ButtonLink>
      </div>
    </section>
    {category.featuredImage?.caption && <p className="section-shell safari-category__caption">{category.featuredImage.caption}</p>}
    {category.body?.length ? <div className="safari-category__content section-shell"><PortableText value={category.body} components={{marks: {link: ({children,value}) =>
      typeof value?.href === "string" && (internalPath(value.href) || /^https?:\/\//i.test(value.href))
        ? <a href={value.href}>{children}</a> : <>{children}</>}}}/></div> : null}
    <SafariListing trips={categoryTrips} query={query} action={prefix + path} fallback={hero} preview={preview}/>
    {!preview && <div className="section-shell safari-category__enquire"><ButtonLink href="/contact#quote">{category.cta || "Get a free quote"}</ButtonLink></div>}
    {category.faqs?.length ? <FaqSection items={category.faqs} compact/> : null}
    {Boolean(category.relatedSlugs?.length || category.links?.length) && <section className="section-shell safari-category__content">
      <h2>Keep exploring</h2>
      <ul>{categories.filter(item => category.relatedSlugs?.includes(item.slug)).map(item => <li key={item.slug}><Link href={`${prefix}/${item.slug}`} prefetch={preview ? false : undefined}>{item.title}</Link></li>)}
        {(category.links ?? []).filter(link => internalPath(link.href)).map(link => <li key={link.href}><Link href={preview && link.href === "/trips" ? allTripsHref : link.href} prefetch={preview ? false : undefined}>{link.label}</Link></li>)}</ul>
    </section>}
  </MarketingShell>;
}
