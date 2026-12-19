#!/usr/bin/env node
/**
 * Checks that every quote in the entity map is really on the page it cites.
 *
 *   npm run build && npm run start
 *   npm run check:entitymap            # http://localhost:3000
 *   npm run check:entitymap -- https://example.com /entitymap.json
 *
 * Reads each entity map file (default: every one listed in ENTITYMAP_FILES
 * below) from the given site, fetches each cited page from the
 * same site and looks for the quote in its visible text, or in the answers of
 * the page's FAQ, which stay collapsed until a visitor opens them. It also
 * compares each quote's pageTitle with the page's <title>.
 * The spec rules themselves are checked at build time (lib/entitymap/validate.ts).
 */

const ENTITYMAP_FILES = ["/entitymap.json", "/entitymap-en.json"];
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const files = process.argv.length > 3 ? process.argv.slice(3) : ENTITYMAP_FILES;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(html) {
  return html
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name] ?? match);
}

function visibleText(html) {
  return decode(
    html
      .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, "")
      .replace(/<[^>]+>/g, ""),
  );
}

/** Answers in the page's FAQPage structured data: the collapsed FAQ items. */
function faqText(html) {
  const answers = [];
  const blocks = html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const [, json] of blocks) {
    try {
      const data = JSON.parse(json);
      if (data["@type"] !== "FAQPage") continue;
      for (const item of data.mainEntity ?? []) {
        answers.push(item.acceptedAnswer?.text ?? "");
      }
    } catch {
      // Not JSON we can read: nothing to add.
    }
  }
  return answers.join(" ");
}

// Compare letters and digits only: markup splits text into elements, so
// whitespace and punctuation between them cannot be relied on.
const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}€%]/gu, "");

const pages = new Map();
async function loadPage(path) {
  if (!pages.has(path)) {
    const response = await fetch(`${base}${path}`, { redirect: "manual" });
    if (response.status !== 200) {
      pages.set(path, { error: `HTTP ${response.status}` });
    } else {
      const html = await response.text();
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      pages.set(path, {
        text: normalize(visibleText(html)),
        faq: normalize(faqText(html)),
        title: normalize(decode(title)),
      });
    }
  }
  return pages.get(path);
}

let failures = 0;
let checked = 0;
let inFaq = 0;

for (const file of files) {
  const response = await fetch(`${base}${file}`);
  if (!response.ok) {
    failures += 1;
    console.error(`${file}: HTTP ${response.status}`);
    continue;
  }
  const map = await response.json();

  for (const entity of map.entities) {
    for (const chunk of entity.hasChunks) {
      checked += 1;
      const path = new URL(chunk.sourceUrl).pathname;
      const page = await loadPage(path);
      const where = `${file} ${chunk.chunkId} (${entity.name})`;
      if (page.error) {
        failures += 1;
        console.error(`${where}: ${path} answered ${page.error}`);
        continue;
      }
      const quote = normalize(chunk.text);
      if (page.text.includes(quote)) {
        // On the page as visible text.
      } else if (page.faq.includes(quote)) {
        inFaq += 1;
      } else {
        failures += 1;
        console.error(
          `${where}: quote not found on ${path}\n    "${chunk.text.slice(0, 140)}"`,
        );
      }
      if (page.title !== normalize(chunk.pageTitle)) {
        failures += 1;
        console.error(`${where}: pageTitle "${chunk.pageTitle}" is not the title of ${path}`);
      }
    }
  }
}

console.log(
  `${checked} quotes checked on ${pages.size} pages (${inFaq} in collapsed FAQ answers), ${failures} failed.`,
);
process.exit(failures ? 1 : 0);
