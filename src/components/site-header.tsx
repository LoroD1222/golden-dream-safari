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
  {href: "/trips#treks-zanzibar", label: "Zanzibar"},
  {href: "/trips#day-trips", label: "Day trips"},
  {href: "/about", label: "About"},
  {href: "/reviews", label: "Reviews"},
];
export function SiteHeader({preview = false}: {preview?: boolean}) {
  const pathname = usePathname();
  const safariPrefix = preview ? "/preview" : "";
  const safariLinks = [
    {href: preview ? "/preview" : "/trips", label: "All safaris"},
    ...safariCategories.map(category => ({href: `${safariPrefix}/${category.slug}`, label: category.title})),
  ];
  const [open, setOpen] = useState(false);
  const [safarisOpen, setSafarisOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const safarisToggle = useRef<HTMLButtonElement>(null);
  const safariMenu = useRef<HTMLDivElement>(null);

  function closeNavigation() {
    setOpen(false);
    setSafarisOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  useEffect(() => {
    if (!open && !safarisOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (safarisOpen) {
        setSafarisOpen(false);
        safarisToggle.current?.focus();
      } else {
        setOpen(false);
        mobileToggle.current?.focus();
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !safariMenu.current?.contains(event.target)) setSafarisOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    if (safarisOpen) window.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open, safarisOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1001px)");
    desktop.addEventListener("change", closeNavigation);
    return () => desktop.removeEventListener("change", closeNavigation);
  }, []);

  return <header className={`site-header${preview ? " site-header--preview" : ""}`}>
    <Link className="brand" href={preview ? "/preview" : "/"} prefetch={preview ? false : undefined} aria-label="Golden Dream Safaris home" onClick={closeNavigation}>
      <Image src="/images/figma/brand-mark.png" alt="" width={35} height={35} loading="eager" />
      <span>Golden Dream Safaris</span>
    </Link>
    <button className="menu-toggle" ref={mobileToggle} type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-navigation" onClick={() => open ? closeNavigation() : setOpen(true)}>
      <span className="menu-toggle__line"/><span className="menu-toggle__line"/><span className="menu-toggle__line"/>
    </button>
    <button className={`site-nav-backdrop ${open ? "site-nav-backdrop--open" : ""}`} type="button" aria-label="Close navigation" aria-hidden="true" tabIndex={-1} onClick={closeNavigation}/>
    <nav id="site-navigation" className={`site-nav ${open ? "site-nav--open" : ""}`} aria-label="Main navigation">
      <div className="site-nav__item site-nav__safaris" ref={safariMenu}>
        <button className="site-nav__safaris-toggle" ref={safarisToggle} type="button" aria-expanded={safarisOpen} aria-controls="safaris-links" onClick={() => setSafarisOpen(value => !value)}>
          Safaris <FigmaIcon className="site-nav__safaris-chevron" name="quote-chevron" width={14}/>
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
      {preview ? null : <Link className="button button--orange site-nav__mobile-cta" href="/contact#quote" onClick={closeNavigation}>Get a free quote<span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={19}/></span></Link>}
    </nav>
    {preview ? null : <Link className="button button--orange header-quote" href="/contact#quote">Get a free quote<span className="button__arrow" aria-hidden><FigmaIcon name="arrow-header" width={19}/></span></Link>}
  </header>;
}
