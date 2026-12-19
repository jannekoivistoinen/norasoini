import {
  ENTITY_TYPES,
  PREDICATES,
  TIER_3_PREDICATES,
  type EntityMap,
} from "./types";

const HUB_TYPES = ["Concept", "ProprietaryTerm", "Taxonomy"];
const OPPOSITES: Array<[string, string]> = [
  ["PART_OF", "INCLUDES"],
  ["IMPROVES", "DEGRADES"],
  ["ENABLES", "PREVENTS"],
];

/**
 * The error conditions of the EntityMap v1.0 validator (spec §7), plus one
 * rule of our own: every entity is the target of at least one relation.
 * Returns one message per problem.
 */
export function validateEntityMap(map: EntityMap): string[] {
  const errors: string[] = [];
  const fail = (where: string, message: string) => errors.push(`${where}: ${message}`);

  if (map.version !== "1.0") fail("root", "version must be 1.0");
  if (map.schema !== "https://entitymap.org/spec/v1.0") fail("root", "wrong schema");
  if (!map.publisher?.name || !map.publisher?.url) fail("root", "publisher incomplete");
  if (!map.generated || Number.isNaN(Date.parse(map.generated))) {
    fail("root", "generated must be an ISO 8601 timestamp");
  }
  if (!map.entities?.length) fail("root", "no entities");

  const names: Record<string, string> = {};
  for (const entity of map.entities) {
    if (names[entity.entityId] !== undefined) fail("root", `duplicate entityId ${entity.entityId}`);
    names[entity.entityId] = entity.name;
  }

  const chunkIds: Record<string, true> = {};
  const pairs: Record<string, true> = {};
  const targeted: Record<string, true> = {};

  for (const entity of map.entities) {
    const where = entity.entityId;
    if (!entity.name?.trim()) fail(where, "missing name");
    if (!entity.description?.trim()) fail(where, "missing description");
    if (/undefined|null|NaN|\(\)|: \.|  /.test(entity.description ?? "")) {
      fail(where, `description has an empty value: "${entity.description}"`);
    }
    if (!ENTITY_TYPES.includes(entity["@type"])) fail(where, "not a v1.0 core type");

    const chunks = entity.hasChunks ?? [];
    if (chunks.length < 1 || chunks.length > 5) {
      fail(where, `needs 1–5 chunks, has ${chunks.length}`);
    }
    for (const chunk of chunks) {
      if (chunkIds[chunk.chunkId]) fail(where, `duplicate chunkId ${chunk.chunkId}`);
      chunkIds[chunk.chunkId] = true;
      if (!chunk.text?.trim()) fail(chunk.chunkId, "empty text");
      if ((chunk.text ?? "").length > 600) fail(chunk.chunkId, "text over 600 characters");
      if (!/^https:\/\//.test(chunk.sourceUrl)) {
        fail(chunk.chunkId, `bad sourceUrl ${chunk.sourceUrl}`);
      }
      if (!chunk.pageTitle?.trim()) fail(chunk.chunkId, "missing pageTitle");
      if (chunk.publisher !== map.publisher.name) {
        fail(chunk.chunkId, "publisher does not match publisher.name");
      }
    }

    const used: Record<string, true> = {};
    for (const relation of entity.relations ?? []) {
      const label = `${where} ${relation.predicate} ${relation.targetId}`;
      if (!PREDICATES.includes(relation.predicate)) fail(label, "unknown predicate");
      if (!relation.targetName) fail(label, "missing targetName");
      if (names[relation.targetId] === undefined) fail(label, "target does not exist");
      else if (names[relation.targetId] !== relation.targetName) {
        fail(label, "targetName mismatch");
      }
      if (relation.targetId === where) fail(label, "relation points at itself");
      if (
        (TIER_3_PREDICATES as readonly string[]).includes(relation.predicate) &&
        !relation.confidence
      ) {
        fail(label, "Tier 3 predicate needs confidence");
      }
      if (relation.predicate === "MEASURES" && entity["@type"] !== "Metric") {
        fail(label, "MEASURES needs a Metric source");
      }
      if (relation.predicate === "AFFILIATED_WITH" && entity["@type"] !== "Person") {
        fail(label, "AFFILIATED_WITH needs a Person source");
      }
      if (relation.predicate === "COVERS" && !HUB_TYPES.includes(entity["@type"])) {
        fail(label, "COVERS needs a Concept, ProprietaryTerm or Taxonomy source");
      }
      pairs[`${relation.predicate}|${where}|${relation.targetId}`] = true;
      used[relation.predicate] = true;
      targeted[relation.targetId] = true;
    }

    // entitymap.org/validate is stricter than the spec text: one entity may not
    // carry both PART_OF and INCLUDES at all, whatever their targets.
    if (used.PART_OF && used.INCLUDES) {
      fail(where, "PART_OF and INCLUDES on the same entity");
    }
  }

  for (const pair of Object.keys(pairs)) {
    const [predicate, from, to] = pair.split("|");
    for (const [a, b] of OPPOSITES) {
      if (predicate !== a) continue;
      // PART_OF/INCLUDES are inverses, so the clash is the reverse direction.
      const clash = a === "PART_OF" ? `${b}|${to}|${from}` : `${b}|${from}|${to}`;
      if (pairs[clash]) fail(`${from} → ${to}`, `${a} and ${b} both declared`);
    }
  }

  for (const entity of map.entities) {
    if (!targeted[entity.entityId]) {
      fail(entity.entityId, `no relation points to "${entity.name}"`);
    }
  }

  return errors;
}
