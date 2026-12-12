import type { Concept, Trail } from "../types";
import { changeConcepts, proofConcepts } from "./proofChange";
import { numbersConcepts, wavesConcepts } from "./numbersWaves";
import { chanceConcepts, dataConcepts, spaceConcepts } from "./spaceChanceData";

/**
 * The trails are the roadmap's subjects. They're drawn as lines on the map;
 * `buildsOn` links between trails are the places where the lines meet.
 */
export const TRAILS: Trail[] = [
  { id: "numbers", name: "Numbers & Functions", theme: "school maths, repaired", color: "amber", concepts: numbersConcepts.map((c) => c.id) },
  { id: "proof", name: "Reasoning & Proof", theme: "why things are true", color: "violet", concepts: proofConcepts.map((c) => c.id) },
  { id: "waves", name: "Angles & Waves", theme: "trigonometry", color: "sky", concepts: wavesConcepts.map((c) => c.id) },
  { id: "space", name: "Space", theme: "linear algebra", color: "rose", concepts: spaceConcepts.map((c) => c.id) },
  { id: "change", name: "Change", theme: "calculus", color: "lime", concepts: changeConcepts.map((c) => c.id) },
  { id: "chance", name: "Chance", theme: "probability", color: "teal", concepts: chanceConcepts.map((c) => c.id) },
  { id: "data", name: "Data", theme: "statistics", color: "ink", concepts: dataConcepts.map((c) => c.id) },
];

export const CONCEPTS: Concept[] = [
  ...numbersConcepts,
  ...proofConcepts,
  ...wavesConcepts,
  ...spaceConcepts,
  ...changeConcepts,
  ...chanceConcepts,
  ...dataConcepts,
];

const byId = new Map(CONCEPTS.map((c) => [c.id, c]));

export function conceptById(id: string): Concept | undefined {
  return byId.get(id);
}

export function trailById(id: string): Trail | undefined {
  return TRAILS.find((t) => t.id === id);
}

export const isWritten = (c: Concept) => Boolean(c.blocks?.length);

/** Concepts that list `id` in their buildsOn: where this one leads. */
export function leadsTo(id: string): Concept[] {
  return CONCEPTS.filter((c) => c.buildsOn.includes(id));
}

/**
 * Recommended order: walk the trails in roadmap order, but never place a concept
 * before the concepts it builds on (a topological sort that prefers trail order).
 */
export const PATH: Concept[] = (() => {
  const placed = new Set<string>();
  const out: Concept[] = [];
  const queue = TRAILS.flatMap((t) => t.concepts.map((id) => byId.get(id)!));
  while (out.length < queue.length) {
    const next = queue.find((c) => !placed.has(c.id) && c.buildsOn.every((b) => placed.has(b)));
    if (!next) throw new Error("Cycle in concept prerequisites");
    placed.add(next.id);
    out.push(next);
  }
  return out;
})();

/** Lessons that teach the skills a dojo module practises. */
export function conceptsForModule(dojoId: string, moduleId: string): Concept[] {
  return CONCEPTS.filter((c) => c.practice?.some((p) => p.dojo === dojoId && p.module === moduleId));
}
