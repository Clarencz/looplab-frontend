/**
 * Checking a book exercise: the Dojo's exact checker decides "is it equal?",
 * and the form rules decide "is it in the form the question asked for?".
 */
import { checkAnswer } from "@shared/dojo/check";
import { normalizeMathInput } from "@shared/math/engine";
import type { AnswerForm, Exercise } from "@/learn/types";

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

export function checkExercise(ex: Exercise, raw: string): Verdict {
  if (!raw.trim()) return { correct: false, feedback: "Type an answer first." };
  for (const r of ex.reject ?? []) if (new RegExp(r.pattern, "i").test(compact(raw))) return { correct: false, feedback: r.why };
  const result = checkAnswer(ex.answer, raw);
  if (!result.correct) return result;
  const problem = ex.form ? formProblem(ex.form, raw) : null;
  return problem ? { correct: false, feedback: `Equal, but not in the asked-for form. ${problem}` } : { correct: true };
}
