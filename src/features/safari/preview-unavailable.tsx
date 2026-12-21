import {MarketingShell} from "@/components/marketing-shell";

export function PreviewUnavailable() {
  return <MarketingShell preview>
    <section className="section-shell section-pad" aria-labelledby="preview-unavailable-title">
      <h1 id="preview-unavailable-title">Safari preview temporarily unavailable</h1>
      <p>We couldn&apos;t load the latest drafts from Sanity. Try reloading this page.</p>
      <form method="get">
        <button className="button button--dark" type="submit">Try again</button>
      </form>
    </section>
  </MarketingShell>;
}
