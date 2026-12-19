import type {
  Chunk,
  Entity,
  EntityMap,
  EntityMapView,
  EntityType,
  Predicate,
  Relation,
} from "./types";
import { validateEntityMap } from "./validate";

/**
 * Builds an EntityMap v1.0 file (and the data for its HTML page) from a site
 * definition in `./site.ts`. Quotes are read from the same message files the
 * pages render, so a text edit on the site moves the quote with it; run
 * `npm run check:entitymap` against a running build to confirm every quote is
 * still on the page it cites.
 */

const MAX_CHUNK = 600;
const MAX_CHUNKS = 5;

/** A value in every language of the map, or one value for all of them. */
export type Localized<L extends string> = string | Record<L, string>;

export type PageSpec<L extends string> = Record<L, { path: string; title: string }>;

export type ChunkRef<L extends string, P extends string> = {
  page: P;
  /** Dotted path in the message file, e.g. "component.hero.description". */
  key?: string;
  /** Literal text, used when the page has no message for it. */
  text?: Localized<L>;
  /** Use only this line (0-based) of a multi-line message: a list item or paragraph. */
  line?: number;
  /** Keep only the first `sentences` sentences of the message. */
  sentences?: number;
  /** Start from the first sentence that contains this text (any language: give one per locale). */
  from?: Localized<L>;
  contentType?: Chunk["contentType"];
};

export type RelationSpec = [
  predicate: Predicate,
  targetId: string,
  options?: Pick<Relation, "confidence" | "context">,
];

export type EntitySpec<L extends string, P extends string> = {
  /** Permanent id: never reuse or renumber one. */
  id: string;
  type: EntityType;
  /** schema.org type for the HTML page's JSON-LD (default: Thing). */
  schemaType?: string;
  group: string;
  name: Localized<L>;
  description: Localized<L>;
  chunks: Array<ChunkRef<L, P>>;
  alternateName?: string[];
  url?: Localized<L>;
  sameAs?: string[];
  tag?: Localized<L>;
  relations?: RelationSpec[];
};

export type SiteSpec<L extends string, P extends string> = {
  publisher: string;
  baseUrl: string;
  locales: readonly L[];
  messages: Record<L, unknown>;
  pages: Record<P, PageSpec<L>>;
  groups: Array<{ id: string; title: Localized<L> }>;
  entities: Array<EntitySpec<L, P>>;
};

export function pick<L extends string>(value: Localized<L>, locale: L): string {
  return typeof value === "string" ? value : value[locale];
}

function resolve(messages: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => {
    if (node === null || node === undefined) return undefined;
    return (node as Record<string, unknown>)[part];
  }, messages);
}

