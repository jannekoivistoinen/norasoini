import type { Chunk, Entity, EntityMap, EntityMapView } from "./types";

/**
 * Renders entitymap.html from the same data as entitymap.json. It is a plain,
 * self-contained HTML document (no client JavaScript) so that crawlers and AI
 * assistants read exactly what the JSON says.
 */

export type EntityMapPageCopy = {
  title: string;
  description: string;
  h1: string;
  lead: string;
  homeLabel: string;
  publisher: string;
  entities: string;
  quotes: string;
  updated: string;
  moreQuotes: (count: number) => string;
  retrieved: string;
  footer: string;
};

export type EntityMapTheme = {
  background: string;
  card: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  font: string;
  displayFont?: string;
};

export type EntityMapPage = {
  lang: string;
  brand: string;
  homeUrl: string;
  pageUrl: string;
  jsonUrl: string;
  /** Other language versions of this page. */
  alternates?: Array<{ lang: string; label: string; url: string }>;
  copy: EntityMapPageCopy;
  theme: EntityMapTheme;
};

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** JSON for a <script> element: "</script>" inside a string must not end it. */
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function css(theme: EntityMapTheme) {
  return `
:root{--bg:${theme.background};--card:${theme.card};--ink:${theme.ink};--muted:${theme.muted};--accent:${theme.accent};--accent-ink:${theme.accentInk};--font:${theme.font};--display:${theme.displayFont ?? theme.font};--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--ink);font:400 1.0625rem/1.6 var(--font);-webkit-font-smoothing:antialiased}
a{color:inherit;text-underline-offset:.18em}a:hover{color:var(--accent)}
a:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.wrap{max-width:72rem;margin:0 auto;padding:0 clamp(16px,4vw,48px)}
.mono,.meta,.tag,cite,.facts,.toc a,.rel,.same,summary,.top{font-family:var(--mono);font-size:.75rem;letter-spacing:.04em}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:4.5rem}
.top a{text-decoration:none}.brand{font-family:var(--display);font-size:1.375rem;font-weight:700;letter-spacing:0}
h1,h2,h3{font-family:var(--display);margin:0;text-wrap:balance}
h1{font-size:clamp(2.25rem,6vw,4.25rem);line-height:1.05;margin:clamp(24px,5vw,56px) 0 20px;max-width:16ch}
.lead{font-size:clamp(1.0625rem,2vw,1.3125rem);max-width:44rem;margin:0}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 0;padding:0;list-style:none}
.facts li{border:1px solid currentColor;padding:5px 12px;border-radius:999px}
.toc{position:sticky;top:0;z-index:2;background:var(--bg);margin-top:40px;border-bottom:1px solid color-mix(in srgb,var(--ink) 15%,transparent)}
.toc .wrap{display:flex;gap:8px;overflow-x:auto;padding-top:12px;padding-bottom:12px;scrollbar-width:none}
.toc a{flex:none;text-decoration:none;border:1px solid var(--ink);border-radius:999px;padding:5px 14px}
.toc a:hover{background:var(--ink);color:var(--bg)}
section{padding-top:clamp(40px,6vw,72px)}
h2{font-size:clamp(1.75rem,3.5vw,2.5rem);line-height:1.15;margin:0 0 24px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,28rem),1fr))}
.entity{background:var(--card);border-radius:8px;padding:clamp(20px,3vw,28px);display:flex;flex-direction:column;gap:12px;min-width:0;scroll-margin-top:72px}
.entity:target{outline:3px solid var(--accent)}
h3{font-size:1.375rem;line-height:1.25}
h3 a{text-decoration:none}h3 a:hover{text-decoration:underline}
.meta{display:flex;flex-wrap:wrap;gap:6px;margin:0}
.tag{padding:3px 10px;border-radius:999px;background:var(--bg)}
.tag.label{background:var(--accent);color:var(--accent-ink)}
.desc{margin:0}
.rel,.same{margin:0;color:var(--muted);line-height:1.8;overflow-wrap:anywhere}
blockquote{margin:0;padding:12px 16px;background:var(--bg);border-left:3px solid var(--accent);font-size:.9375rem;line-height:1.55}
cite{display:block;font-style:normal;color:var(--muted);margin-top:8px;font-size:.6875rem;overflow-wrap:anywhere}
details summary{cursor:pointer;color:var(--muted)}details[open] summary{margin-bottom:10px}details blockquote+blockquote{margin-top:10px}
footer{margin-top:clamp(56px,8vw,96px);padding:40px 0 56px;border-top:1px solid color-mix(in srgb,var(--ink) 15%,transparent);color:var(--muted);font-size:.9375rem}
footer p{margin:0 0 8px;max-width:44rem}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;
}

function renderChunk(chunk: Chunk, retrieved: string) {
  // The visible "published by" line is required by the spec: it is what
  // survives when a pipeline strips the markup.
  return `<blockquote data-publisher="${esc(chunk.publisher)}" cite="${esc(chunk.sourceUrl)}">${esc(chunk.text)}<cite><a href="${esc(chunk.sourceUrl)}">${esc(chunk.pageTitle)}</a> · published by ${esc(chunk.publisher)} · ${retrieved} ${chunk.retrieved.slice(0, 10)}</cite></blockquote>`;
}

function hostLabel(url: string) {
  const wikidata = url.match(/wikidata\.org\/wiki\/(Q\d+)/);
  if (wikidata) return `Wikidata ${wikidata[1]}`;
  try {
    return new URL(url).hostname.replace(/^www\./, "") + new URL(url).pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
}

function renderEntity(entity: Entity, view: EntityMapView, page: EntityMapPage, ids: Set<string>) {
  const { copy } = page;
  const tag = view.tags[entity.entityId];
  const tags = [
    `<span class="tag">${entity["@type"]}</span>`,
    `<span class="tag">#${esc(entity.entityId)}</span>`,
    tag && `<span class="tag label">${esc(tag)}</span>`,
  ]
    .filter(Boolean)
    .join("");
  const name = entity.url ? `<a href="${esc(entity.url)}">${esc(entity.name)}</a>` : esc(entity.name);
  const relations = (entity.relations ?? [])
    .map((relation) => {
      const target = ids.has(relation.targetId)
        ? `<a href="#${esc(relation.targetId)}">${esc(relation.targetName)}</a>`
        : esc(relation.targetName);
      return `${relation.predicate} ${target}`;
    })
    .join(" · ");
  const sameAs = (entity.sameAs ?? [])
    .map((url) => `<a href="${esc(url)}" rel="noopener">${esc(hostLabel(url))}</a>`)
    .join(" · ");
  const [first, ...rest] = entity.hasChunks;
  const more = rest.length
    ? `<details><summary>${esc(copy.moreQuotes(rest.length))}</summary>${rest
        .map((chunk) => renderChunk(chunk, copy.retrieved))
        .join("")}</details>`
    : "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": view.schemaTypes[entity.entityId] ?? "Thing",
    "@id": `${page.pageUrl}#${entity.entityId}`,
    name: entity.name,
    ...(entity.alternateName && { alternateName: entity.alternateName }),
    description: entity.description,
    ...(entity.url && { url: entity.url }),
    ...(entity.sameAs && { sameAs: entity.sameAs }),
  };
  return [
    `<article class="entity" id="${esc(entity.entityId)}">`,
    `<p class="meta">${tags}</p>`,
    `<h3>${name}</h3>`,
    `<p class="desc">${esc(entity.description)}</p>`,
    relations && `<p class="rel">${relations}</p>`,
    sameAs && `<p class="same">sameAs: ${sameAs}</p>`,
    renderChunk(first, copy.retrieved),
    more,
    `<script type="application/ld+json">${scriptJson(jsonLd)}</script>`,
    `</article>`,
  ]
    .filter(Boolean)
    .join("");
}

