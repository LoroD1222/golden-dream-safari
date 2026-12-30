import type {Metadata} from "next";
import Image from "next/image";
import {FaqSection} from "@/components/faq-section";
import {MarketingShell} from "@/components/marketing-shell";
import {QuoteForm} from "@/components/quote-form";
import {StructuredData} from "@/components/structured-data";
import {contactDetails, siteOrigin} from "@/data/site";
import {FigmaIcon, type FigmaIconName} from "@/components/figma-icon";
import {getPublicItineraryRepository} from "@/features/itinerary/storage";

export const metadata: Metadata = {
  title: "Contact & free safari quote",
  description: "Tell Golden Dream Safaris about your Tanzania trip and get a free, no-commitment proposal and price.",
  alternates: {canonical: "/contact"},
  openGraph: {title: "Ask for a free Tanzania safari quote", url: "/contact"},
};

const methods = [
  {label: "WhatsApp", value: contactDetails.phoneDisplay, note: "Message us on WhatsApp", href: contactDetails.whatsapp, icon: "contact-whatsapp", featured: true},
  {label: "Email", value: contactDetails.email, note: "Send us an email", href: `mailto:${contactDetails.email}`, icon: "contact-mail"},
  {label: "Office", value: contactDetails.location, note: "All trips start and end here", href: "https://www.google.com/maps/search/?api=1&query=Arusha%2C%20Tanzania", icon: "contact-pin"},
] satisfies Array<{label: string; value: string; note: string; href: string; icon: FigmaIconName; featured?: boolean}>;

type ContactQuery = {trip?: string; tripType?: string; destination?: string; arrival?: string; departure?: string; travellers?: string};

function safeDate(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

export default async function ContactPage({searchParams}: {searchParams: Promise<ContactQuery>}) {
  const query = await searchParams;
  const selected = typeof query.trip === "string" ? await getPublicItineraryRepository().get(query.trip) : null;
  const initialTrip = selected?.tripType === "Kilimanjaro trek" ? "Kilimanjaro" : selected?.tripType === "Mount Meru trek" ? "Mount Meru" : selected?.tripType === "Zanzibar stay" ? "Zanzibar" : selected?.tripType === "Day trip" ? "Day trip" : selected ? "Wildlife safari" : query.tripType === "Trek" || query.tripType === "Kilimanjaro" ? "Kilimanjaro" : query.tripType === "Zanzibar" ? "Zanzibar" : query.tripType === "Safari" ? "Wildlife safari" : undefined;
  const initialAdults = query.travellers ? Math.min(40, Math.max(1, Number.parseInt(query.travellers, 10) || 2)) : undefined;
  const initialMessage = query.destination ? `I am interested in visiting ${query.destination}.` : undefined;
  const initialTiming = [safeDate(query.arrival), safeDate(query.departure)].filter(Boolean).join(" to ");
  return <MarketingShell quoteHref={selected ? "#quote" : undefined}>
    <StructuredData data={{"@context":"https://schema.org","@type":"ContactPage",name:"Contact Golden Dream Safaris",url:`${siteOrigin}/contact`}}/>
    <section id="quote" className="contact-hero section-shell" aria-labelledby="contact-title">
      <header className="quote-hero">
        <div className="quote-hero__photo">
          <Image src="/images/team/ngorongoro-visit.jpg" alt="A Golden Dream guide and guests overlooking Ngorongoro Crater" fill loading="eager" sizes="(max-width: 760px) calc(100vw - 44px), min(56vw, 650px)"/>
        </div>
        <div className="quote-hero__copy">
          <h1 id="contact-title">Plan your Tanzania trip</h1>
          <p>Tell us what you have in mind. Our Arusha team will reply with a proposal and a price.</p>
        </div>
      </header>
      <div className="contact-form-wrap">
        <QuoteForm key={JSON.stringify([selected?.slug, initialTrip, initialAdults, initialTiming, initialMessage])} initialTrip={initialTrip}
          initialItinerary={selected ? {slug: selected.slug, title: selected.title} : undefined}
          initialTiming={initialTiming} initialAdults={initialAdults} initialMessage={initialMessage}/>
      </div>
      <section className="contact-details" aria-labelledby="contact-details-title">
        <h2 id="contact-details-title">Contact our team</h2>
        <div className="contact-methods">
          {methods.map(method => <a className={method.featured ? "is-featured" : ""} href={method.href} key={method.label}>
            <span aria-hidden><FigmaIcon name={method.icon} width={24}/></span><span><small>{method.label}</small><strong>{method.value}</strong><em>{method.note}</em></span><b aria-hidden><FigmaIcon name="arrow-header" width={20}/></b>
          </a>)}
        </div>
      </section>
    </section>
    <FaqSection compact/>
  </MarketingShell>;
}
