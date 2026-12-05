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
import type {Accommodation, ItineraryDay, ItineraryRouteStop} from "@/features/itinerary/model";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";
import {getTripSupplement} from "@/features/itinerary/trip-supplements";
import {safariZanzibarPackage} from "@/features/quote/model";
import {CampaignQuoteForm, CampaignWhatsApp} from "./campaign-actions";
import {whatsappMessage} from "./campaign";
import "./campaign.css";

export const dynamic = "force-dynamic";

// Envato, kzaravisual: Zanzibar Island, Tanzania, Africa (6f8c961c-bbe6-46a6-8366-050123346245).
const coast = "/images/campaigns/zanzibar-island-aerial.webp";
const quoteLabel = "Get My Safari & Zanzibar Quote";

export const metadata: Metadata = {
  title: `${safariZanzibarPackage.title} | One Free Day in Zanzibar`,
  description: "Explore Tarangire, the Serengeti and Ngorongoro on an eight-day private safari and beach holiday with one free day in Zanzibar.",
  alternates: {canonical: "/safari-and-zanzibar"},
  openGraph: {
    title: `${safariZanzibarPackage.title} | One Free Day in Zanzibar`,
    description: "Combine a guided Tanzania safari with a Zanzibar beach stay. Get a personal quote with one free day in Zanzibar.",
    url: "/safari-and-zanzibar",
    images: [{url: coast, alt: "Turquoise Indian Ocean off Zanzibar"}],
  },
};

const beachStay: Accommodation = {
  name: "Beach hotel in Zanzibar",
  category: "Other",
  location: "Zanzibar",
  description: "Your written quote will confirm the beach hotel, room type and nights based on your flight schedule and preferences.",
};

const arrivalStay: Accommodation = {
  name: "Zanzibar beach hotel or an overnight near Arusha",
  category: "Other",
  location: "Subject to the evening flight schedule",
  description: "If an evening flight works with the crater drive, you’ll check in on Zanzibar. Otherwise, your planner will adjust the overnight and island transfer.",
};

