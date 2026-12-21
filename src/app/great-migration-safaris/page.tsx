import {SafariCategoryPage, safariCategoryMetadata} from "@/features/safari/category-page";

export const dynamic = "force-dynamic";

const slug = "great-migration-safaris";
type Props = {searchParams: Promise<Record<string, string | string[] | undefined>>};

export async function generateMetadata({searchParams}: Props) {
  return safariCategoryMetadata(slug, searchParams);
}

export default function Page({searchParams}: Props) {
  return <SafariCategoryPage slug={slug} searchParams={searchParams}/>;
}
