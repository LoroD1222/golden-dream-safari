import Link from "next/link";
import {getSafariCategory} from "@/features/safari/catalog";
import {readSafariCategories, readWebsiteTrips} from "@/features/safari/server";

export default async function PreviewPage() {
  const [categories, trips] = await Promise.all([readSafariCategories(true), readWebsiteTrips(true)]);
  return <main className="section-shell section-pad">
    <h1>Safari itineraries for review</h1>
    {categories.map(category => getSafariCategory(category.slug) && <section key={category.slug} className="section-pad">
      <h2><Link href={`/preview/${category.slug}`}>{category.title}</Link></h2>
      <ul>{(category.tripSlugs ?? []).flatMap(slug => {
        const trip = trips.find(item => item.slug === slug);
        return trip ? [<li key={slug}><Link href={`/preview/trips/${slug}`}>{trip.title}</Link></li>] : [];
      })}</ul>
    </section>)}
  </main>;
}
