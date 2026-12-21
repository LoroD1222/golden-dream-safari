import type {PortableTextBlock} from "@portabletext/react";
import type {ItineraryFaq, ItineraryImage} from "@/features/itinerary/model";
import type {WebsiteSeo} from "./catalog";

export type SafariCategory = {
  slug: string;
  title: string;
  heading: string;
  introduction: string;
  body?: PortableTextBlock[];
  featuredImage?: ItineraryImage;
  seo?: WebsiteSeo;
  faqs?: ItineraryFaq[];
  tripSlugs?: string[];
  relatedSlugs?: string[];
  links?: Array<{label: string; href: string}>;
  order?: number;
  cta?: string;
  updatedAt: string;
};
