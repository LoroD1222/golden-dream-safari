"use client";

import {useEffect, useRef, type ReactNode} from "react";

export function HomeHighlights({children}: {children: ReactNode}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current || !("IntersectionObserver" in window)) return;

    const cards = Array.from(container.current.children);
    const phoneMotion = window.matchMedia("(max-width: 700px) and (prefers-reduced-motion: no-preference)");
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-entered", "");
        observer.unobserve(target);
      }
    }, {threshold: 0});

    function syncObserver() {
      observer.disconnect();
      if (phoneMotion.matches) {
        cards.filter(card => !card.hasAttribute("data-entered")).forEach(card => observer.observe(card));
      }
    }

    syncObserver();
    phoneMotion.addEventListener("change", syncObserver);
    return () => {
      phoneMotion.removeEventListener("change", syncObserver);
      observer.disconnect();
    };
  }, []);

  return <div ref={container} className="home-highlights">{children}</div>;
}
