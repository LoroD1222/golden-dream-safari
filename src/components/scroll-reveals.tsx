"use client";

import {useEffect} from "react";
import {usePathname} from "next/navigation";

// Reveal cards separately so they enter in reading order on narrow screens.
const revealTargets = [
  ".home-page :is(.home-highlights > a, .section-heading, .center-heading, .trip-bento > a)",
  ".home-about__statement, .home-about__photos > figure, .home-page .stat-card",
  ".home-page :is(.popular-card, .rating-bar, .home-review-grid > article)",
  ".booking-grid > div:first-child, .booking-step, .booking-actions",
  ".home-page :is(.included-copy h2, .included-list > li, .included-collage, .host > div)",
  ".trip-facts > div, .trip-overview > div",
  ".trip-route-map-card, .trip-ref-quote, .trip-ref-itinerary-title, .trip-ref-itinerary-content > details",
  ".trip-included > h2, .trip-included > div > article",
  ".trip-price__heading, .trip-price__choice-heading, .trip-price__travel-grid > article, .trip-price__tier-grid > article, .trip-price__actions",
  ".trip-review-heading, .trip-review-section article, .related-trips > h2, .related-trips article",
  ".kili-trust article, .kili-routes > header, .kili-route-grid > article, .kili-choose__list > article, .kili-safety > *",
  ".faq-intro, .faq-list > details",
  ".zanzibar-trust__item, .zanzibar-overview > *",
  ".zanzibar-offer > *, .zanzibar-card-heading, .zanzibar-gallery figure, .zanzibar-guide > *, .zanzibar-related-card, .zanzibar-final__content",
].join(", ");

export function ScrollReveals() {
  const pathname = usePathname();

  useEffect(() => {
    const page = document.querySelector("main");
    if (!page || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    const isZanzibarLanding = page.classList.contains("zanzibar-landing");
    const stagger = isZanzibarLanding ? 75 : 140;
    const rootMargin = isZanzibarLanding ? "0px 0px -16px 0px" : "0px 0px -40px 0px";
    const targets = page.querySelectorAll<HTMLElement>(revealTargets);
    const observer = new IntersectionObserver(entries => {
      const siblings = new Map<Element, number>();
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        const parent = target.parentElement;
        if (!entry.isIntersecting || !parent || target.dataset.scrollReveal !== "pending") continue;

        // Only stagger siblings arriving together. A lone card on mobile starts immediately.
        const index = siblings.get(parent) ?? 0;
        siblings.set(parent, index + 1);
        target.style.setProperty("--reveal-delay", `${Math.min(index, 2) * stagger}ms`);
        target.dataset.scrollReveal = motion.matches ? "entered" : "settled";
        observer.unobserve(target);
      }
    }, {rootMargin});

    function showFocused(event: Event) {
      const target = event.target instanceof Element && event.target.closest<HTMLElement>("[data-scroll-reveal]");
      if (target) {
        target.dataset.scrollReveal = "settled";
        observer.unobserve(target);
      }
    }

    for (const target of targets) {
      if (target.matches(":focus-within")) continue;
      target.dataset.scrollReveal = "pending";
      observer.observe(target);
    }
    page.addEventListener("focusin", showFocused);
    return () => {
      observer.disconnect();
      page.removeEventListener("focusin", showFocused);
      for (const target of targets) {
        delete target.dataset.scrollReveal;
        target.style.removeProperty("--reveal-delay");
      }
    };
  }, [pathname]);

  return null;
}
