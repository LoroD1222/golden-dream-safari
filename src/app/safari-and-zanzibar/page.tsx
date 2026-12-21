import type {Metadata} from "next";
import Image from "next/image";
import Link from "next/link";
import {ButtonLink, SectionEyebrow} from "@/components/button-link";
import {FaqSection} from "@/components/faq-section";
import {FigmaIcon, type FigmaIconName} from "@/components/figma-icon";
import {InteractiveItinerary} from "@/components/interactive-itinerary";
import {MarketingShell, publicHeroImageSizes} from "@/components/marketing-shell";
import {TripReviewSection} from "@/components/trip-review-section";
import {WhatsAppWidget} from "@/components/whatsapp-widget";
import {getPublicReviewRepository, getPublicSiteSettingsRepository} from "@/features/content/storage";
import {formatItineraryDuration, formatItineraryPrice} from "@/features/itinerary/presentation";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {quoteAttributionKeys, safariZanzibarPackageIds, safariZanzibarPackages} from "@/features/quote/model";
import {CampaignQuoteForm, CampaignWhatsApp} from "./campaign-actions";
import {coast, getSafariZanzibarItinerary, packageExclusions, safariBluePhoto} from "./campaign-itineraries";
import {campaignWhatsAppMessage} from "./campaign";
import "./campaign.css";

export const dynamic = "force-dynamic";

const heroPhoto = "/images/campaigns/zanzibar-island-shoreline.webp";
const relatedTripSlugs = [
  "tarangire-serengeti-ngorongoro",
  "5-days-zanzibar-mnemba-beach-holiday",
  "7-days-zanzibar-nungwi-seawalk-holiday",
];
const quoteLabel = "Get My Safari & Zanzibar Quote";
const groupSizes = [2, 4, 6];
const perPersonPrice = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0});

export const metadata: Metadata = {
  title: "8- and 10-Day Tanzania Safaris & Zanzibar Holidays",
  description: "Compare 8- and 10-day private safaris through Tarangire, the Serengeti and Ngorongoro, with Stone Town, Safari Blue and beach time in Nungwi.",
  alternates: {canonical: "/safari-and-zanzibar"},
  openGraph: {
    title: "8- and 10-Day Tanzania Safaris & Zanzibar Holidays",
    description: "Choose a private safari and Zanzibar beach holiday with a stay in Stone Town and an included Safari Blue excursion.",
    url: "/safari-and-zanzibar",
    images: [{url: heroPhoto, alt: "Aerial view of a white-sand shoreline and turquoise water in Zanzibar"}],
  },
};

const questions = [
  {question: "What’s the difference between the 8- and 10-day trips?", answer: "Both include Tarangire, the Serengeti, Ngorongoro Crater, one night in Stone Town and Safari Blue. The 10-day trip adds a full day in the Serengeti, Mnemba Atoll snorkelling and a fourth night in Nungwi."},
  {question: "Which flights and transfers are included?", answer: "Both packages include the flight from Arusha to Zanzibar, Zanzibar airport transfers and transfers for the included island excursions. The same-day flight after your crater drive depends on flight schedules, so your planner may adjust the itinerary. International flights are separate."},
  {question: "Can I tailor the itinerary?", answer: "Yes. Tell your planner if you’d like to change the safari route, accommodation or number of beach nights. Your written quote will reflect your preferences."},
  {question: "Can we travel as a family?", answer: "Yes. Both packages are private. Share your group size and the ages of any children so Victor’s team can confirm suitable rooms and activities."},
  {question: "What happens after I request a quote?", answer: "Our Tanzania team will confirm pricing and availability for your selected package and travel dates. The trip is confirmed once you accept the quote and complete the booking."},
];

