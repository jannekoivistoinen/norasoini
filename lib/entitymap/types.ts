/**
 * EntityMap v1.0 (https://entitymap.org/spec/v1.0).
 * `/entitymap.json` is the machine-readable file, `/entitymap.html` is rendered from it.
 */

export const ENTITY_TYPES = [
  "Concept",
  "ProprietaryTerm",
  "Methodology",
  "Metric",
  "Taxonomy",
  "Person",
  "Organization",
  "SoftwareProduct",
  "PhysicalProduct",
  "Service",
  "Platform",
  "Place",
  "Event",
  "Standard",
  "Regulation",
] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

export const TIER_1_PREDICATES = [
  "INSTANCE_OF",
  "PART_OF",
  "INCLUDES",
  "DEPENDS_ON",
  "REQUIRES",
  "MEASURES",
  "PRODUCED_BY",
  "REGULATED_BY",
  "AUTHORED_BY",
  "AFFILIATED_WITH",
  "COVERS",
] as const;
export const TIER_2_PREDICATES = [
  "RELATES_TO",
  "PRECEDES",
  "ENABLES",
  "PREVENTS",
  "CONFLICTS_WITH",
  "DESCRIBED_BY",
  "OFFERS",
] as const;
/** Interpretive predicates: `confidence` is mandatory. */
export const TIER_3_PREDICATES = [
  "IMPROVES",
  "DEGRADES",
  "LEADS_TO",
  "SUITED_FOR",
  "TARGETS",
  "ACHIEVES",
] as const;
export const PREDICATES = [
  ...TIER_1_PREDICATES,
  ...TIER_2_PREDICATES,
  ...TIER_3_PREDICATES,
] as const;
export type Predicate = (typeof PREDICATES)[number];

export type Relation = {
  predicate: Predicate;
  targetId: string;
  targetName: string;
  confidence?: "declared" | "inferred";
  /** Qualifies the relation, e.g. the years it held. */
  context?: { temporal?: string; condition?: string };
};

export type Chunk = {
  chunkId: string;
  /** Quoted from the source page, at most 600 characters. */
  text: string;
  sourceUrl: string;
  pageTitle: string;
  /** Must equal the root `publisher.name` exactly. */
  publisher: string;
  retrieved: string;
  contentType: "definition" | "evidence" | "example" | "statistic" | "procedure";
};

export type Entity = {
  entityId: string;
  "@type": EntityType;
  name: string;
  description: string;
  hasChunks: Chunk[];
  alternateName?: string[];
  url?: string;
  sameAs?: string[];
  relations?: Relation[];
};

export type EntityMap = {
  version: "1.0";
  schema: "https://entitymap.org/spec/v1.0";
  profile: "core";
  publisher: { name: string; url: string };
  generated: string;
  inLanguage: string;
  verificationStatus: "self-declared" | "generator-draft" | "third-party-verified";
  entities: Entity[];
};

/** Presentation data for entitymap.html. Not part of the JSON file. */
export type EntityMapView = {
  groups: Array<{ id: string; title: string; entityIds: string[] }>;
  /** Short label shown on the card, e.g. a price. */
  tags: Record<string, string>;
  /** schema.org type used in the page's JSON-LD for each entity. */
  schemaTypes: Record<string, string>;
};