const itinerary: ItineraryDay[] = [
  {
    id: "campaign-tarangire", dayNumber: 1, title: "Tarangire adventure", driveTime: "Arusha → Tarangire → Karatu",
    summary: "Start your private safari in Tarangire and spend the night in the Karatu highlands.",
    narrative: "Meet your guide in Arusha and drive to Tarangire National Park. The landscape opens up inside the park, where baobab trees rise above the grassland. Your guide will choose the game-drive route according to recent wildlife sightings and the conditions that day.",
    image: "/images/itineraries/envato/tarangire-elephant-landscape.webp", imageAlt: "An elephant in Tarangire National Park",
    meals: [], activities: [
      {id: "tarangire-game-drive", title: "Game drive in Tarangire", description: "Watch for elephants moving between the trees and the river. Your guide can pause for photographs and help you spot wildlife farther from the road."},
      {id: "karatu-evening", title: "Evening in Karatu", description: "Leave the park after your game drive and head into the cooler highlands to check in for the night."},
    ], accommodation: {
      name: "Safari lodge near Karatu", category: "Other", location: "Karatu",
      description: "An overnight in the highlands after the game drive. Your planner will confirm the lodge in your quote.",
    },
  },
  {
    id: "campaign-serengeti", dayNumber: 2, title: "Serengeti plains", driveTime: "Karatu → Central Serengeti",
    summary: "Cross the highlands for your first afternoon game drive in Central Serengeti.",
    narrative: "Leave Karatu and travel through the Ngorongoro highlands toward the Serengeti. The wooded slopes give way to wide, open plains as you enter the park. It’s a change from Tarangire’s baobab country, with longer views across the grassland.",
    image: "/images/itineraries/swt/lion-pride-resting-serengeti.jpg", imageAlt: "Lions resting on the Serengeti plains",
    meals: [], activities: [
      {id: "serengeti-afternoon-drive", title: "Afternoon on the plains", description: "Your guide will look for herds in the open grassland and scan rocky outcrops for big cats. The exact game-drive route follows the day’s sightings."},
      {id: "serengeti-camp", title: "Night in a tented camp", description: "Settle into camp in Central Serengeti after the drive and spend the evening inside the park."},
    ], accommodation: {
      name: "Tented camp in Central Serengeti", category: "Other", location: "Central Serengeti",
      description: "Your planner will suggest a tented camp suited to your travel dates and comfort preferences.",
    },
  },
  {
    id: "campaign-ngorongoro-highlands", dayNumber: 3, title: "Serengeti to Ngorongoro", driveTime: "Serengeti → Ngorongoro",
    summary: "Spend another morning with Serengeti wildlife before travelling to Ngorongoro.",
    narrative: "Leave camp for a final drive through the Serengeti. This is another chance to watch the animals you saw on arrival or explore an area your guide recommends based on what’s moving that morning. Then continue toward the Ngorongoro highlands, where you’ll stay overnight ahead of the crater visit.",
    image: "/images/serengeti-giraffes-mobile.webp", imageAlt: "A giraffe among green bushes in the Serengeti",
    meals: [], activities: [
      {id: "serengeti-morning-drive", title: "Morning game drive", description: "Spend time watching wildlife on the plains before leaving the park. Let your guide know if there’s a sighting or landscape you’d like to photograph."},
      {id: "ngorongoro-highlands-drive", title: "Drive into the highlands", description: "As you leave the Serengeti, the route climbs into cooler country. Settle in near Ngorongoro so you’re well placed for the next morning’s drive."},
    ], accommodation: {
      name: "Safari lodge near Ngorongoro", category: "Other", location: "Ngorongoro highlands",
      description: "Stay in the highlands ahead of the morning crater drive. Your planner will confirm the property.",
    },
  },
  {
    id: "campaign-crater-zanzibar", dayNumber: 4, title: "Ngorongoro Crater to Zanzibar", driveTime: "Ngorongoro → Arusha → Zanzibar",
    summary: "Descend into Ngorongoro Crater, then head to Arusha for the flight to Zanzibar.",
    narrative: "The drive down into the crater brings you from the wooded rim into a broad basin of grassland and water. It’s your final morning on safari before travelling back to Arusha to connect to the island.",
    image: "/images/itineraries/swt/ngorongoro-viewpoint.jpeg", imageAlt: "View across the Ngorongoro Crater from the rim",
    meals: [], activities: [
      {id: "ngorongoro-crater-drive", title: "Crater game drive", description: "Follow the tracks across the crater floor with your private guide, who will look for animals around the grassland and water as you travel."},
      {id: "arusha-zanzibar-connection", title: "Evening connection to Zanzibar", description: "Take a suitable evening flight when the crater drive and flight schedule line up. If they don’t, your planner will arrange an overnight near Arusha and adjust the onward transfer."},
    ], accommodation: arrivalStay,
  },
  {
    id: "campaign-zanzibar-beach", dayNumber: 5, title: "Beach and rest", driveTime: "Zanzibar",
    summary: "A slower day at your Zanzibar beach hotel after the safari.",
    narrative: "Once you’re settled on the island, spend the day at your own pace. Walk the shoreline, read in the shade or swim when the conditions are right. Keep the afternoon open to make the most of your hotel and the coast.",
    image: "/images/itineraries/swt/zanzibar-indian-ocean-coastline.jpg", imageAlt: "A pier over turquoise water on the Zanzibar coast",
    meals: [], activities: [
      {id: "zanzibar-beach-time", title: "Beach or pool time", description: "Stay close to your hotel for a first look at the coast. Ask the hotel about tides and the best time for a swim at your beach."},
    ], accommodation: beachStay,
  },
  {
    id: "campaign-stone-town", dayNumber: 6, title: "Discover Zanzibar", driveTime: "Zanzibar",
    summary: "Choose an optional island outing, with time to stay by the coast if you prefer.",
    narrative: "Spend part of the day away from the beach to explore Zanzibar’s historic old town or its farming areas. If you’d rather stay near the hotel, a sunset outing leaves most of the day free. Your planner will confirm timing and cost before you choose.",
    image: "/images/itineraries/swt/zanzibar-stone-town7.jpg", imageAlt: "Stone Town in Zanzibar",
    meals: [], activities: [
      {id: "stone-town-visit", title: "Optional Stone Town visit", description: "Explore on foot, looking for carved wooden doors in the narrow lanes before heading to the waterfront."},
      {id: "zanzibar-spice-or-sunset", title: "Optional spice farm or sunset outing", description: "Learn how spices are grown on the island, or finish the day out on the coast."},
    ], accommodation: beachStay,
  },
  {
    id: "campaign-zanzibar-ocean", dayNumber: 7, title: "Ocean adventures or beach time", driveTime: "Zanzibar",
    summary: "Head out on the Indian Ocean or spend another day at the beach.",
    narrative: "Spend your final full day out on the water or close to your hotel. Tell your planner what you’d like to do so they can suggest outings that suit your location and the time you want to spend away from the beach. A swim and an open afternoon by the shore are also an option.",
    image: coast, imageAlt: "A sandbar in shallow turquoise water off Zanzibar",
    meals: [], activities: [
      {id: "zanzibar-boat-excursions", title: "Optional boat trips", description: "Snorkelling, Safari Blue and sandbank excursions are quoted separately. Availability depends on tides and sea conditions."},
      {id: "zanzibar-free-day-details", title: "Your free Zanzibar day", description: "Your quote will show where the free day fits and what the offer covers."},
    ], accommodation: beachStay,
  },
  {
    id: "campaign-zanzibar-departure", dayNumber: 8, title: "Farewell Zanzibar", driveTime: "Zanzibar → Zanzibar Airport",
    summary: "Finish your trip with breakfast and a transfer to Zanzibar Airport.",
    narrative: "Have breakfast at your hotel if your flight time allows, then check out and meet your driver. Your transfer is planned around your departure time so you can reach the airport for check-in. If you’re staying on the island longer, tell your planner so the drop-off can be arranged around your plans.",
    image: "/images/itineraries/swt/zanzibar-tropical-island-aerial.jpg", imageAlt: "Aerial view of Zanzibar’s coast and the Indian Ocean",
    meals: ["Breakfast"], activities: [],
    dropOffNote: "Drop-off at Zanzibar Airport. Share your onward flight details with your planner to confirm your hotel pickup time.",
  },
];