/** Message text as a visitor sees it: no markdown, one line. */
export function plain(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|\s)[*_]([^*_]+)[*_](?=\s|[.,!?]|$)/g, "$1$2")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits on sentence ends only, so "Next.js" and "€2.5M" stay whole. */
function splitSentences(value: string) {
  const boundary = /[.!?]["”’')]?\s+(?=[A-ZÅÄÖÜ0-9"“‘'(])/g;
  const result: string[] = [];
  let start = 0;
  let match = boundary.exec(value);
  while (match) {
    result.push(value.slice(start, match.index + match[0].trimEnd().length));
    start = match.index + match[0].length;
    match = boundary.exec(value);
  }
  if (start < value.length) result.push(value.slice(start));
  return result;
}

/** Longest run of whole sentences from the start that fits a chunk. */
function clip(text: string, max = MAX_CHUNK) {
  if (text.length <= max) return text;
  let out = "";
  for (const sentence of splitSentences(text)) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  return out || text.slice(0, text.lastIndexOf(" ", max));
}

function chunkText<L extends string, P extends string>(
  ref: ChunkRef<L, P>,
  locale: L,
  messages: unknown,
): string {
  let text = "";
  if (ref.key) {
    const value = resolve(messages, ref.key);
    if (typeof value !== "string") {
      throw new Error(`Entity map: no message "${ref.key}" in ${locale}`);
    }
    if (ref.line !== undefined) {
      const lines = value.split("\n").map(plain).filter(Boolean);
      if (lines[ref.line] === undefined) {
        throw new Error(`Entity map: no line ${ref.line} in "${ref.key}" (${locale})`);
      }
      text = lines[ref.line];
    } else {
      text = plain(value);
    }
  } else if (ref.text) {
    text = plain(pick(ref.text, locale));
  }
  if (ref.from || ref.sentences) {
    let all = splitSentences(text);
    if (ref.from) {
      const needle = pick(ref.from, locale);
      const index = all.findIndex((sentence) => sentence.includes(needle));
      if (index < 0) throw new Error(`Entity map: "${needle}" not in ${ref.key ?? "text"}`);
      all = all.slice(index);
    }
    if (ref.sentences) all = all.slice(0, ref.sentences);
    text = all.join(" ");
  }
  return clip(text);
}

const cache = new Map<string, { map: EntityMap; view: EntityMapView }>();

export function buildEntityMap<L extends string, P extends string>(
  site: SiteSpec<L, P>,
  locale: L,
): { map: EntityMap; view: EntityMapView } {
  const cached = cache.get(locale);
  if (cached) return cached;

  const generated = new Date().toISOString();
  const base = site.baseUrl.replace(/\/$/, "");
  const messages = site.messages[locale];
  const names: Record<string, string> = {};
  for (const spec of site.entities) names[spec.id] = pick(spec.name, locale);

  const entities: Entity[] = site.entities.map((spec) => {
    const hasChunks: Chunk[] = spec.chunks.slice(0, MAX_CHUNKS).map((ref, index) => {
      const page = site.pages[ref.page][locale];
      return {
        chunkId: `${spec.id}_c${index + 1}`,
        text: chunkText(ref, locale, messages),
        sourceUrl: `${base}${page.path}`,
        pageTitle: page.title,
        publisher: site.publisher,
        retrieved: generated,
        contentType: ref.contentType ?? "evidence",
      };
    });
    const relations: Relation[] = (spec.relations ?? []).map(
      ([predicate, targetId, options]) => ({
        predicate,
        targetId,
        targetName: names[targetId] ?? targetId,
        ...options,
      }),
    );
    return {
      entityId: spec.id,
      "@type": spec.type,
      name: pick(spec.name, locale),
      description: pick(spec.description, locale),
      hasChunks,
      ...(spec.alternateName ? { alternateName: spec.alternateName } : {}),
      ...(spec.url ? { url: pick(spec.url, locale) } : {}),
      ...(spec.sameAs?.length ? { sameAs: spec.sameAs } : {}),
      ...(relations.length ? { relations } : {}),
    };
  });

  const map: EntityMap = {
    version: "1.0",
    schema: "https://entitymap.org/spec/v1.0",
    profile: "core",
    publisher: { name: site.publisher, url: `${base}/` },
    generated,
    inLanguage: locale,
    verificationStatus: "self-declared",
    entities,
  };

  const errors = validateEntityMap(map);
  if (errors.length > 0) {
    throw new Error(`Entity map (${locale}) is not valid EntityMap v1.0:\n${errors.join("\n")}`);
  }

  const view: EntityMapView = {
    groups: site.groups
      .map((group) => ({
        id: group.id,
        title: pick(group.title, locale),
        entityIds: site.entities.filter((spec) => spec.group === group.id).map((spec) => spec.id),
      }))
      .filter((group) => group.entityIds.length > 0),
    tags: {},
    schemaTypes: {},
  };
  for (const spec of site.entities) {
    if (spec.tag) view.tags[spec.id] = pick(spec.tag, locale);
    view.schemaTypes[spec.id] = spec.schemaType ?? "Thing";
  }

  const result = { map, view };
  cache.set(locale, result);
  return result;
}
