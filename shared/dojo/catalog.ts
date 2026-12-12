/**
 * The dojo catalog: every dojo in roadmap order, belts, and lookup helpers.
 * Server and client share this file; only the server should ever need `generate`
 * once answers move behind an API.
 */
import { calculus } from "./content/calculus";
import { mathForMl, numberTheory } from "./content/electives";
import { foundations } from "./content/foundations";
import { linearAlgebra } from "./content/linearAlgebra";
import { probability } from "./content/probability";
import { proofs } from "./content/proofs";
import { statistics } from "./content/statistics";
import { Rng, instanceKey } from "./rng";
import type { Belt, ChallengeDef, ChallengeInstance, DojoDef, ModuleDef } from "./types";

export const DOJOS: DojoDef[] = [
  foundations,
  proofs,
  linearAlgebra,
  calculus,
  probability,
  statistics,
  mathForMl,
  numberTheory,
];

/** Belts mark finished stages of the roadmap, like pwn.college's dojo belts. */
export const BELTS: Belt[] = [
  { id: "white", name: "White Belt", color: "#f4f1e8", requires: ["foundations"] },
  { id: "yellow", name: "Yellow Belt", color: "#facc15", requires: ["foundations", "proofs"] },
  { id: "orange", name: "Orange Belt", color: "#fb923c", requires: ["foundations", "proofs", "linear-algebra"] },
  { id: "green", name: "Green Belt", color: "#b7eb2d", requires: ["foundations", "proofs", "linear-algebra", "calculus"] },
  {
    id: "blue",
    name: "Blue Belt",
    color: "#38bdf8",
    requires: ["foundations", "proofs", "linear-algebra", "calculus", "probability", "statistics"],
  },
  { id: "black", name: "Black Belt", color: "#121510", requires: DOJOS.map((d) => d.id) },
];

/** Stable progress key for one challenge. */
export function challengeKey(dojoId: string, moduleId: string, challengeId: string): string {
  return `${dojoId}/${moduleId}/${challengeId}`;
}

export function findDojo(dojoId: string): DojoDef | undefined {
  return DOJOS.find((d) => d.id === dojoId);
}

export function findModule(dojoId: string, moduleId: string): ModuleDef | undefined {
  return findDojo(dojoId)?.modules.find((m) => m.id === moduleId);
}

export function allChallengeKeys(dojo: DojoDef): string[] {
  return dojo.modules.flatMap((m) => m.challenges.map((c) => challengeKey(dojo.id, m.id, c.id)));
}

export function moduleChallengeKeys(dojoId: string, mod: ModuleDef): string[] {
  return mod.challenges.map((c) => challengeKey(dojoId, mod.id, c.id));
}

export const TOTAL_CHALLENGES = DOJOS.reduce((n, d) => n + allChallengeKeys(d).length, 0);

/** The learner's personal instance of a challenge: same learner + roll => same numbers. */
export function generateInstance(
  learnerId: string,
  dojoId: string,
  moduleId: string,
  challenge: ChallengeDef,
  roll = 0
): ChallengeInstance {
  return challenge.generate(Rng.fromKey(instanceKey(learnerId, dojoId, moduleId, challenge.id, roll)));
}

export function isDojoComplete(dojo: DojoDef, solved: Record<string, unknown>): boolean {
  return allChallengeKeys(dojo).every((k) => Boolean(solved[k]));
}

export function earnedBelts(solved: Record<string, unknown>): Belt[] {
  const complete = new Set(DOJOS.filter((d) => isDojoComplete(d, solved)).map((d) => d.id));
  return BELTS.filter((b) => b.requires.every((id) => complete.has(id)));
}

export function currentBelt(solved: Record<string, unknown>): Belt | null {
  const earned = earnedBelts(solved);
  return earned.length ? earned[earned.length - 1] : null;
}

export function nextBelt(solved: Record<string, unknown>): Belt | null {
  const earned = new Set(earnedBelts(solved).map((b) => b.id));
  return BELTS.find((b) => !earned.has(b.id)) ?? null;
}