const routeStops: ItineraryRouteStop[] = [
  {name: "Arusha", label: "Day 1", dayNumber: 1, coordinates: {lat: -3.3869, lng: 36.683}, description: "Meet your private guide before heading to Tarangire."},
  {name: "Tarangire National Park", label: "Day 1", dayNumber: 1, coordinates: {lat: -3.8333, lng: 36}, description: "Your first game drive takes you through baobab country and elephant habitat."},
  {name: "Karatu", label: "Night 1", dayNumber: 1, coordinates: {lat: -3.341, lng: 35.669}, description: "Stay in the highlands after the Tarangire game drive."},
  {name: "Central Serengeti", label: "Days 2–3", dayNumber: 2, coordinates: {lat: -2.442, lng: 34.821}, description: "Game drives on the plains and an overnight in a tented camp."},
  {name: "Ngorongoro Crater", label: "Days 3–4", dayNumber: 3, coordinates: {lat: -3.1618, lng: 35.5877}, description: "Overnight in the highlands, then descend into the crater for a game drive."},
  {name: "Arusha flight connection", label: "Day 4", dayNumber: 4, coordinates: {lat: -3.3869, lng: 36.683}, description: "Return to Arusha for the domestic flight to Zanzibar, subject to the flight schedule."},
  {name: "Zanzibar Airport arrival", label: "Day 4", dayNumber: 4, coordinates: {lat: -6.222, lng: 39.225}, description: "Arrive on Zanzibar and transfer to your beach hotel."},
  {name: "Zanzibar beach stay", label: "Days 5–7", dayNumber: 5, coordinates: {lat: -5.726, lng: 39.299}, description: "Beach time and optional island outings. Nungwi is shown as the beach area. Your quote confirms the hotel and location."},
  {name: "Zanzibar Airport departure", label: "Day 8", dayNumber: 8, coordinates: {lat: -6.222, lng: 39.225}, description: "Transfer from your hotel for your onward flight."},
];

