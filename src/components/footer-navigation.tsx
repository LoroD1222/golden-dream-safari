"use client";

import Link from "next/link";
import {useEffect, useRef} from "react";

const menus = [
  {title: "Trips", links: [["Wildlife safaris", "/trips"], ["Kilimanjaro trekking", "/kilimanjaro"], ["Mount Meru trekking", "/trips?category=mount-meru"], ["Zanzibar", "/trips?category=zanzibar"], ["Day trips", "/trips?category=day-trips"], ["Custom trips", "/contact#quote"]]},
  {title: "Plan", links: [["What to expect", "/#included"], ["The parks", "/trips"], ["Weather & seasons", "/contact#faq"], ["FAQ", "/contact#faq"], ["Gallery", "/reviews"]]},
  {title: "Company", links: [["About us", "/about"], ["Reviews", "/reviews"], ["Contact", "/contact"], ["Get a free quote", "/contact#quote"]]},
];

export function FooterNavigation() {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1001px)");
    function syncLayout() {
      nav.current?.querySelectorAll("details").forEach(menu => { menu.open = desktop.matches; });
    }
    syncLayout();
    desktop.addEventListener("change", syncLayout);
    return () => desktop.removeEventListener("change", syncLayout);
  }, []);

  return <nav ref={nav} className="footer-columns" aria-label="Footer navigation">
    {menus.map(({title, links}) => <details className="footer-column" key={title}>
      <summary>{title}</summary>
      <ul>{links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
    </details>)}
  </nav>;
}
