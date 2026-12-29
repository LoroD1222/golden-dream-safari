import type {ReactNode} from "react";
import {MetaPixel} from "@/components/meta-pixel";
import {ScrollReveals} from "@/components/scroll-reveals";
import {SiteFooter} from "@/components/site-footer";
import {SiteHeader} from "@/components/site-header";
import {WhatsAppWidget} from "@/components/whatsapp-widget";

// Match the desktop gutters and width cap in public-layout.css.
export const publicHeroImageSizes = "(max-width: 1000px) 100vw, min(92vw, 1600px)";

export function MarketingShell({children, mainClassName, header, whatsappWidget, scrollRevealKey, quoteHref, preview = false}: {
  children: ReactNode;
  mainClassName?: string;
  header?: ReactNode;
  whatsappWidget?: ReactNode;
  scrollRevealKey?: string;
  quoteHref?: string;
  preview?: boolean;
}) {
  return <>{preview ? null : <MetaPixel/>}{header ?? <SiteHeader preview={preview} quoteHref={quoteHref}/>}<main className={mainClassName}>{children}<ScrollReveals key={scrollRevealKey}/></main><SiteFooter quoteHref={quoteHref}/>{preview ? null : whatsappWidget ?? <WhatsAppWidget/>}</>;
}