export function renderEntityMapHtml(
  { map, view }: { map: EntityMap; view: EntityMapView },
  page: EntityMapPage,
): string {
  const { copy } = page;
  const byId = new Map(map.entities.map((entity) => [entity.entityId, entity]));
  const ids = new Set(byId.keys());
  const quoteCount = map.entities.reduce((sum, entity) => sum + entity.hasChunks.length, 0);
  const jsonName = new URL(page.jsonUrl).pathname.slice(1);
  const alternates = page.alternates ?? [];

  const sections = view.groups
    .map(
      (group) =>
        `<section id="${esc(group.id)}"><h2>${esc(group.title)}</h2><div class="grid">${group.entityIds
          .map((id) => byId.get(id))
          .filter((entity): entity is Entity => Boolean(entity))
          .map((entity) => renderEntity(entity, view, page, ids))
          .join("")}</div></section>`,
    )
    .join("");

  return `<!doctype html>
<html lang="${page.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(copy.title)}</title>
<meta name="description" content="${esc(copy.description)}">
<link rel="canonical" href="${esc(page.pageUrl)}">
${alternates.map((alt) => `<link rel="alternate" hreflang="${alt.lang}" href="${esc(alt.url)}">`).join("\n")}
${alternates.length ? `<link rel="alternate" hreflang="${page.lang}" href="${esc(page.pageUrl)}">` : ""}
<link rel="alternate" type="application/json" href="${esc(page.jsonUrl)}">
<link rel="entitymap" type="application/json" href="${esc(page.jsonUrl)}">
<link rel="icon" href="/favicon.ico">
<style>${css(page.theme)}</style></head>
<body>
<header class="wrap top"><a class="brand" href="${esc(page.homeUrl)}" aria-label="${esc(copy.homeLabel)}">${esc(page.brand)}</a><span>${alternates
    .map((alt) => `<a href="${esc(alt.url)}" hreflang="${alt.lang}" lang="${alt.lang}">${esc(alt.label)}</a> · `)
    .join("")}<a href="${esc(page.homeUrl)}">${esc(new URL(page.homeUrl).hostname.replace(/^www\./, ""))} →</a></span></header>
<main>
<div class="wrap">
<p class="mono">Entity map · <a href="https://entitymap.org/spec/v1.0">EntityMap v1.0</a></p>
<h1>${esc(copy.h1)}</h1>
<p class="lead">${esc(copy.lead)}</p>
<ul class="facts"><li>${esc(copy.publisher)}: ${esc(map.publisher.name)}</li><li>${map.entities.length} ${esc(copy.entities)}</li><li>${quoteCount} ${esc(copy.quotes)}</li><li>${esc(copy.updated)} ${map.generated.slice(0, 10)}</li><li>${map.verificationStatus}</li><li><a href="${esc(page.jsonUrl)}">${esc(jsonName)}</a></li></ul>
</div>
<nav class="toc" aria-label="Sections"><div class="wrap">${view.groups
    .map((group) => `<a href="#${esc(group.id)}">${esc(group.title)}</a>`)
    .join("")}</div></nav>
<div class="wrap">${sections}</div>
</main>
<footer><div class="wrap"><p>${esc(copy.footer)}</p>
<p><a href="${esc(page.jsonUrl)}">${esc(jsonName)}</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://entitymap.org/spec/v1.0">EntityMap v1.0</a></p></div></footer>
</body></html>`;
}
