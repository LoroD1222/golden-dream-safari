"use client";

import Image from "next/image";
import {useRef, useState} from "react";
import {SectionEyebrow} from "@/components/button-link";

const offers = [
  {
    title: "Safaris & Mountain Expeditions",
    description: "Expertly planned wildlife safaris, Kilimanjaro climbs, Mount Meru treks and Zanzibar holidays.",
    icon: "/icons/figma/included-asset-5.svg",
    images: [
      {src: "/images/figma/included-safari-primary.png", alt: "Zebra and wildebeest beside flamingos on a Tanzanian lake", position: "center"},
      {src: "/images/figma/included-safari-secondary.png", alt: "Guests watching elephants from an open safari vehicle", position: "center"},
    ],
    badge: "Meals and water included",
  },
  {
    title: "Professional Local Guides",
    description: "Experienced wildlife and mountain specialists dedicated to your safety, comfort and adventure.",
    icon: "/icons/figma/included-asset-3.svg",
    images: [
      {src: "/images/figma/victor-host.png", alt: "Victor Costa guiding guests during a wildlife safari", position: "50% 38%"},
      {src: "/images/figma/c831b544-2b93-4b2a-82f8-dbffbac229f0.png", alt: "Golden Dream guests and local safari team beside their vehicles", position: "center"},
    ],
    badge: "A local team from Arusha",
  },
  {
    title: "Comfort for Every Travel Style",
    description: "From wilderness camping and luxury safari lodges to quality mountain equipment and freshly prepared meals.",
    icon: "/icons/figma/included-asset-4.svg",
    images: [
      {src: "/images/accommodations/nimali-tarangire.webp", alt: "Safari lodge surrounded by the Tanzanian bush", position: "center"},
      {src: "/images/accommodations/lake-masek-tented-lodge.jpg", alt: "A comfortable tented safari lodge room", position: "center"},
    ],
    badge: "Camping or lodge — your choice",
  },
] as const;

export function IncludedExperience() {
  const [activeIndex, setActiveIndex] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const activeOffer = offers[activeIndex];
  const [primaryImage, secondaryImage] = activeOffer.images;

  function selectOffer(index: number, button: HTMLButtonElement) {
    setActiveIndex(index);
    if (!window.matchMedia("(max-width: 1000px)").matches) return;

    requestAnimationFrame(() => {
      const preview = previewRef.current;
      if (!preview) return;
      if (preview.getBoundingClientRect().top >= 0 && button.getBoundingClientRect().bottom <= window.innerHeight) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      preview.scrollIntoView({block: "start", behavior: reduceMotion ? "instant" : "smooth"});
    });
  }

  return (
    <section className="included section-shell section-pad" id="included">
      <div className="included-copy">
        <SectionEyebrow>What we offer</SectionEyebrow>
        <h2>Exceptional Adventures. Every Detail Considered.</h2>
        <p>From Tanzania wildlife safaris to Kilimanjaro expeditions, we carefully plan every detail for your comfort, safety and enjoyment.</p>
        <ol className="included-list" role="list" aria-label="Safari inclusions">
          {offers.map((offer, index) => (
            <li key={offer.title} data-before-preview={index < activeIndex ? "" : undefined}>
              <button
                className={activeIndex === index ? "is-active" : ""}
                type="button"
                aria-pressed={activeIndex === index}
                aria-controls="included-visual"
                onClick={event => selectOffer(index, event.currentTarget)}
              >
                <span className="included-list__icon"><Image src={offer.icon} alt="" width={26} height={26}/></span>
                <span className="included-list__text"><strong>{offer.title}</strong><small>{offer.description}</small></span>
              </button>
            </li>
          ))}
        </ol>
        <p>Every itinerary includes transparent pricing and clearly defined inclusions, so you know exactly what to expect.</p>
      </div>
      <div ref={previewRef} className="included-collage" id="included-visual" role="group" aria-live="polite" aria-label={`Images for ${activeOffer.title}`}>
        <div className="included-collage__large" key={primaryImage.src}>
          <Image src={primaryImage.src} alt={primaryImage.alt} fill quality={90} sizes="(max-width: 1000px) 88vw, 45vw" style={{objectPosition: primaryImage.position}}/>
        </div>
        <div className="included-collage__small" key={secondaryImage.src}>
          <Image src={secondaryImage.src} alt={secondaryImage.alt} fill quality={90} sizes="(max-width: 1000px) 66vw, 34vw" style={{objectPosition: secondaryImage.position}}/>
        </div>
        <span className="included-collage__badge"><i><Image src="/icons/figma/included-asset-1.svg" alt="" width={18} height={18}/></i>{activeOffer.badge}</span>
      </div>
    </section>
  );
}
