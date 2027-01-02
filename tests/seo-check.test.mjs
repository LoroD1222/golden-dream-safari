import assert from "node:assert/strict";
import test from "node:test";
import {auditHtml} from "../scripts/seo-check.mjs";

const origin = "https://www.example.com";
const page = (head, body = "") => `<!doctype html><html><head>${head}</head><body><main>${body}</main></body></html>`;
const check = (result, name) => result.placements.find(entry => entry.name === name);

test("reports exact and variant placements with their matched wording", () => {
  const result = auditHtml(page(
    '<title>8 Days Safaris &amp; Zanzibar</title><meta name="description" content="An 8-day Safari and Zanzibar trip.">',
    '<h1>8-day Safari &amp; <span>Zanzibar</span></h1><h2>8-day Safari &amp; Zanzibar</h2><h3>8 Day Safari and Zanzibar</h3>',
  ), {url: `${origin}/trips/8-days-safaris-and-zanzibar`, keyword: "8 day safari and Zanzibar"});
  assert.deepEqual(check(result, "Page title"), {name: "Page title", status: "variant", text: "8 Days Safaris & Zanzibar"});
  assert.deepEqual(check(result, "Meta description"), {name: "Meta description", status: "exact", text: "8-day Safari and Zanzibar"});
  assert.deepEqual(check(result, "URL path"), {name: "URL path", status: "variant", text: "8-days-safaris-and-zanzibar"});
  assert.equal(check(result, "Main heading (H1)").status, "variant");
  assert.equal(check(result, "Subheadings (H2/H3)").status, "exact");
  assert.deepEqual(result.coverage, {exact: 2, variant: 3, applicable: 6, exactPercent: 33.3, matchPercent: 83.3});
});

test("skips homepage URL paths and image placements with only decorative images", () => {
  const result = auditHtml(page(
    '<title>Safari and Zanzibar</title>',
    '<h1>Safari and Zanzibar</h1><span aria-hidden="true"><img src="icon.svg" alt="Safari and Zanzibar"></span>'
      + '<img src="decor.svg" role="presentation" alt="Safari and Zanzibar">',
  ), {url: origin, keyword: "safari and Zanzibar"});
  assert.equal(check(result, "URL path").status, "n/a");
  assert.equal(check(result, "Image alt text").status, "n/a");
  assert.deepEqual(result.coverage, {exact: 2, variant: 0, applicable: 5, exactPercent: 40, matchPercent: 40});
});

test("checks alt text on content images and ignores decorative wording", () => {
  const result = auditHtml(page("", '<img src="photo.jpg" alt="Safaris &amp; Zanzibar">'
    + '<img src="decor.svg" role="presentation" alt="Safari and Zanzibar">'), {url: origin, keyword: "safari and Zanzibar"});
  assert.deepEqual(check(result, "Image alt text"), {name: "Image alt text", status: "variant", text: "Safaris & Zanzibar"});
});

test("counts main-content mentions without joining text from separate blocks", () => {
  const result = auditHtml(page("<title>Tanzania safari</title>",
    '<p>Adventure</p><p>Join a <em>Tanzania</em> safari with a local guide.</p><p>Tanzania Safaris and Tanzania safari.</p>'
      + '<p>Tanzania</p><p>Safari departures</p><script>console.log("Tanzania safari")</script>'),
  {url: origin, keyword: "Tanzania safari"});
  assert.deepEqual(check(result, "Opening paragraph"), {name: "Opening paragraph", status: "exact", text: "Tanzania safari"});
  assert.equal(result.body.exact, 2);
  assert.equal(result.body.variant, 1);
  assert.equal(result.body.mentionsPer100Words, Number((300 / result.body.wordCount).toFixed(2)));
});

test("passes through the final path and skips no existing copy placements", () => {
  const result = auditHtml(page("<title>Other trip</title>"), {url: `${origin}/trips/8-days-lemosho-route?package=one`, keyword: "8 day Lemosho route"});
  assert.deepEqual(check(result, "URL path"), {name: "URL path", status: "variant", text: "8-days-lemosho-route"});
  assert.equal(check(result, "Meta description").status, "missing");
  assert.equal(check(result, "Main heading (H1)").status, "missing");
  assert.throws(() => auditHtml(page(""), {url: origin, keyword: "&"}), /focus keyword/);
});