const ngorongoroStays = getTripSupplement("tarangire-serengeti-ngorongoro").staysByDay[3]
  .filter(stay => stay.property === "Neptune Ngorongoro")
  .map(stay => ({...stay, images: stay.images.slice(0, 1)}));

const groupPrices = [
  {guests: 2, price: "$2,490"},
  {guests: 4, price: "$2,190"},
  {guests: 6, price: "$1,990"},
];

const questions = [
  {question: "How does the free Zanzibar day work?", answer: "One free day in Zanzibar is included with the combined safari and Zanzibar package. Your written quote will show where it fits in the itinerary and what the offer covers."},
  {question: "Can I tailor the eight-day trip?", answer: "Yes. The Escape takes you through Tarangire, the Serengeti and Ngorongoro before Zanzibar. If you’d like a different beach area, extra nights or a change to the safari route, tell us when you request your quote."},
  {question: "Will my quote include flights and transfers?", answer: "The estimate includes the domestic transfer and flight to Zanzibar. Your written quote will confirm the timing, any overnight routing changes and your airport transfers."},
  {question: "Can we travel as a family or book a private safari?", answer: "Yes. Share your group size and the ages of any children so we can suggest an appropriate safari, accommodation and beach stay."},
  {question: "What happens after I request a quote?", answer: "Our Tanzania team will send you the price for your dates, lodging options and details of the Zanzibar flight and free-day offer. The trip is confirmed once you accept the proposal and complete the booking."},
];

const highlights: {icon: FigmaIconName; label: string; detail: string}[] = [
  {icon: "detail-duration", label: "Trip length", detail: "8 days, private trip"},
  {icon: "detail-parks", label: "Safari route", detail: "Tarangire, Serengeti & Ngorongoro"},
  {icon: "detail-start", label: "Island stay", detail: "Zanzibar’s Indian Ocean coast"},
];

const gallery = [
  {src: "/images/itineraries/swt/zanzibar-indian-ocean-coastline.jpg", alt: "Aerial view of the Zanzibar coastline and a pier over turquoise waters", caption: "Indian Ocean, Zanzibar"},
  {src: "/images/itineraries/swt/lion-pride-resting-serengeti.jpg", alt: "Lions resting on the Serengeti plains", caption: "Serengeti National Park"},
  {src: "/images/itineraries/swt/zanzibar-stone-town7.jpg", alt: "Stone Town in Zanzibar", caption: "Stone Town, Zanzibar"},
];