export default async function SafariAndZanzibarPage({searchParams}: PageProps<"/safari-and-zanzibar">) {
  const [query, reviews, settings, allTrips] = await Promise.all([
    searchParams,
    getPublicReviewRepository().list(),
    getPublicSiteSettingsRepository().get(),
    getPublicItineraryRepository().list(),
  ]);
  const packageId = query.package === "10-day" ? "10-day" : "8-day";
  const selectedPackage = safariZanzibarPackages[packageId];
  const {summary, days, routeStops, prices, inclusions, destinations} = getSafariZanzibarItinerary(packageId);
  const attribution = Object.fromEntries(quoteAttributionKeys.flatMap(key => typeof query[key] === "string" ? [[key, query[key]]] : []));
  const duration = `${selectedPackage.days} days / ${selectedPackage.days - 1} nights`;
  const highlights: {icon: FigmaIconName; label: string; detail: string}[] = [
    {icon: "detail-duration", label: "Trip length", detail: duration},
    {icon: "detail-parks", label: "Safari route", detail: "Tarangire, Serengeti & Ngorongoro"},
    {icon: "detail-start", label: "Island stay", detail: "Stone Town & Nungwi"},
  ];
  const published = reviews.filter(review => review.status === "published");
  const featured = published.filter(review => review.featuredOnTripPages);
  const guestReviews = (featured.length ? featured : published).slice(0, 3);
  const rating = settings.reviews;
  const publishedTrips = new Map(allTrips.filter(trip => trip.status === "published").map(trip => [trip.slug, trip]));
  const relatedTrips = relatedTripSlugs.map(slug => publishedTrips.get(slug)).filter(trip => trip !== undefined);

  return <MarketingShell mainClassName="zanzibar-landing" scrollRevealKey={packageId} header={
    <header className="zanzibar-header zanzibar-frame">
      <Link className="brand" href="/" aria-label="Golden Dream Safaris home">
        <Image src="/images/figma/brand-mark.png" alt="" width={35} height={35}/>
        <span>Golden Dream Safaris</span>
      </Link>
      <nav aria-label="Trip information"><a href="#trip-reviews">Reviews</a><a href="#itinerary">Itinerary</a><a href="#itinerary-map">Route map</a><a href="#faq">FAQs</a></nav>
      <ButtonLink href="#quote">Get a free quote</ButtonLink>
    </header>
  } whatsappWidget={<WhatsAppWidget prefill={campaignWhatsAppMessage(packageId)} trackClick/>}>
    <section className="zanzibar-hero zanzibar-frame" aria-labelledby="campaign-title">
      <div className="zanzibar-hero__scene">
        <Image src={heroPhoto} fill preload sizes="(max-width: 480px) 640px, (max-width: 1000px) 92vw, min(92vw, 1600px)" alt=""/>
      </div>
      <div className="zanzibar-hero__copy">
        <SectionEyebrow>Private safari &amp; beach holiday</SectionEyebrow>
        <h1 id="campaign-title"><span>From the Serengeti </span><span>to Zanzibar.</span></h1>
        <p>Track wildlife through Tarangire, the Serengeti and Ngorongoro, then unwind on Zanzibar’s Indian Ocean coast.</p>
        <a href="#packages" className="zanzibar-hero__offer"><FigmaIcon name="booking-plan" width={22}/> Explore 8- and 10-day trips</a>
        <div className="zanzibar-hero__actions">
          <ButtonLink href="#quote"><span>Get a free quote</span></ButtonLink>
          <CampaignWhatsApp packageId={packageId}/>
        </div>
      </div>
      <CampaignQuoteForm key={packageId} packageId={packageId}/>
    </section>

    <section className="zanzibar-trust zanzibar-frame" aria-label="Why book with Golden Dream Safaris">
      <a href="#trip-reviews" className="zanzibar-trust__item">
        <span className="zanzibar-trust__icon zanzibar-trust__icon--reviews" aria-hidden="true"/>
        <span><strong>{rating.aggregateRating} on {rating.sourceName}</strong><small>{rating.aggregateCount} guest reviews</small></span>
      </a>
      <div className="zanzibar-trust__item">
        <span className="zanzibar-trust__icon zanzibar-trust__icon--local" aria-hidden="true"/>
        <span><strong>Locally owned in Tanzania</strong><small>Plan directly with our Arusha team</small></span>
      </div>
      <div className="zanzibar-trust__item">
        <span className="zanzibar-trust__icon zanzibar-trust__icon--route" aria-hidden="true"/>
        <span><strong>A trip built around you</strong><small>Tailored route and written quote</small></span>
      </div>
    </section>

    <section className="zanzibar-overview zanzibar-frame" aria-labelledby="campaign-overview">
      <nav className="zanzibar-package-switch" id="packages" aria-label="Choose a safari and Zanzibar package">
        {safariZanzibarPackageIds.map(id => <Link
          key={id}
          href={{pathname: "/safari-and-zanzibar", query: {...attribution, ...(id === "10-day" ? {package: id} : {})}, hash: "packages"}}
          aria-current={id === packageId ? "true" : undefined}
        >{safariZanzibarPackages[id].days}-day trip</Link>)}
      </nav>
      <div className="zanzibar-overview__intro">
        <SectionEyebrow>The trip at a glance</SectionEyebrow>
        <h2 id="campaign-overview">{selectedPackage.title}</h2>
        <p>{summary}</p>
      </div>
      <dl className="zanzibar-trip-facts">{highlights.map(({icon, label, detail}) => <div key={label}>
        <dt><span><FigmaIcon name={icon} width={23}/></span>{label}</dt><dd>{detail}</dd>
      </div>)}</dl>
      <div className="zanzibar-prices">
        <h3>Private trip prices</h3>
        <dl>
          {groupSizes.map((guests, index) => <div key={guests}>
            <dt>{guests} travellers</dt>
            <dd><strong>From {perPersonPrice.format(prices[index])}</strong><span>USD per person</span></dd>
          </div>)}
        </dl>
        <p>Prices are based on two people sharing a room and depend on your travel dates and accommodation availability.</p>
      </div>
    </section>

    <TripReviewSection title="What our guests say" reviews={guestReviews} settings={rating}/>

    <div className="zanzibar-itinerary">
      <InteractiveItinerary
        key={packageId}
        tripTitle={selectedPackage.title}
        days={days}
        routeStops={routeStops}
        dayPhotoFirst
        quoteHref="#quote"
        whatsappHref={settings.company.whatsapp}
        quoteCard={{
          title: "Plan your safari and Zanzibar escape.",
          description: `Share your travel dates and group size for a quote on the ${selectedPackage.days}-day trip.`,
          questionLink: <CampaignWhatsApp packageId={packageId} className="trip-ref-quote-question" label="Ask a question" showIcon={false}/>,
        }}
      />
    </div>

    <section className="zanzibar-offer zanzibar-frame" aria-labelledby="campaign-offer">
      <div className="zanzibar-offer__lead">
        <SectionEyebrow>{duration}</SectionEyebrow>
        <h2 id="campaign-offer">What the package covers</h2>
        <p>The same-day flight from Arusha to Zanzibar after the crater game drive depends on flight schedules. Your planner may adjust the itinerary if needed.</p>
        <div className="zanzibar-offer__exclusions">
          <h3>Not included</h3>
          <ul>{packageExclusions.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <ButtonLink href="#quote">{quoteLabel}</ButtonLink>
      </div>
      <div className="zanzibar-offer__details">
        <div className="zanzibar-offer__photo">
          <Image src={safariBluePhoto} alt="Boats on the water off Zanzibar" fill sizes="(max-width: 760px) 92vw, min(40vw, 620px)"/>
        </div>
        <div className="zanzibar-offer__inclusions">
          <h3>Included</h3>
          <ul>
            {inclusions.map(item => <li key={item}><FigmaIcon name="included-check" width={22}/>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>

    <section className="zanzibar-gallery zanzibar-frame" id="destinations" aria-labelledby="campaign-gallery">
      <header className="zanzibar-card-heading">
        <div><SectionEyebrow>Along the route</SectionEyebrow><h2 id="campaign-gallery">Places you’ll visit</h2></div>
        <ButtonLink href="#itinerary-map" variant="outline">See the route map</ButtonLink>
      </header>
      <div className="zanzibar-destination-grid">{destinations.map(destination => <figure key={destination.name}>
        <div className="zanzibar-card-photo">
          <Image src={destination.image} alt="" fill sizes="(max-width: 520px) 92vw, (max-width: 1000px) 46vw, min(23vw, 392px)"/>
        </div>
        <figcaption>
          <small>{destination.days}</small>
          <h3>{destination.name}</h3>
          <p>{destination.description}</p>
        </figcaption>
      </figure>)}</div>
    </section>

    <section className="zanzibar-guide zanzibar-frame" aria-labelledby="campaign-guide">
      <div className="zanzibar-guide__photo"><Image src="/images/team/victor-costa-ceo.webp" alt="Victor Costa beside a Golden Dream Safaris vehicle" fill sizes="(max-width: 760px) 95vw, min(44vw, 725px)"/></div>
      <div className="zanzibar-guide__copy">
        <SectionEyebrow>Your local team</SectionEyebrow>
        <h2 id="campaign-guide">Meet Victor Costa</h2>
        <p>Victor trained as a wildlife guide at Mweka College and founded Golden Dream Safaris in Tanzania. He and the Arusha team will help you plan the safari and island stay together.</p>
        <CampaignWhatsApp packageId={packageId} label="Talk to Victor"/>
      </div>
    </section>

    <FaqSection compact items={questions} title="Before you book" intro="Find out how the two packages work and what your quote will cover."
      questionTitle="Talk to our local team" questionCopy="Victor can help with your route, dates and the island stay."
      questionAction={<CampaignWhatsApp packageId={packageId} className="button button--orange"/>}/>

    {relatedTrips.length > 0 && <section className="zanzibar-related zanzibar-frame" id="related-trips" aria-labelledby="campaign-related">
      <header className="zanzibar-card-heading">
        <h2 id="campaign-related">Related trips</h2>
        <ButtonLink href="/trips" variant="outline">Browse all trips</ButtonLink>
      </header>
      <div className="zanzibar-related-grid">{relatedTrips.map(trip => <article key={trip.slug}>
        <Link className="zanzibar-related-card" href={`/trips/${trip.slug}`}>
          <div className="zanzibar-card-photo">
            <Image src={trip.heroImage || coast} alt="" fill sizes="(max-width: 520px) 92vw, (max-width: 760px) 46vw, min(31vw, 525px)"/>
          </div>
          <div className="zanzibar-related-card__body">
            <small>{formatItineraryDuration(trip)}</small>
            <h3>{trip.title}</h3>
            <div className="zanzibar-related-card__footer">
              <strong>{formatItineraryPrice(trip)}</strong><FigmaIcon name="arrow-card" width={18}/>
            </div>
          </div>
        </Link>
      </article>)}</div>
    </section>}

    <section className="zanzibar-final zanzibar-frame" aria-labelledby="campaign-final">
      <Image src={coast} fill sizes={publicHeroImageSizes} alt=""/>
      <div className="zanzibar-final__content">
        <SectionEyebrow>{duration}</SectionEyebrow>
        <h2 id="campaign-final">Let’s plan your safari and Zanzibar escape.</h2>
        <ButtonLink href="#quote">{quoteLabel}</ButtonLink>
      </div>
    </section>
  </MarketingShell>;
}
