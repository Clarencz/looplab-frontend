import type { AnswerSpec } from "@shared/dojo/types";
import type { ColorKey } from "./palette";

/**
 * A lesson is a sequence of blocks. Text blocks use a small markup:
 *   **bold**   `maths`   {{key|text}} colour-linked to the picture
 *   {{=name}}  a live value published by the picture
 *   [[concept-id]] or [[concept-id|label]]  a link to another concept
 */
export type Block =
  | { t: "wonder"; text: string }
  /** `obj` ties a heading to one of a book section's learning objectives (1-based). */
  | { t: "h"; text: string; obj?: number }
  | { t: "p"; text: string }
  | { t: "visual"; v: string; caption?: string }
  | { t: "notice"; items: string[] }
  | { t: "predict"; id: string; q: string; options: string[]; answer: number; explain: string }
  | { t: "define"; term: string; text: string }
  | { t: "formula"; parts: (string | [string, string])[]; caption?: string }
  | { t: "example"; title: string; steps: string[] }
  | { t: "life"; items: { title: string; text: string }[] }
  | Exercise;

/**
 * A problem answered in place and checked exactly (the Dojo's checker).
 * `form` stops the trivial answer (typing the question back), see AnswerForm.
 */
export interface Exercise {
  t: "exercise";
  id: string;
  /** Which learning objective this exercise evidences (1-based). */
  obj: number;
  q: string;
  answer: BookAnswer;
  /** Placeholder for the answer box, e.g. "e.g. 3/4". */
  format?: string;
  form?: AnswerForm;
  /** Extra "not in this form" checks: a regex on the typed answer and why it's refused. */
  reject?: { pattern: string; why: string }[];
  hint?: string;
  /** Shown after a correct answer, or when the learner gives up. */
  solution: string;
  /** A correct answer as a learner would type it (tests check it passes). Defaults from `answer`. */
  canonical?: string;
}

/** One piece of an interval-notation answer; ±Infinity for unbounded ends. */
export interface Interval {
  lo: number;
  hi: number;
  loClosed: boolean;
  hiClosed: boolean;
}

/**
 * What a book exercise can ask for: anything the Dojo checks, plus a complex number
 * in a + bi form and a solution set in interval notation.
 */
export type BookAnswer =
  | AnswerSpec
  | { kind: "complex"; re: number; im: number }
  | { kind: "interval"; parts: Interval[] };

export interface StudyLink {
  title: string;
  source: string;
  url: string;
}

export interface Concept {
  id: string;
  trail: string;
  title: string;
  /** One sentence: what you'll be able to see or do afterwards. */
  short: string;
  minutes: number;
  /** Concepts this one leans on (any trail). */
  buildsOn: string[];
  /** Meaning → colour, shared by text, formula and picture. */
  palette?: Record<string, ColorKey>;
  /** No blocks yet = on the map, written later. Study links fill the gap. */
  blocks?: Block[];
  /** Where to practise: dojo module(s). */
  practice?: { dojo: string; module: string }[];
  study?: StudyLink[];
}

export interface Trail {
  id: string;
  name: string;
  /** Short phrase for the map. */
  theme: string;
  color: ColorKey;
  /** Concept ids in learning order. */
  concepts: string[];
}

/**
 * expanded: no brackets · factored: a product with a bracketed factor ·
 * radical: every √n is fully simplified · positive-exponents: no negative powers ·
 * single-fraction: at most one fraction bar outside brackets.
 */
export type AnswerForm = "expanded" | "factored" | "radical" | "positive-exponents" | "single-fraction";
