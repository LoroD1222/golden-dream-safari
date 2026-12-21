import {SafariCategoryPage, safariCategoryMetadata} from "@/features/safari/category-page";

type Props = {params: Promise<{category: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>};

export async function generateMetadata({params, searchParams}: Props) {
  return safariCategoryMetadata((await params).category, searchParams, true);
}

export default async function Page({params, searchParams}: Props) {
  return <SafariCategoryPage slug={(await params).category} searchParams={searchParams} preview/>;
}
