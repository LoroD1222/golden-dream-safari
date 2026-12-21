import type {MetadataRoute} from "next";
import {siteOrigin} from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  return {rules: {userAgent: "*", allow: "/", disallow: ["/preview/", "/admin/", "/api/"]}, sitemap: `${siteOrigin}/sitemap.xml`};
}
