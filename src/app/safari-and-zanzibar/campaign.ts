import {safariZanzibarPackages, type SafariZanzibarPackageId} from "@/features/quote/model";

export function campaignWhatsAppMessage(packageId: SafariZanzibarPackageId) {
  return `Hi Victor, I’m interested in the ${safariZanzibarPackages[packageId].title}. Could you send me a quote?`;
}
