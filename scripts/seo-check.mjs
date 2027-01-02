#!/usr/bin/env node

import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {parse} from "parse5";

const ignoredTags = new Set(["script", "style", "noscript", "svg", "template"]);
const blockTags = new Set(["address", "article", "aside", "blockquote", "dd", "div", "dl", "dt", "fieldset", "figcaption", "figure", "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol", "p", "pre", "section", "table", "td", "th", "tr", "ul"]);
const boundary = "\0";

function* elements(node) {
  if (ignoredTags.has(node.tagName)) return;
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

function attr(node, name) {
  return node?.attrs?.find(attribute => attribute.name === name)?.value;
}

function textContent(node, markBlocks = false) {
  if (ignoredTags.has(node.tagName)) return "";
  if (node.tagName === "br") return " ";
  if (node.nodeName === "#text") return node.value;
  const text = (node.childNodes ?? []).map(child => textContent(child, markBlocks)).join("");
  return markBlocks && blockTags.has(node.tagName) ? `${boundary}${text}${boundary}` : text;
}

const pageText = node => textContent(node).replace(/\s+/gu, " ").trim();
const tokenList = value => (value ?? "").toLowerCase().trim().split(/\s+/);

function words(text) {
  return Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{M}]+)*|&/gu), match => {
    const exact = match[0].normalize("NFKC").toLowerCase().replaceAll("’", "'");
    const variant = exact === "&" ? "and" : exact.normalize("NFKD").replace(/\p{M}/gu, "").replace(/'s$/, "");
    return {exact, variant, start: match.index, end: match.index + match[0].length};
  });
}

function plural(word) {
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  return /(?:s|x|z|ch|sh)$/.test(word) ? `${word}es` : `${word}s`;
}

function sameVariant(actual, expected) {
  return actual === expected || (/^[a-z]{3,}$/.test(expected) && plural(expected) === actual)
    || (/^[a-z]{3,}$/.test(actual) && plural(actual) === expected);
}

function findPhrases(text, phrase) {
  const tokens = words(text);
  const matches = [];
  for (let index = 0; index <= tokens.length - phrase.length; index++) {
    const exact = phrase.every((word, offset) => tokens[index + offset].exact === word.exact);
    if (!exact && !phrase.every((word, offset) => sameVariant(tokens[index + offset].variant, word.variant))) continue;
    const end = index + phrase.length - 1;
    matches.push({status: exact ? "exact" : "variant", text: text.slice(tokens[index].start, tokens[end].end)});
    index = end;
  }
  return {matches, wordCount: tokens.filter(token => token.exact !== "&").length};
}

function placement(name, values, phrase, applicable = true) {
  if (!applicable) return {name, status: "n/a"};
  const matches = values.flatMap(value => findPhrases(value, phrase).matches);
  const best = matches.find(match => match.status === "exact") ?? matches[0];
  return best ? {name, ...best} : {name, status: "missing"};
}

function httpUrl(value, base) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, base);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function pathname(url) {
  try { return decodeURIComponent(url.pathname); } catch { return url.pathname; }
}

function markedDecorative(image) {
  if (tokenList(attr(image, "role")).some(role => ["presentation", "none"].includes(role))) return true;
  for (let node = image; node; node = node.parentNode) {
    if (attr(node, "aria-hidden")?.toLowerCase() === "true") return true;
  }
  return false;
}

const percent = (part, whole, digits = 1) => whole ? Number((100 * part / whole).toFixed(digits)) : 0;

