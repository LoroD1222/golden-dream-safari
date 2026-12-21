import type {Metadata} from "next";
import type {WebsiteSeo} from "./catalog";
import {siteOrigin} from "@/data/site";

export function websiteMetadata(
  {title, description, path, image, seo}: {title: string; description?: string; path: string; image?: WebsiteSeo["socialImage"]; seo?: WebsiteSeo},
  preview = false,
): Metadata {
  const name = seo?.title || title;
  const summary = seo?.description || description;
  const socialImage = seo?.socialImage?.src ? seo.socialImage : image;
  const absoluteTitle = name.endsWith(" | Golden Dream Safaris") ? {absolute: name} : name;
  let canonical = path;
  if (seo?.canonical) {
    try {
      if (new URL(seo.canonical).origin === new URL(siteOrigin).origin) canonical = seo.canonical;
    } catch { /* Use the canonical route for malformed overrides. */ }
  }
  return {
    title: absoluteTitle,
    description: summary,
    alternates: {canonical},
    robots: preview || seo?.index === false ? {index: false, follow: false} : undefined,
    openGraph: {
      title: seo?.socialTitle || name,
      description: seo?.socialDescription || summary,
      url: canonical,
      images: socialImage?.src ? [{url: socialImage.src, alt: socialImage.alt || title}] : [],
    },
  };
}
