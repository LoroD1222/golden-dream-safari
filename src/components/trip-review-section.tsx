import Image from "next/image";
import {SectionEyebrow} from "@/components/button-link";
import {FigmaIcon, RatingStars} from "@/components/figma-icon";
import {ImageWithFallback} from "@/components/image-with-fallback";
import type {Review, SiteSettings} from "@/features/content/model";

const fallbackPhotos = [
  "/images/figma/29bf44cf-4b39-44a1-8b50-e49c110d03bb.png",
  "/images/figma/1ff7fca4-e1c6-405f-81fe-b30fc6376ed7.png",
  "/images/figma/d484cf5c-038e-4090-b80e-af90971936c2.png",
];

export function TripReviewSection({title, reviews, settings, useFallbackPhotos = false}: {
  title: string;
  reviews: Review[];
  settings: SiteSettings["reviews"];
  useFallbackPhotos?: boolean;
}) {
  return <section className="trip-review-section section-shell section-pad" id="trip-reviews" aria-labelledby="trip-reviews-title">
    <div className="trip-review-heading">
      <div><SectionEyebrow>Reviews</SectionEyebrow><h2 id="trip-reviews-title">{title}</h2></div>
      <a href={settings.sourceUrl}>
        <Image src="/images/figma/bbdcd6c3-7767-4a19-bcb1-af6e3ee94048.png" alt="" width={34} height={34}/>
        {settings.aggregateRating} · {settings.aggregateCount} reviews on {settings.sourceName}
        <FigmaIcon name="arrow-card" width={18}/>
      </a>
    </div>
    <div>{reviews.map((review, index) => {
      const photo = review.images[0];
      const fallbackPhoto = useFallbackPhotos ? fallbackPhotos[index] : undefined;
      return <article className={photo?.src || fallbackPhoto ? undefined : "trip-review-card--text"} key={review.id}>
        {photo?.src ? <ImageWithFallback
          src={photo.src}
          fallbackSrc={fallbackPhoto || "/images/itineraries/swt/lion-pride-resting-serengeti.jpg"}
          alt={photo.alt || "Guest trip photo"}
          fallbackAlt=""
          width={390}
          height={215}
        /> : fallbackPhoto && <Image src={fallbackPhoto} alt="Guest trip photo" width={390} height={215}/>}
        <span role="img" aria-label={`${review.rating} out of 5 stars`}><RatingStars compact/></span>
        <blockquote>“{review.quote}”</blockquote>
        <strong>{review.author}</strong>
        <small>{review.meta}</small>
        <a href={review.sourceUrl || settings.sourceUrl}>Find the review on {review.source || settings.sourceName} <FigmaIcon name="arrow-card" width={18}/></a>
      </article>;
    })}</div>
  </section>;
}