export function auditHtml(html, {url, keyword}) {
  const pageUrl = new URL(url);
  const focus = words(keyword);
  if (!focus.some(token => token.exact !== "&")) throw new Error("Provide a focus keyword with at least one word.");
  const document = parse(html);
  const nodes = [...elements(document)];
  const main = nodes.find(node => node.tagName === "main") ?? nodes.find(node => node.tagName === "body") ?? document;
  const content = [...elements(main)];
  const title = nodes.find(node => node.tagName === "title");
  const description = nodes.find(node => node.tagName === "meta" && attr(node, "name")?.trim().toLowerCase() === "description");
  const paragraphs = content.filter(node => node.tagName === "p").map(pageText).filter(Boolean);
  const opening = paragraphs.find(text => words(text).length >= 8) ?? paragraphs[0] ?? "";
  const images = content.filter(node => node.tagName === "img" && !markedDecorative(node));
  const placements = [
    placement("Page title", [title ? pageText(title) : ""], focus),
    placement("Meta description", [attr(description, "content") ?? ""], focus),
    placement("URL path", [pathname(pageUrl)], focus, pageUrl.pathname !== "/"),
    placement("Main heading (H1)", content.filter(node => node.tagName === "h1").map(pageText), focus),
    placement("Subheadings (H2/H3)", content.filter(node => ["h2", "h3"].includes(node.tagName)).map(pageText), focus),
    placement("Opening paragraph", [opening], focus),
    placement("Image alt text", images.map(image => attr(image, "alt") ?? ""), focus, images.length > 0),
  ];
  const exact = placements.filter(entry => entry.status === "exact").length;
  const variant = placements.filter(entry => entry.status === "variant").length;
  const applicable = placements.filter(entry => entry.status !== "n/a").length;
  const matches = [];
  let wordCount = 0;
  for (const block of textContent(main, true).split(boundary)) {
    const result = findPhrases(block, focus);
    wordCount += result.wordCount;
    matches.push(...result.matches);
  }
  const exactMentions = matches.filter(match => match.status === "exact").length;
  return {
    url: pageUrl.href, keyword, placements,
    coverage: {exact, variant, applicable, exactPercent: percent(exact, applicable), matchPercent: percent(exact + variant, applicable)},
    body: {exact: exactMentions, variant: matches.length - exactMentions, wordCount, mentionsPer100Words: percent(matches.length, wordCount, 2)},
  };
}

async function auditPage({url, keyword}) {
  try {
    const response = await fetch(url, {
      headers: {"User-Agent": "Mozilla/5.0 (compatible; golden-dream-keyword-check/3.0)"},
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType && !["text/html", "application/xhtml+xml"].includes(contentType)) throw new Error(`Expected HTML, received ${contentType}`);
    const finalUrl = response.url || url;
    const result = auditHtml(await response.text(), {url: finalUrl, keyword});
    return {...result, requestedUrl: url};
  } catch (error) {
    return {requestedUrl: url, keyword, error: error.message};
  }
}

const usage = "Usage\n  node scripts/seo-check.mjs <url> \"focus keyword\" [--json]\n  node scripts/seo-check.mjs pages.json [--json]";

function printResult(result) {
  console.log(`\n${result.requestedUrl}`);
  if (result.error) {
    console.log(`Could not audit this page. ${result.error}`);
    return;
  }
  if (result.requestedUrl !== result.url) console.log(`Final URL ${result.url}`);
  console.log(`Focus phrase “${result.keyword}”`);
  for (const {name, status, text} of result.placements) {
    console.log(`[${status.toUpperCase()}] ${name}${text ? ` matches “${text}”` : ""}`);
  }
  const {exact, variant, applicable, exactPercent, matchPercent} = result.coverage;
  console.log(`Exact matches ${exact}/${applicable} (${exactPercent}%). With variants ${exact + variant}/${applicable} (${matchPercent}%).`);
  console.log(`Main content has ${result.body.exact} exact and ${result.body.variant} variant mentions in ${result.body.wordCount} words (${result.body.mentionsPer100Words} per 100 words).`);
}

async function main(args) {
  if (args.includes("--help")) { console.log(usage); return; }
  const json = args.includes("--json");
  const [input, keyword, extra] = args.filter(arg => arg !== "--json");
  const inputUrl = httpUrl(input);
  const manifest = !inputUrl && input?.endsWith(".json") && !keyword;
  if (extra || (!manifest && (!inputUrl || !keyword))) throw new Error(usage);

  const pages = manifest ? JSON.parse(await readFile(input, "utf8")) : [{url: inputUrl.href, keyword}];
  if (!Array.isArray(pages) || !pages.length) throw new Error("Provide a nonempty array of pages.");
  const targets = pages.map((page, index) => {
    const url = httpUrl(page?.url);
    if (!url || typeof page.keyword !== "string" || !words(page.keyword).some(token => token.exact !== "&")) {
      throw new Error(`Page ${index + 1} needs an HTTP or HTTPS URL and a focus keyword.`);
    }
    return {url: url.href, keyword: page.keyword.trim()};
  });

  const results = [];
  for (const target of targets) results.push(await auditPage(target));
  if (json) console.log(JSON.stringify(results, null, 2));
  else for (const result of results) printResult(result);
  if (results.some(result => result.error)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
