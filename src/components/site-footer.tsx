import Image from "next/image";
import Link from "next/link";
import {contactDetails, socialLinks} from "@/data/site";
import {FigmaIcon} from "@/components/figma-icon";
import {FooterNavigation} from "@/components/footer-navigation";

const footerSocials = [
  {label: "Golden Dream Safaris on Tripadvisor", href: socialLinks.tripadvisor, icon: "footer-tripadvisor" as const},
  {label: "Golden Dream Safaris on Instagram", href: socialLinks.instagram, icon: "footer-instagram" as const},
  {label: "Golden Dream Safaris on Facebook", href: socialLinks.facebook, icon: "footer-facebook" as const},
  {label: "Chat with Golden Dream Safaris on WhatsApp", href: socialLinks.whatsapp, icon: "footer-whatsapp" as const},
];

export function SiteFooter({quoteHref = "/contact#quote"}: {quoteHref?: string}) {
  return <footer className="site-footer">
    <div className="footer-grid">
      <div className="footer-brand">
        <Link className="brand brand--light" href="/"><Image src="/images/figma/brand-mark.png" alt="" width={44} height={44}/><span>Golden Dream Safaris</span></Link>
        <p>Golden Dream Safaris is a locally owned Tanzania tour operator specializing in private and group wildlife safaris, Great Migration experiences, Kilimanjaro climbing, Mount Meru trekking and tailor-made Zanzibar holidays.</p>
        <p>Expertly guided. Personally planned. Authentically Tanzanian.</p>
        <address>
          <a href={contactDetails.phoneHref}><FigmaIcon name="footer-whatsapp-contact" width={22} className="footer-contact-icon footer-contact-icon--phone"/>{contactDetails.phoneDisplay}</a>
          <a href={`mailto:${contactDetails.email}`}><FigmaIcon name="footer-mail" width={20} className="footer-contact-icon"/>{contactDetails.email}</a>
          <span><FigmaIcon name="footer-pin" width={20} className="footer-contact-icon"/>{contactDetails.location}</span>
        </address>
        <nav className="social-links" aria-label="Golden Dream Safaris social links">{footerSocials.map(({label,href,icon}) => <a href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer" key={label}><FigmaIcon name={icon} width={22}/></a>)}</nav>
      </div>
      <FooterNavigation quoteHref={quoteHref}/>
    </div>
    <div className="footer-cta"><div><h2>You&apos;ve Dreamed of Tanzania. Now Let&apos;s Make It Yours.</h2><p>Tell our Arusha team where you’d like to go.</p></div><Link className="button button--orange" href={quoteHref}>Plan My Tanzania Adventure<span className="button__arrow" aria-hidden><FigmaIcon name="arrow-footer" width={24}/></span></Link></div>
    <div className="footer-wordmark">GOLDEN DREAM</div>
    <div className="footer-bottom">
      <div className="footer-bottom__meta">
        <span>© 2026 Golden Dream Safaris. All rights reserved.</span>
        <a className="footer-credit" href="https://www.safaridigital.co.tz/" target="_blank" rel="noopener noreferrer" aria-label="Website by Safari Digital">
          <span aria-hidden="true">Website by</span>
          <Image src="/icons/safari-digital-elephant.svg" alt="" width={25} height={20}/>
        </a>
      </div>
      <span className="footer-bottom__legal"><Link href="/terms">Terms & conditions</Link> · <Link href="/privacy">Privacy policy</Link> · <Link href="/cookies">Cookie policy</Link> · <Link href="/disclaimer">Disclaimer</Link></span>
    </div>
  </footer>;
}
