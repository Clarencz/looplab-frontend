/**
 * Dojo content model — the math analogue of pwn.college's dojo → module → challenge tree.
 *
 * Everything here is plain data + pure functions so the same definitions can run in the
 * browser today and on a server later (where generation and checking should move, so
 * answers never ship to the client).
 */
import type { Rng } from "./rng";

/** How a learner's answer is checked. Every kind accepts typed maths (fractions, sqrt, pi, 2x…). */
export type AnswerSpec =
  /** A single number; `tol` is absolute tolerance (default ≈ exact). */
  | { kind: "number"; value: number; tol?: number }
  /** Several numbers in a fixed order, e.g. a vector or matrix entries row by row. */
  | { kind: "vector"; values: number[]; tol?: number }
  /** Several numbers in any order, e.g. the roots of a polynomial. */
  | { kind: "set"; values: number[]; tol?: number }
  /**
   * A formula in the given variables, checked by evaluating at random points.
   * `upToConstant` accepts any antiderivative (+C).
   */
  | {
      kind: "expression";
      expr: string;
      variables: string[];
      domain?: [number, number];
      upToConstant?: boolean;
    }
  /** Multiple choice; options are shown in the given order. */
  | { kind: "choice"; options: string[]; correct: number }
  /** Parsons problem: put the given lines (already shuffled for display) into the right order. */
  | { kind: "order"; lines: string[]; correctOrder: number[] }
  /** Any integer that satisfies a property, e.g. "find a counterexample". */
  | { kind: "witness"; test: (n: number) => boolean; describe: string };

export interface CheckResult {
  correct: boolean;
  /** Formative feedback shown on a wrong answer: never reveals the answer. */
  feedback?: string;
}

/** One concrete, per-learner instance of a challenge. */
export interface ChallengeInstance {
  /** Problem statement with this learner's numbers. Backticks mark inline maths/code. */
  statement: string;
  /** Short list of the given values, shown as a parameter sheet. */
  givens?: string[];
  answer: AnswerSpec;
  /** Placeholder / format hint for the answer box, e.g. "e.g. 3/4 or 0.75". */
  answerFormat?: string;
  /** Scaffolded steps shown in the guided (X.0) level only. */
  steps: string[];
  /** Full worked solution, revealed only after a correct submission. */
  solution: string;
  /** A canonical correct answer string (used for tests and the post-solve review). */
  canonical: string;
  /** A suggested first command for the Math Workspace terminal. */
  starter?: string;
}

export interface ChallengeDef {
  /** Stable id, unique within its module. Progress is keyed on dojo/module/challenge. */
  id: string;
  name: string;
  /** Guided levels (X.0) show the step scaffold; solo levels (X.1) don't. */
  guided: boolean;
  /** Tiered hints, from a nudge to nearly-there. Never the answer itself. */
  hints: string[];
  generate: (rng: Rng) => ChallengeInstance;
}

export type ResourceKind = "lecture" | "reading" | "visual" | "practice";

export interface Resource {
  kind: ResourceKind;
  title: string;
  source: string;
  url: string;
  note?: string;
}

export interface ModuleDef {
  id: string;
  name: string;
  description: string;
  /** Lectures, readings and visual explainers studied alongside the challenges. */
  resources: Resource[];
  /** Optional link into one of the interactive labs. */
  lab?: { id: "calculus" | "trigonometry" | "linear-algebra" | "probability"; label: string };
  challenges: ChallengeDef[];
}

export interface DojoDef {
  id: string;
  /** Position in the recommended roadmap order. */
  step: number;
  name: string;
  tagline: string;
  description: string;
  /** "core" dojos form the roadmap; "elective" ones are side quests. */
  track: "core" | "elective";
  /** Dojos the roadmap recommends finishing first. Advisory, never a hard lock. */
  recommendedAfter: string[];
  modules: ModuleDef[];
}

export interface Belt {
  id: string;
  name: string;
  color: string;
  /** Earned when every challenge in all of these dojos is solved. */
  requires: string[];
}