export default async function SafariAndZanzibarPage() {
  const [reviews, settings, zanzibarTrip] = await Promise.all([
    getPublicReviewRepository().list(),
    getPublicSiteSettingsRepository().get(),
    getPublicItineraryRepository().get("7-days-zanzibar-nungwi-seawalk-holiday"),
  ]);
  const published = reviews.filter(review => review.status === "published");
  const featured = published.filter(review => review.featuredOnTripPages);
  const guestReviews = (featured.length ? featured : published).slice(0, 3);
  const rating = settings.reviews;
  const beachExample = zanzibarTrip?.status === "published" ? zanzibarTrip.days.find(day => day.accommodation?.location === "Nungwi")?.accommodation : undefined;
  const days = itinerary.map(day => beachExample && day.accommodation === beachStay ? {
    ...day, accommodation: {...beachStay, name: beachExample.name, location: beachExample.location},
  } : day);

  return <MarketingShell mainClassName="zanzibar-landing" header={
    <header className="zanzibar-header zanzibar-frame">
      <Link className="brand" href="/" aria-label="Golden Dream Safaris home">
        <Image src="/images/figma/brand-mark.png" alt="" width={35} height={35}/>
        <span>Golden Dream Safaris</span>
      </Link>
      <nav aria-label="Trip information"><a href="#trip-reviews">Reviews</a><a href="#itinerary">Itinerary</a><a href="#itinerary-map">Route map</a><a href="#faq">FAQs</a></nav>
      <ButtonLink href="#quote">Get a free quote</ButtonLink>
    </header>
  } whatsappWidget={<WhatsAppWidget prefill={whatsappMessage} trackClick/>}>
    <section className="zanzibar-hero zanzibar-frame" aria-labelledby="campaign-title">
      <div className="zanzibar-hero__scene"><Image src={coast} fill preload sizes={publicHeroImageSizes} alt=""/></div>
      <div className="zanzibar-hero__copy">
        <SectionEyebrow>8-day private safari &amp; beach holiday</SectionEyebrow>
        <h1 id="campaign-title">From the Serengeti <span>to Zanzibar.</span></h1>
        <p>Track wildlife through Tarangire, the Serengeti and Ngorongoro, then unwind on Zanzibar’s Indian Ocean coast.</p>
        <div className="zanzibar-hero__offer"><FigmaIcon name="check" width={26}/> One free day in Zanzibar</div>
        <div className="zanzibar-hero__actions">
          <ButtonLink href="#quote">Get a free quote</ButtonLink>
          <CampaignWhatsApp/>
        </div>
      </div>
      <CampaignQuoteForm/>
    </section>

    <section className="zanzibar-trust zanzibar-frame" aria-label="Why book with Golden Dream Safaris">
      <a href="#trip-reviews" className="zanzibar-trust__item">
        <Image src="/images/figma/tripadvisor-highlight.png" width={42} height={42} alt=""/>
        <span><strong>{rating.aggregateRating} on {rating.sourceName}</strong><small>{rating.aggregateCount} guest reviews</small></span>
      </a>
      <div className="zanzibar-trust__item"><FigmaIcon name="value-local" width={34}/><span><strong>Locally owned in Tanzania</strong><small>Plan directly with our Arusha team</small></span></div>
      <div className="zanzibar-trust__item"><FigmaIcon name="booking-plan" width={34}/><span><strong>A trip built around you</strong><small>Tailored route and written quote</small></span></div>
    </section>

    <section className="zanzibar-overview zanzibar-frame" aria-labelledby="campaign-overview">
      <div className="zanzibar-overview__intro">
        <SectionEyebrow>The trip at a glance</SectionEyebrow>
        <h2 id="campaign-overview">{safariZanzibarPackage.title}</h2>
        <p>Look for elephants in Tarangire, spend a night under canvas in the Serengeti and descend into Ngorongoro Crater. Then trade game drives for the Indian Ocean, with time for the beach and an optional visit to Stone Town.</p>
      </div>
      <dl className="zanzibar-trip-facts">{highlights.map(({icon, label, detail}) => <div key={label}>
        <dt><span><FigmaIcon name={icon} width={23}/></span>{label}</dt><dd>{detail}</dd>
      </div>)}</dl>
      <div className="zanzibar-prices">
        <h3>Private trip estimates</h3>
        <dl>
          {groupPrices.map(({guests, price}) => <div key={guests}>
            <dt>{guests} travellers</dt>
            <dd><strong>{price}</strong><span>USD per person</span></dd>
          </div>)}
        </dl>
        <p>Estimates include the domestic transfer and flight to Zanzibar and are based on three island nights. Your quote will confirm the final price and number of beach nights around your flight schedule.</p>
      </div>
    </section>

    <TripReviewSection title="What our guests say" reviews={guestReviews} settings={rating}/>

    <div className="zanzibar-itinerary">
      <InteractiveItinerary
        days={days}
        routeStops={routeStops}
        staysByDay={{3: ngorongoroStays}}
        highlightedDay={7}
        dayPhotoFirst
        quoteHref="#quote"
        whatsappHref={settings.company.whatsapp}
        quoteCard={{
          title: "Plan your safari and Zanzibar escape.",
          description: "Share your travel dates and group size with Victor’s team for a quote that includes your free day in Zanzibar.",
          questionLink: <CampaignWhatsApp className="trip-ref-quote-question" label="Ask a question" showIcon={false}/>,
        }}
      />
    </div>

    <section className="zanzibar-offer zanzibar-frame" aria-labelledby="campaign-offer">
      <div className="zanzibar-offer__lead">
        <SectionEyebrow>The Zanzibar offer</SectionEyebrow>
        <h2 id="campaign-offer">One free day in Zanzibar.</h2>
        <p>Book your safari and beach stay together and get one free day on the island. Your local planner will show exactly what the offer covers in your written quote.</p>
        <ButtonLink href="#quote">{quoteLabel}</ButtonLink>
      </div>
      <div className="zanzibar-offer__details">
        <h3>What your quote will cover</h3>
        <ul>
          {["Four-day private safari with your local guide", "Safari lodging and a Zanzibar beach hotel", "Domestic transfer and flight to Zanzibar, included in the estimate", "Your free Zanzibar day and any optional activities"].map(item => <li key={item}><FigmaIcon name="included-check" width={22}/>{item}</li>)}
        </ul>
      </div>
    </section>

    <section className="zanzibar-gallery zanzibar-frame" aria-labelledby="campaign-gallery">
      <SectionEyebrow>Along the route</SectionEyebrow>
      <h2 id="campaign-gallery">From the plains to the coast</h2>
      <div>{gallery.map((image, index) => <figure key={image.src}>
        <Image src={image.src} alt={image.alt} fill sizes={index === 0 ? "(max-width: 760px) 95vw, min(51vw, 870px)" : "(max-width: 760px) 48vw, min(42vw, 725px)"}/>
        <figcaption>{image.caption}</figcaption>
      </figure>)}</div>
    </section>

    <section className="zanzibar-guide zanzibar-frame" aria-labelledby="campaign-guide">
      <div className="zanzibar-guide__photo"><Image src="/images/team/victor-costa-ceo.webp" alt="Victor Costa beside a Golden Dream Safaris vehicle" fill sizes="(max-width: 760px) 95vw, min(44vw, 725px)"/></div>
      <div className="zanzibar-guide__copy">
        <SectionEyebrow>Your local team</SectionEyebrow>
        <h2 id="campaign-guide">Meet Victor Costa</h2>
        <p>Victor trained as a wildlife guide at Mweka College and founded Golden Dream Safaris in Tanzania. He and the Arusha team will help you plan the safari and island stay together.</p>
        <CampaignWhatsApp label="Talk to Victor"/>
      </div>
    </section>

    <FaqSection compact items={questions} title="Before you book" intro="A few details about the trip and your free Zanzibar day."
      questionTitle="Talk to our local team" questionCopy="Victor can help with your route, dates and the island stay."
      questionAction={<CampaignWhatsApp className="button button--orange"/>}/>

    <section className="zanzibar-final zanzibar-frame" aria-labelledby="campaign-final">
      <Image src={coast} fill sizes={publicHeroImageSizes} alt=""/>
      <div className="zanzibar-final__content">
        <SectionEyebrow>One free day in Zanzibar</SectionEyebrow>
        <h2 id="campaign-final">Let’s plan your safari and Zanzibar escape.</h2>
        <ButtonLink href="#quote">{quoteLabel}</ButtonLink>
      </div>
    </section>
  </MarketingShell>;
}
