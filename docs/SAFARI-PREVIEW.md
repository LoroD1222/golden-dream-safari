# Safari category and itinerary review

The feature branch contains four Sanity-backed category pages and a private website preview for the 26 expanded trips. It includes the catalogue filters, draft SEO metadata, rich text, related trips, and the registered Envato photos. The preview uses the website’s regular category and trip layouts.

## Open the preview

The active local preview is [the safari overview](http://127.0.0.1:3100/preview), the private version of the general `/trips` page. It has four category cards and the full draft itinerary catalogue, with a separate page for every category and trip. Preview routes have private cache headers and noindex metadata. Normal website routes, production sitemap, and public Sanity reads use published records.

For a new local preview, set the server-only `SANITY_API_READ_TOKEN`, set `SANITY_PREVIEW_LOCAL=1`, and run `npm run dev -- -H 127.0.0.1 -p 3100`. Use a Sanity credential that can read drafts. Keep this flag for a loopback-only server.

A shared review deployment uses a dedicated read-only Sanity credential and `SAFARI_PREVIEW_USER` and `SAFARI_PREVIEW_PASSWORD`. Preview routes are disabled in Vercel’s production environment. The branch’s Studio adds an **Open website preview** action. Configure `SANITY_STUDIO_PREVIEW_ORIGIN` when the Studio and website use a shared review host.

## Before approval to publish

- Reconcile the older Sanity prices on three already-live trips and the older photos on 17 against the public seed. Review the revised four-day private safari price with the owner. Verify current supplier prices, joining departures, and proposed Zanzibar prices. Leave the live content source on its current setting during reconciliation.
- Confirm suitable day and accommodation photos for named locations where still missing. Confirm any additional Family, Honeymoon, Luxury, or Fly-in labels with the client before assigning them.
- Publish the hosted Studio schema only when its branch changes are approved. Coordinate all 26 Sanity itinerary releases, the four categories, and the site’s `ITINERARY_CONTENT_SOURCE=sanity` setting. Review the Studio’s **Website status** and price-approval fields before publishing itinerary records. Keep the existing Zanzibar ad landing URL and itinerary URLs.
- Check title and description, canonical URLs, mobile layouts, sitemap, and Schema.org markup on the release preview. Filter URLs are excluded from the sitemap and carry noindex. Use Search Console and real PageSpeed results on a reachable review or release URL.

## Tracking

Existing Meta lead and campaign events remain in place. Set the correct `NEXT_PUBLIC_GTM_ID` or `NEXT_PUBLIC_GA4_ID` for Google measurement. The Google tag waits for permission. For GTM, map `generate_lead`, `whatsapp_click`, `email_click`, and `phone_click` in the client’s container. Test the received events with the account owner. Set `GOOGLE_SITE_VERIFICATION` if Search Console requires HTML-tag verification. A confirmed-booking conversion still depends on an event or webhook from the system that confirms bookings. Quotes are measured as enquiries.
