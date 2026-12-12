import type { ChallengeDef, ChallengeInstance, Resource } from "../types";
import type { Rng } from "../rng";

/**
 * pwn.college ships most levels twice: X.0 explains what's happening as you go,
 * X.1 is the same task with the training wheels off. `level` does the same:
 * one generator, a guided "X.0" and a solo "X.1".
 */
export function level(
  number: number,
  id: string,
  name: string,
  hints: string[],
  generate: (rng: Rng) => ChallengeInstance
): ChallengeDef[] {
  return [
    { id: `${id}-0`, name: `${number}.0 ${name}`, guided: true, hints, generate },
    { id: `${id}-1`, name: `${number}.1 ${name}`, guided: false, hints, generate },
  ];
}

/** A single-level challenge (no guided twin), for capstones and proofs. */
export function single(
  number: number,
  id: string,
  name: string,
  hints: string[],
  generate: (rng: Rng) => ChallengeInstance,
  guided = false
): ChallengeDef[] {
  return [{ id, name: `${number}.0 ${name}`, guided, hints, generate }];
}

/** Coefficient-aware polynomial: poly([3, 0, -2, 5]) -> "3x^3 - 2x + 5". */
export function poly(coeffs: number[], v = "x"): string {
  const deg = coeffs.length - 1;
  const terms: string[] = [];
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const abs = Math.abs(c);
    const coef = abs === 1 && p !== 0 ? "" : String(abs);
    const body = p === 0 ? coef : p === 1 ? `${coef}${v}` : `${coef}${v}^${p}`;
    terms.push(terms.length === 0 ? (c < 0 ? `-${body}` : body) : `${c < 0 ? "-" : "+"} ${body}`);
  });
  return terms.length ? terms.join(" ") : "0";
}

/** Same polynomial in strict machine syntax: "3*x^3 - 2*x + 5". */
export function polyExpr(coeffs: number[], v = "x"): string {
  return poly(coeffs, v).replace(/(\d)([a-z])/g, "$1*$2");
}

/** "+ 3" / "- 3" for appending a signed constant. */
export function signed(n: number): string {
  return n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`;
}

/** Parenthesise negatives: (−3). */
export function p(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

export function gcdInt(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Reduced fraction string: frac(6, -4) -> "-3/2"; frac(4, 2) -> "2". */
export function frac(num: number, den: number): string {
  if (den === 0) throw new Error("zero denominator");
  const g = gcdInt(num, den) || 1;
  let n = num / g;
  let d = den / g;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  return d === 1 ? String(n) : `${n}/${d}`;
}

/** Round for display without trailing zeros. */
export function r(n: number, digits = 4): string {
  return String(+n.toFixed(digits));
}

export function matrixStr(m: number[][]): string {
  return `[${m.map((row) => `[${row.join(", ")}]`).join(", ")}]`;
}

// Shared external resources, cited from the two roadmaps.
export const R = {
  khan: (path: string, title: string): Resource => ({
    kind: "practice",
    title,
    source: "Khan Academy",
    url: `https://www.khanacademy.org/math/${path}`,
    note: "Take the course challenge first and skip what you already know.",
  }),
  mathIsFun: (path: string, title: string): Resource => ({
    kind: "reading",
    title,
    source: "Math Is Fun",
    url: `https://www.mathsisfun.com/${path}`,
    note: "Quick explanation for when a lesson doesn't click.",
  }),
  xaktly: (title: string): Resource => ({
    kind: "reading",
    title,
    source: "xaktly",
    url: "https://xaktly.com/XMathMain.html",
    note: "A second perspective on a single concept.",
  }),
  threeBlue: (title: string, url: string): Resource => ({
    kind: "visual",
    title,
    source: "3Blue1Brown",
    url,
    note: "Watch next to the lectures, not instead of them: you can't check your work against an animation.",
  }),
  seeingTheory: (chapter: string, title: string): Resource => ({
    kind: "visual",
    title,
    source: "Seeing Theory (Brown University)",
    url: `https://seeing-theory.brown.edu/${chapter}`,
  }),
  mmlBook: (chapter: string): Resource => ({
    kind: "reading",
    title: `Mathematics for Machine Learning: ${chapter}`,
    source: "Deisenroth, Faisal & Ong (free ebook)",
    url: "https://mml-book.github.io/book/mml-book.pdf",
  }),
  bookOfProof: (chapter: string): Resource => ({
    kind: "reading",
    title: `Book of Proof: ${chapter}`,
    source: "Richard Hammack (free PDF)",
    url: "https://www.people.vcu.edu/~rhammack/BookOfProof/",
  }),
  strang: (lectures: string): Resource => ({
    kind: "lecture",
    title: `MIT 18.06 Linear Algebra: ${lectures}`,
    source: "Gilbert Strang, MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/",
  }),
  strangSC: (): Resource => ({
    kind: "practice",
    title: "MIT 18.06SC: problem-solving videos and exams with solutions",
    source: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/",
  }),
  calc1: (unit: string): Resource => ({
    kind: "lecture",
    title: `MIT 18.01SC Single Variable Calculus: ${unit}`,
    source: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/",
  }),
  calc2: (unit: string): Resource => ({
    kind: "lecture",
    title: `MIT 18.02SC Multivariable Calculus: ${unit}`,
    source: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/",
  }),
  stat110: (topic: string): Resource => ({
    kind: "lecture",
    title: `Harvard Stat 110: ${topic}`,
    source: "Joe Blitzstein (lectures on YouTube, free textbook)",
    url: "https://projects.iq.harvard.edu/stat110/home",
  }),
  mitProb: (): Resource => ({
    kind: "lecture",
    title: "MIT RES.6-012 Introduction to Probability (video course)",
    source: "MIT OpenCourseWare on YouTube",
    url: "https://www.youtube.com/watch?v=j9WZyLZCBzs&list=PLUl4u3cNGP61MdtwGTqZA0MreSaDybji8",
  }),
  mit1805: (unit: string): Resource => ({
    kind: "lecture",
    title: `MIT 18.05 Introduction to Probability and Statistics: ${unit}`,
    source: "MIT OpenCourseWare (problem sets and exams with solutions)",
    url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
  }),
};
