"use client";

import {useEffect, useRef, useState, type ReactNode} from "react";

const sections = [
  ["overview", "Overview"],
  ["itinerary", "Itinerary"],
  ["included", "What's included"],
  ["price", "Price"],
  ["trip-reviews", "Reviews"],
  ["faq", "FAQ"],
] as const;

export function TripSectionNav({children}: {children: ReactNode}) {
  const nav = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<(typeof sections)[number][0]>("overview");

  useEffect(() => {
    const bar = nav.current;
    const main = bar?.closest("main");
    if (!bar || !main) return;
    const targets = sections.map(([id]) => ({id, element: main.querySelector<HTMLElement>(`#${id}`)}));
    let frame = 0;

    function update() {
      frame = 0;
      if (!bar || !main) return;
      const offset = bar.offsetHeight + 12;
      main.style.setProperty("--trip-section-offset", `${offset}px`);
      const section = targets.findLast(({element}) => element && element.getBoundingClientRect().top <= offset + 12);
      setActive(section?.id ?? "overview");
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(bar);
    resize.observe(main);
    window.addEventListener("scroll", scheduleUpdate, {passive: true});
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      cancelAnimationFrame(frame);
      main.style.removeProperty("--trip-section-offset");
    };
  }, []);

  useEffect(() => {
    const strip = tabs.current;
    const link = strip?.querySelector('a[aria-current="location"]');
    if (!strip || !link) return;
    const visible = strip.getBoundingClientRect();
    const tab = link.getBoundingClientRect();
    if (tab.left < visible.left) strip.scrollLeft += tab.left - visible.left;
    if (tab.right > visible.right) strip.scrollLeft += tab.right - visible.right;
  }, [active]);

  return <nav className="trip-section-nav" aria-label="Trip sections" ref={nav}>
    <div className="section-shell">
      <div ref={tabs}>{sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>)}</div>
      <div>{children}</div>
    </div>
  </nav>;
}
