export const travelStyleValues = ["Group camping", "Mid-range lodge", "Private luxury"] as const;

export type TravelStyle = typeof travelStyleValues[number];

export const quoteAttributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;

export const safariZanzibarPackageIds = ["8-day", "10-day"] as const;
export type SafariZanzibarPackageId = typeof safariZanzibarPackageIds[number];

export const safariZanzibarPackages = {
  "8-day": {title: "8-Day Safari & Zanzibar Escape", days: 8},
  "10-day": {title: "10-Day Serengeti Safari & Zanzibar Holiday", days: 10},
} as const;

export const safariZanzibarQuoteDuration = "8+ days";
export const legacySafariZanzibarOffer = "free-zanzibar-day";
