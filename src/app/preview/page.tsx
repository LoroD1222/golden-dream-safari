import type {Metadata} from "next";
import {SafariDirectoryPage, safariDirectoryGroups} from "@/features/safari/directory-page";
import type {SafariSearch} from "@/features/safari/safari-listing";
import {readSafariCategories, readWebsiteTrips} from "@/features/safari/server";

export const metadata: Metadata = {title: "Safari itinerary preview"};

export default async function PreviewPage({searchParams}: {searchParams: Promise<SafariSearch>}) {
  const [categories, trips, query] = await Promise.all([readSafariCategories(true), readWebsiteTrips(true), searchParams]);
  return <SafariDirectoryPage groups={safariDirectoryGroups(categories, trips)} query={query} preview/>;
}
