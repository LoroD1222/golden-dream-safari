"use client";

import Image from "next/image";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect, useRef, useState} from "react";
import {FigmaIcon} from "@/components/figma-icon";
import {safariCategories} from "@/features/safari/catalog";
import "./site-header.css";

const links = [
  {href: "/kilimanjaro", label: "Kilimanjaro"},
  {href: "/trips?category=zanzibar#zanzibar", label: "Zanzibar"},
  {href: "/trips#day-trips", label: "Day trips"},
  {href: "/about", label: "About"},
  {href: "/reviews", label: "Reviews"},
];
export function SiteHeader({preview = false, quoteHref = "/contact#quote"}: {preview?: boolean; quoteHref?: string}) {
  const pathname = usePathname();
  const safariPrefix = preview ? "/preview" : "";
  const safariLinks = [
    {href: preview ? "/preview" : "/trips", label: "All safaris"},
    ...safariCategories.map(category => ({href: `${safariPrefix}/${category.slug}`, label: category.title})),
  ];
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const open = headerHeight !== null;
  const [safarisOpen, setSafarisOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const safarisToggle = useRef<HTMLButtonElement>(null);
  const safariMenu = useRef<HTMLDivElement>(null);

  function closeNavigation() {
    setHeaderHeight(null);
    setSafarisOpen(false);
  }

  useEffect(() => {
    if (open) mobileToggle.current?.focus({preventScroll: true});
  }, [open]);

  useEffect(() => {
    if (!open && !safarisOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (open && event.key === "Tab" && header.current) {
        const controls = [...header.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")]
          .filter(control => control.tabIndex >= 0 && control.getClientRects().length > 0);
        const first = controls[0];
        const last = controls.at(-1);
        const current = document.activeElement;
        if (!header.current.contains(current) || current === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
        return;
      }
      if (event.key !== "Escape") return;
      if (safarisOpen) {
        setSafarisOpen(false);
        safarisToggle.current?.focus();
      } else {
        setHeaderHeight(null);
        mobileToggle.current?.focus({preventScroll: true});
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !safariMenu.current?.contains(event.target)) setSafarisOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    if (safarisOpen) window.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open, safarisOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1001px)");
    desktop.addEventListener("change", closeNavigation);
    return () => desktop.removeEventListener("change", closeNavigation);
  }, []);

  return <div style={open ? {height: headerHeight} : undefined} role={open ? "dialog" : undefined}
    aria-label={open ? "Site navigation" : undefined} aria-modal={open || undefined}>
    <header className={`site-header${open ? " site-header--menu-open" : ""}`} ref={header}>
      <Link className="brand" href={preview ? "/preview" : "/"} prefetch={preview ? false : undefined} aria-label="Golden Dream Safaris home" onClick={closeNavigation}>
        <Image src="/images/figma/brand-mark.png" alt="" width={35} height={35} loading="eager" />
        <span>Golden Dream Safaris</span>
      </Link>
      <button className="menu-toggle" ref={mobileToggle} type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-navigation"
        onClick={() => open ? closeNavigation() : setHeaderHeight(header.current?.offsetHeight ?? null)}>
        <span className="menu-toggle__line"/><span className="menu-toggle__line"/><span className="menu-toggle__line"/>
      </button>
      <nav id="site-navigation" className="site-nav" aria-label="Main navigation">
        <div className="site-nav__item site-nav__safaris" ref={safariMenu}>
          <button className="site-nav__safaris-toggle" ref={safarisToggle} type="button" aria-expanded={safarisOpen} aria-controls="safaris-links" onClick={() => setSafarisOpen(value => !value)}>
            Safaris
          </button>
          <i aria-hidden/>
          <ul className="site-nav__safaris-links" id="safaris-links" hidden={!safarisOpen}>
            {safariLinks.map(link => <li key={link.href}>
              <Link href={link.href} prefetch={preview ? false : undefined} aria-current={pathname === link.href ? "page" : undefined} onClick={closeNavigation}>{link.label}</Link>
            </li>)}
          </ul>
        </div>
        {links.map((link, index) => <span className="site-nav__item" key={link.href}>
          <Link aria-current={pathname === link.href ? "page" : undefined} href={link.href} prefetch={preview ? false : undefined} onClick={closeNavigation}>{link.label}</Link>
          {index < links.length - 1 && <i aria-hidden/>}
        </span>)}
        {preview ? null : <Link className="button button--orange site-nav__mobile-cta" href={quoteHref} onClick={closeNavigation}>Get a free quote<span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={19}/></span></Link>}
      </nav>
      {preview ? null : <Link className="button button--orange header-quote" href={quoteHref}>Get a free quote<span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={19}/></span></Link>}
    </header>
  </div>;
}
