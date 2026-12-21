import type {Metadata} from "next";
import {SafariDirectoryPage, safariDirectoryGroups} from "@/features/safari/directory-page";
import type {SafariSearch} from "@/features/safari/safari-listing";
import {PreviewUnavailable} from "@/features/safari/preview-unavailable";
import {readPreviewCategories, readPreviewTrips} from "@/features/safari/server";

export const metadata: Metadata = {title: "Safari itinerary preview"};

export default async function PreviewPage({searchParams}: {searchParams: Promise<SafariSearch>}) {
  const [categories, trips, query] = await Promise.all([readPreviewCategories(), readPreviewTrips(), searchParams]);
  if (!categories || !trips) return <PreviewUnavailable/>;
  return <SafariDirectoryPage groups={safariDirectoryGroups(categories, trips)} query={query} preview/>;
}
