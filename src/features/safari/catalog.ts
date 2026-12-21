export const safariCategories = [
  {slug: "private-tanzania-safaris", title: "Private Tanzania Safaris"},
  {slug: "great-migration-safaris", title: "Great Migration Safaris"},
  {slug: "joining-group-safaris", title: "Joining Group Safaris"},
  {slug: "tanzania-safari-and-zanzibar", title: "Safari & Zanzibar Holidays"},
] as const;

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export const interests = ["Wildlife", "Great Migration", "Culture", "Beach", "Birdwatching", "Family", "Honeymoon", "Luxury", "Fly-in"] as const;

export const getSafariCategory = (slug: string) => safariCategories.find(category => category.slug === slug);

export type WebsiteSeo = {
  title?: string;
  description?: string;
  canonical?: string;
  index?: boolean;
  socialTitle?: string;
  socialDescription?: string;
  socialImage?: {src: string; alt?: string};
};

export type TripCatalogDetails = {
  category?: string;
  months?: string[];
  accommodation?: string[];
  interests?: string[];
  start?: string;
  finish?: string;
  cta?: string;
  ratesProposed?: boolean;
};

export const safariFilterKeys = ["duration", "month", "price", "accommodation", "destination", "interest"] as const;
type FilterKey = (typeof safariFilterKeys)[number];
export type SafariFilters = Partial<Record<FilterKey, string>>;

export function readSafariFilters(query: Record<string, string | string[] | undefined>): SafariFilters {
  const filters: SafariFilters = {};
  for (const key of safariFilterKeys) {
    const value = query[key];
    if (typeof value !== "string") continue;
    const choice = value.trim();
    if (!choice || choice.length > 120) continue;
    if ((key === "duration" || key === "price") && !/^[1-9]\d{0,5}$/.test(choice)) continue;
    filters[key] = choice;
  }
  return filters;
}
