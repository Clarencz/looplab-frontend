/**
 * Answer checking. Wrong answers get formative feedback (what kind of mistake it looks
 * like) but never the answer, the way pwn.college says "incorrect" without leaking the flag.
 */
import { evaluateExpression } from "../math/engine";
import type { AnswerSpec, CheckResult } from "./types";

const DEFAULT_TOL = 1e-6;

function stripAssignment(raw: string): string {
  // "x = 5" or "d = 2753" -> "5"
  const m = raw.match(/^\s*[a-zA-Z_][\w']*\s*=\s*([^=].*)$/);
  return (m ? m[1] : raw).trim();
}

export function parseNumber(raw: string): number {
  const cleaned = stripAssignment(raw);
  if (!cleaned) throw new Error("Enter a value first.");
  const v = evaluateExpression(cleaned);
  if (!Number.isFinite(v)) throw new Error("That evaluates to something that isn't a finite number.");
  return v;
}

/** True if the bracket opening at s[0] closes at the very last character. */
function wrapsWhole(s: string): boolean {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(" || s[i] === "[") depth++;
    if (s[i] === ")" || s[i] === "]") depth--;
    if (depth === 0 && i < s.length - 1) return false;
  }
  return depth === 0;
}

/** Split "1, 2", "[1, 2]", "(1; 2)" or "1 2" into parts, respecting nested parentheses. */
export function splitList(raw: string): string[] {
  let s = raw.trim();
  if (/^[[(]/.test(s) && /[\])]$/.test(s) && wrapsWhole(s) && /[,;]/.test(s)) s = s.slice(1, -1);
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if ((ch === "," || ch === ";") && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  parts.push(cur);
  const trimmed = parts.map((p) => p.trim()).filter(Boolean);
  if (trimmed.length === 1 && /^[-\d.\s]+$/.test(trimmed[0]) && /\s/.test(trimmed[0])) {
    return trimmed[0].split(/\s+/);
  }
  return trimmed;
}

function close(a: number, b: number, tol: number): boolean {
  return Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(b));
}

function numberFeedback(got: number, want: number): string {
  if (close(-got, want, 1e-6) && want !== 0) return "Right size, wrong sign. Recheck a subtraction or a direction.";
  if (want !== 0 && Math.abs(got - want) / Math.abs(want) < 0.02)
    return "Very close. Check your rounding, or give the exact value (fractions and sqrt() are fine).";
  return "Not quite. Rework it in the workspace and try again.";
}

/** Points where both formulas are defined, spread over the domain. */
function samplePoints(variables: string[], domain: [number, number], count: number): Record<string, number>[] {
  const pts: Record<string, number>[] = [];
  const [lo, hi] = domain;
  // Fixed, irregular offsets: deterministic, and unlikely to hit special points.
  const offsets = [0.137, 0.291, 0.443, 0.587, 0.719, 0.853, 0.071, 0.977, 0.366, 0.634];
  for (let i = 0; i < count; i++) {
    const p: Record<string, number> = {};
    variables.forEach((v, j) => {
      const t = offsets[(i + 3 * j) % offsets.length];
      p[v] = lo + t * (hi - lo);
    });
    pts.push(p);
  }
  return pts;
}

export function checkAnswer(spec: AnswerSpec, raw: string): CheckResult {
  try {
    switch (spec.kind) {
      case "number": {
        const got = parseNumber(raw);
        const tol = spec.tol ?? DEFAULT_TOL;
        if (close(got, spec.value, tol)) return { correct: true };
        return { correct: false, feedback: numberFeedback(got, spec.value) };
      }

      case "vector": {
        const parts = splitList(stripAssignment(raw));
        if (parts.length !== spec.values.length)
          return {
            correct: false,
            feedback: `Expected ${spec.values.length} numbers separated by commas; got ${parts.length}.`,
          };
        const got = parts.map(parseNumber);
        const tol = spec.tol ?? DEFAULT_TOL;
        const right = got.filter((g, i) => close(g, spec.values[i], tol)).length;
        if (right === spec.values.length) return { correct: true };
        return {
          correct: false,
          feedback: `${right} of ${spec.values.length} entries are right. Order matters here.`,
        };
      }

      case "set": {
        const parts = splitList(stripAssignment(raw));
        const got = parts.map(parseNumber);
        const tol = spec.tol ?? DEFAULT_TOL;
        const remaining = [...spec.values];
        let matched = 0;
        for (const g of got) {
          const idx = remaining.findIndex((w) => close(g, w, tol));
          if (idx >= 0) {
            remaining.splice(idx, 1);
            matched++;
          }
        }
        if (matched === spec.values.length && got.length === spec.values.length) return { correct: true };
        return {
          correct: false,
          feedback: `${matched} of ${spec.values.length} values found${
            got.length > spec.values.length ? ", plus some that don't belong" : ""
          }. Separate values with commas, in any order.`,
        };
      }

      case "expression": {
        const userExpr = stripAssignment(raw.replace(/^\s*(?:y|f\s*\(\s*\w+\s*\)|[a-zA-Z]\s*\(\s*\w+\s*\))\s*=/, ""));
        if (!userExpr) throw new Error("Enter a formula first.");
        const domain = spec.domain ?? [-3, 3];
        const pts = samplePoints(spec.variables, domain, 10);
        let offset: number | null = null;
        let compared = 0;
        for (const p of pts) {
          let want: number;
          try {
            want = evaluateExpression(spec.expr, p);
          } catch {
            continue;
          }
          if (!Number.isFinite(want)) continue;
          const got = evaluateExpression(userExpr, p);
          if (!Number.isFinite(got)) continue;
          compared++;
          const diff = got - want;
          if (spec.upToConstant) {
            if (offset === null) offset = diff;
            if (!close(diff, offset, 1e-6 * Math.max(1, Math.abs(want)))) {
              return { correct: false, feedback: "That formula behaves differently. Differentiate it to check yourself." };
            }
          } else if (!close(got, want, 1e-6 * Math.max(1, Math.abs(want)))) {
            return {
              correct: false,
              feedback: `Your formula gives ${+got.toFixed(4)} where it should give ${+want.toFixed(4)} at ${spec.variables
                .map((v) => `${v} = ${+p[v].toFixed(3)}`)
                .join(", ")}.`,
            };
          }
        }
        if (compared < 3) throw new Error(`Use the variable${spec.variables.length > 1 ? "s" : ""} ${spec.variables.join(", ")}.`);
        return { correct: true };
      }

      case "choice": {
        const idx = Number(raw);
        if (!Number.isInteger(idx)) throw new Error("Pick one option.");
        return idx === spec.correct
          ? { correct: true }
          : { correct: false, feedback: "Not that one. Reason about each option before guessing again." };
      }

      case "order": {
        const got = raw.split(",").map((x) => Number(x.trim()));
        const firstWrong = spec.correctOrder.findIndex((v, i) => got[i] !== v);
        if (firstWrong === -1 && got.length === spec.correctOrder.length) return { correct: true };
        return {
          correct: false,
          feedback:
            firstWrong === 0
              ? "The very first step isn't right yet. What must a proof like this start from?"
              : `The first ${firstWrong} step${firstWrong === 1 ? " is" : "s are"} in place. Step ${firstWrong + 1} doesn't follow yet.`,
        };
      }

      case "witness": {
        const n = parseNumber(raw);
        if (!Number.isInteger(n)) throw new Error("Enter a whole number.");
        return spec.test(n)
          ? { correct: true }
          : { correct: false, feedback: `n = ${n} doesn't work: ${spec.describe}` };
      }
    }
  } catch (err) {
    return {
      correct: false,
      feedback: `Couldn't read that answer: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
