export const travelStyleValues = ["Group camping", "Mid-range lodge", "Private luxury"] as const;

export type TravelStyle = typeof travelStyleValues[number];

export const quoteAttributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;

export const safariZanzibarPackage = {
  title: "8-Day Safari & Zanzibar Escape",
  duration: "8+ days",
  offer: "free-zanzibar-day",
} as const;
