import type {ReactNode} from "react";
import {SiteFooter} from "@/components/site-footer";
import {SiteHeader} from "@/components/site-header";
import {WhatsAppWidget} from "@/components/whatsapp-widget";

export function MarketingShell({children, mainClassName}: {children: ReactNode; mainClassName?: string}) {
  return <><SiteHeader/><main className={mainClassName}>{children}</main><SiteFooter/><WhatsAppWidget/></>;
}
