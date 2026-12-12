import { describe, expect, it } from "vitest";
import { evaluateExpression } from "../math/engine";
import { BELTS, DOJOS, TOTAL_CHALLENGES, earnedBelts, generateInstance, allChallengeKeys } from "./catalog";
import { checkAnswer } from "./check";

const SEEDS = 250;

describe("catalog structure", () => {
  it("has unique dojo, module and challenge ids", () => {
    const dojoIds = DOJOS.map((d) => d.id);
    expect(new Set(dojoIds).size).toBe(dojoIds.length);
    for (const d of DOJOS) {
      const modIds = d.modules.map((m) => m.id);
      expect(new Set(modIds).size, d.id).toBe(modIds.length);
      for (const m of d.modules) {
        const ids = m.challenges.map((c) => c.id);
        expect(new Set(ids).size, `${d.id}/${m.id}`).toBe(ids.length);
        expect(m.resources.length, `${d.id}/${m.id} needs study resources`).toBeGreaterThan(0);
        for (const c of m.challenges) expect(c.hints.length, c.id).toBeGreaterThan(0);
      }
    }
    expect(TOTAL_CHALLENGES).toBeGreaterThan(60);
  });

  it("belt requirements refer to real dojos", () => {
    for (const b of BELTS) for (const id of b.requires) expect(DOJOS.some((d) => d.id === id), id).toBe(true);
    for (const d of DOJOS) for (const id of d.recommendedAfter) expect(DOJOS.some((x) => x.id === id), id).toBe(true);
  });

  it("awards belts only for completed dojos", () => {
    expect(earnedBelts({})).toEqual([]);
    const solved = Object.fromEntries(allChallengeKeys(DOJOS[0]).map((k) => [k, true]));
    expect(earnedBelts(solved).map((b) => b.id)).toEqual(["white"]);
  });
});

for (const dojo of DOJOS) {
  describe(`dojo ${dojo.id}`, () => {
    for (const mod of dojo.modules) {
      for (const ch of mod.challenges) {
        it(`${mod.id}/${ch.id}: every instance is well-formed and self-consistent`, () => {
          const statements = new Set<string>();
          for (let s = 0; s < SEEDS; s++) {
            const inst = generateInstance(`learner-${s}`, dojo.id, mod.id, ch);
            const text = [inst.statement, inst.solution, ...inst.steps, ...(inst.givens ?? [])].join("\n");
            expect(text, `seed ${s}`).not.toMatch(/NaN|undefined|Infinity|\[object/);
            statements.add(inst.statement);

            const res = checkAnswer(inst.answer, inst.canonical);
            expect(res, `seed ${s}: canonical "${inst.canonical}" for "${inst.statement}"`).toEqual({ correct: true });

            if (inst.answer.kind === "number") {
              const wrong = checkAnswer(inst.answer, String(inst.answer.value + 1));
              expect(wrong.correct, `seed ${s}: off-by-one accepted`).toBe(false);
              expect(wrong.feedback).toBeTruthy();
            }
            if (inst.answer.kind === "expression") {
              const wrong = checkAnswer(inst.answer, `${inst.canonical} + x^2 + 1`.replace(/x/g, inst.answer.variables[0]));
              expect(wrong.correct, `seed ${s}: wrong formula accepted`).toBe(false);
            }
            if (inst.answer.kind === "order") {
              expect(inst.answer.correctOrder.every((v, i) => v === i), `seed ${s}: unshuffled`).toBe(false);
            }
            if (inst.starter) expect(() => evaluateStarter(inst.starter!), `starter ${inst.starter}`).not.toThrow();
          }
          // Per-learner variety: most learners must get different numbers (pwn.college's per-user flag).
          // Concept challenges (proof ordering, negation, counterexamples) draw from a small curated pool.
          const conceptual = /^(parsons|negation|counterexample)/.test(ch.id);
          const minVariety = conceptual ? 2 : 8;
          expect(statements.size, "too little variety between learners").toBeGreaterThanOrEqual(minVariety);
        });
      }
    }
  });
}

function evaluateStarter(cmd: string) {
  // Starters that call string commands (deriv/integrate/factor) are handled by the terminal.
  if (/^(deriv|integrate|factor)\(/.test(cmd)) return;
  const v = evaluateExpression(cmd);
  if (!Number.isFinite(v)) throw new Error(`non-finite ${v}`);
}

describe("determinism", () => {
  it("same learner + roll gives the same instance; a new roll changes it", () => {
    const d = DOJOS[0];
    const m = d.modules[0];
    const c = m.challenges[0];
    const a = generateInstance("alice", d.id, m.id, c, 0).statement;
    expect(generateInstance("alice", d.id, m.id, c, 0).statement).toBe(a);
    const rolls = new Set([0, 1, 2, 3, 4, 5].map((r) => generateInstance("alice", d.id, m.id, c, r).statement));
    expect(rolls.size).toBeGreaterThan(3);
  });
});
