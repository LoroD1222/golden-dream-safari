"use client";

import {useEffect} from "react";

// Observe individual cards and columns so tall phone sections reveal as they are read.
const revealTargets = [
  ".home-highlights > a",
  ".section-heading, .center-heading, .trip-bento > a",
  ".home-about__statement, .home-about__photos > figure, .stat-card",
  ".popular-card, .rating-bar, .home-review-grid > article",
  ".booking-grid > div:first-child, .booking-step, .booking-actions",
  ".included-copy h2, .included-list > li, .included-collage, .host > div",
  ".faq-intro, .faq-list > details",
].join(", ");

export function HomeScrollReveals() {
  useEffect(() => {
    const page = document.querySelector("main.home-page");
    if (!page || !("IntersectionObserver" in window)) return;

    const targets = page.querySelectorAll<HTMLElement>(revealTargets);
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(entries => {
      const siblings = new Map<Element, number>();
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        const parent = target.parentElement;
        if (!entry.isIntersecting || !parent || target.dataset.homeReveal !== "pending") continue;

        // Only stagger siblings arriving together. A lone card on mobile starts immediately.
        const index = siblings.get(parent) ?? 0;
        siblings.set(parent, index + 1);
        target.style.setProperty("--reveal-delay", `${Math.min(index, 2) * 140}ms`);
        target.dataset.homeReveal = motion.matches ? "entered" : "settled";
        observer.unobserve(target);
      }
    }, {rootMargin: "0px 0px -40px 0px"});

    function showFocused(event: Event) {
      const target = event.target instanceof Element && event.target.closest<HTMLElement>("[data-home-reveal]");
      if (target) {
        target.dataset.homeReveal = "settled";
        observer.unobserve(target);
      }
    }

    for (const target of targets) {
      target.dataset.homeReveal = "pending";
      observer.observe(target);
    }
    page.addEventListener("focusin", showFocused);
    return () => {
      observer.disconnect();
      page.removeEventListener("focusin", showFocused);
      for (const target of targets) {
        delete target.dataset.homeReveal;
        target.style.removeProperty("--reveal-delay");
      }
    };
  }, []);

  return null;
}
