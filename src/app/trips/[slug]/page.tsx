import {tripMetadata, WebsiteTripPage} from "@/features/itinerary/trip-page";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug: string}>};

export async function generateMetadata({params}: Props) {
  return tripMetadata((await params).slug);
}

export default async function Page({params}: Props) {
  return <WebsiteTripPage slug={(await params).slug}/>;
}
