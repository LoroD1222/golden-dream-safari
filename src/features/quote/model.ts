export const travelStyleValues = ["Group camping", "Mid-range lodge", "Private luxury"] as const;

export const quoteComfortChoices = ["Budget", "Mid-range", "Luxury", "A mix of comfort levels", "Not sure yet"] as const;

export const quoteTripChoices = ["Wildlife safari", "Kilimanjaro", "Mount Meru", "Zanzibar", "Day trip", "Not sure yet"] as const;
export const quoteTourTypes = ["Private", "Join a group", "No preference"] as const;
export const quoteMaxDurationDays = 60;
export const quoteDurationChoices = Array.from({length: 16}, (_, index) => index === 0 ? "1 day" : `${index + 1} days`);
export const quoteTravelTimingMaxLength = 100;

export const quoteAttributionKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;
export const portalQuoteEmailMaxLength = 200;

export const safariZanzibarPackageIds = ["8-day", "10-day"] as const;
export type SafariZanzibarPackageId = typeof safariZanzibarPackageIds[number];

export const safariZanzibarPackages = {
  "8-day": {title: "8-Day Safari & Zanzibar Escape", days: 8},
  "10-day": {title: "10-Day Serengeti Safari & Zanzibar Holiday", days: 10},
} as const;

export const safariZanzibarAccommodationStyles = ["Budget", "Mid-range", "Luxury"] as const;
export const legacySafariZanzibarOffer = "free-zanzibar-day";
