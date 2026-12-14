/**
 * Checking a book exercise: the Dojo's exact checker decides "is it equal?",
 * and the form rules decide "is it in the form the question asked for?".
 */
import { checkAnswer, parseNumber } from "@shared/dojo/check";
import { evaluateExpression, normalizeMathInput } from "@shared/math/engine";
import type { AnswerForm, BookAnswer, Exercise, Interval } from "@/learn/types";

export interface Verdict {
  correct: boolean;
  /** Formative feedback when wrong (never the answer). */
  feedback?: string;
}

const compact = (raw: string) => normalizeMathInput(raw).replace(/\s+/g, "").toLowerCase();

/** Characters outside any brackets. */
function topLevel(s: string): string {
  let depth = 0;
  let out = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (depth === 0) out += ch;
  }
  return out;
}

/** True if the bracket opening at s[0] closes at the very last character. */
function wrapsWhole(s: string): boolean {
  if (!s.startsWith("(")) return false;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") depth++;
    if (s[i] === ")") depth--;
    if (depth === 0) return i === s.length - 1;
  }
  return false;
}

function hasSquareFactor(n: number): boolean {
  for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return true;
  return false;
}

export function formProblem(form: AnswerForm, raw: string): string | null {
  const s = compact(raw);
  switch (form) {
    case "expanded":
      return /[()]/.test(s) ? "Multiply everything out: the answer should have no brackets." : null;
    case "factored": {
      // A product where at least one factor is bracketed: "(x+1)(x-2)", "3x(x+2)", "(x+5)^2".
      const product = /\)\*?\(|\)\^|[\da-z.]\*?\(|\)\*?[\da-z]/.test(s);
      const singleGroup = wrapsWhole(s);
      return product && !singleGroup ? null : "Write it as a product of factors, with brackets.";
    }
    case "radical": {
      for (const m of Array.from(s.matchAll(/sqrt\((\d+)\)/g))) {
        const n = Number(m[1]);
        if (Number.isInteger(Math.sqrt(n))) return `√${n} is a whole number: write it as ${Math.sqrt(n)}.`;
        if (hasSquareFactor(n)) return `√${n} can still be simplified: look for a square factor of ${n}.`;
      }
      if (/\d\.\d/.test(s)) return "Give the exact value with a root sign, not a decimal.";
      return null;
    }
    case "positive-exponents":
      return /\^-|\^\(-/.test(s) ? "Rewrite it with only positive exponents." : null;
    case "single-fraction":
      return (topLevel(s).match(/\//g) ?? []).length > 1 ? "Combine it into a single fraction: one numerator over one denominator." : null;
  }
}

const near = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

/**
 * Read "3 − 2i", "-i", "(4+i)" as a + bi. The input is evaluated with i as a variable at
 * several points: a + bi is linear in i, so anything that isn't (like i²) is refused.
 */
export function parseComplex(raw: string): { re: number; im: number } {
  const s = normalizeMathInput(raw.replace(/^\s*[a-z]\s*=\s*/i, "")).trim();
  if (!s) throw new Error("Type an answer first.");
  if (/sqrt\(\s*-/.test(s)) throw new Error("Write √(−n) using i: √(−n) = i√n.");
  const at = (t: number) => evaluateExpression(s, { i: t });
  const [f0, f1, f2, fm] = [at(0), at(1), at(2), at(-1)];
  if (![f0, f1, f2, fm].every(Number.isFinite)) throw new Error("That doesn't evaluate to a number.");
  const re = f0;
  const im = f1 - f0;
  if (!near(f2, re + 2 * im) || !near(fm, re - im)) throw new Error("Write it in the form a + bi: replace every i² with −1 first.");
  return { re: re + 0, im: im + 0 }; // no −0
}

const INF = /^\+?(inf|infinity|∞|oo)$/i;
const NEG_INF = /^-(inf|infinity|∞|oo)$/i;

/** Read "(-∞, 3] ∪ [5, ∞)" into intervals. */
export function parseIntervals(raw: string): Interval[] {
  const s = raw.replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!s) throw new Error("Type an answer first.");
  return s.split(/∪|U|u|or/).map((piece) => {
    const m = piece.match(/^([[(])([^,]+),([^,]+)([\])])$/);
    if (!m) throw new Error("Use interval notation, like [2, 5) or (−∞, 3]. Join pieces with U.");
    const end = (t: string) => (INF.test(t) ? Infinity : NEG_INF.test(t) ? -Infinity : parseNumber(t));
    const lo = end(m[2]);
    const hi = end(m[3]);
    const iv = { lo, hi, loClosed: m[1] === "[", hiClosed: m[4] === "]" };
    if ((!Number.isFinite(lo) && iv.loClosed) || (!Number.isFinite(hi) && iv.hiClosed))
      throw new Error("∞ is not a number you can reach: it always gets a round bracket.");
    if (lo > hi) throw new Error("Write the smaller endpoint first.");
    return iv;
  });
}

const sameEnd = (a: number, b: number) => (Number.isFinite(b) ? Number.isFinite(a) && near(a, b) : a === b);

function checkBookOnly(answer: BookAnswer, raw: string): Verdict | null {
  try {
    if (answer.kind === "complex") {
      const z = parseComplex(raw);
      const okRe = near(z.re, answer.re);
      const okIm = near(z.im, answer.im);
      if (okRe && okIm) return { correct: true };
      return {
        correct: false,
        feedback: okRe ? "The real part is right; recheck the imaginary part." : okIm ? "The imaginary part is right; recheck the real part." : "Not quite. Work the real and imaginary parts separately.",
      };
    }
    if (answer.kind === "interval") {
      const got = parseIntervals(raw).sort((a, b) => a.lo - b.lo);
      const want = [...answer.parts].sort((a, b) => a.lo - b.lo);
      if (got.length !== want.length) return { correct: false, feedback: `The solution set has ${want.length === 1 ? "one piece" : `${want.length} pieces`}; yours has ${got.length}.` };
      const ends = got.every((g, k) => sameEnd(g.lo, want[k].lo) && sameEnd(g.hi, want[k].hi));
      if (!ends) return { correct: false, feedback: "The endpoints aren't right yet. Solve for the boundary first, then test a point on each side." };
      const brackets = got.every((g, k) => g.loClosed === want[k].loClosed && g.hiClosed === want[k].hiClosed);
      return brackets ? { correct: true } : { correct: false, feedback: "Right endpoints; now check which of them are included: [ ] for ≤ and ≥, ( ) for < and >." };
    }
  } catch (e) {
    return { correct: false, feedback: (e as Error).message };
  }
  return null;
}

export function checkExercise(ex: Exercise, raw: string): Verdict {
  if (!raw.trim()) return { correct: false, feedback: "Type an answer first." };
  for (const r of ex.reject ?? []) if (new RegExp(r.pattern, "i").test(compact(raw))) return { correct: false, feedback: r.why };
  const own = checkBookOnly(ex.answer, raw);
  if (own) return own;
  const result = checkAnswer(ex.answer as Exclude<BookAnswer, { kind: "complex" } | { kind: "interval" }>, raw);
  if (!result.correct) return result;
  const problem = ex.form ? formProblem(ex.form, raw) : null;
  return problem ? { correct: false, feedback: `Equal, but not in the asked-for form. ${problem}` } : { correct: true };
}
