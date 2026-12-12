import type { ChallengeInstance, DojoDef } from "../types";
import type { Rng } from "../rng";
import { isPrime } from "../../math/engine";
import { R, level, single } from "./helpers";

// ---------- propositional logic ----------
type Formula =
  | { t: "var"; name: "P" | "Q" | "R" }
  | { t: "not"; a: Formula }
  | { t: "bin"; op: "∧" | "∨" | "→" | "↔"; a: Formula; b: Formula };

function evalF(f: Formula, env: Record<string, boolean>): boolean {
  switch (f.t) {
    case "var":
      return env[f.name];
    case "not":
      return !evalF(f.a, env);
    case "bin": {
      const a = evalF(f.a, env);
      const b = evalF(f.b, env);
      if (f.op === "∧") return a && b;
      if (f.op === "∨") return a || b;
      if (f.op === "→") return !a || b;
      return a === b;
    }
  }
}

function showF(f: Formula, top = true): string {
  if (f.t === "var") return f.name;
  if (f.t === "not") return `¬${showF(f.a, false)}`;
  const s = `${showF(f.a, false)} ${f.op} ${showF(f.b, false)}`;
  return top ? s : `(${s})`;
}

function randomFormula(rng: Rng): Formula {
  const ops = ["∧", "∨", "→", "↔"] as const;
  const lit = (name: "P" | "Q" | "R"): Formula =>
    rng.next() < 0.3 ? { t: "not", a: { t: "var", name } } : { t: "var", name };
  const [x, y, z] = rng.shuffle(["P", "Q", "R"] as const);
  const inner: Formula = { t: "bin", op: rng.pick(ops), a: lit(x), b: lit(y) };
  const left = rng.next() < 0.25 ? ({ t: "not", a: inner } as Formula) : inner;
  return { t: "bin", op: rng.pick(ops), a: left, b: lit(z) };
}

// ---------- negations ----------
const NEGATIONS: { claim: string; negation: string; distractors: string[] }[] = [
  {
    claim: "For every x, if P(x) then Q(x).",
    negation: "There is an x such that P(x) and not Q(x).",
    distractors: [
      "For every x, if P(x) then not Q(x).",
      "There is an x such that not P(x) and Q(x).",
      "For every x, if not P(x) then not Q(x).",
    ],
  },
  {
    claim: "There is an integer n such that n² = 2.",
    negation: "For every integer n, n² ≠ 2.",
    distractors: [
      "There is an integer n such that n² ≠ 2.",
      "For every integer n, n² = 2.",
      "There is no integer n such that n² ≠ 2.",
    ],
  },
  {
    claim: "For every ε > 0 there is a δ > 0 such that |x − a| < δ implies |f(x) − f(a)| < ε.",
    negation: "There is an ε > 0 such that for every δ > 0, some x has |x − a| < δ and |f(x) − f(a)| ≥ ε.",
    distractors: [
      "For every ε > 0 there is a δ > 0 such that |x − a| < δ implies |f(x) − f(a)| ≥ ε.",
      "There is an ε > 0 and a δ > 0 such that |x − a| ≥ δ and |f(x) − f(a)| < ε.",
      "For every ε > 0 and every δ > 0, |x − a| < δ implies |f(x) − f(a)| ≥ ε.",
    ],
  },
  {
    claim: "Every bounded sequence of real numbers has a convergent subsequence.",
    negation: "Some bounded sequence of real numbers has no convergent subsequence.",
    distractors: [
      "Every unbounded sequence has a convergent subsequence.",
      "Every bounded sequence has a divergent subsequence.",
      "Some unbounded sequence has no convergent subsequence.",
    ],
  },
];

// ---------- Parsons proofs ----------
const PROOFS: { title: string; lines: string[] }[] = [
  {
    title: "The sum of two even integers is even.",
    lines: [
      "Let a and b be even integers.",
      "By definition, a = 2m and b = 2n for some integers m and n.",
      "Then a + b = 2m + 2n = 2(m + n).",
      "Since m + n is an integer, a + b is even. ∎",
    ],
  },
  {
    title: "The product of two odd integers is odd.",
    lines: [
      "Let a and b be odd integers.",
      "By definition, a = 2m + 1 and b = 2n + 1 for some integers m and n.",
      "Then ab = 4mn + 2m + 2n + 1 = 2(2mn + m + n) + 1.",
      "Since 2mn + m + n is an integer, ab is odd. ∎",
    ],
  },
  {
    title: "There are infinitely many primes (Euclid).",
    lines: [
      "Suppose, for contradiction, that there are only finitely many primes p₁, p₂, …, pₖ.",
      "Let N = p₁p₂⋯pₖ + 1.",
      "Since N > 1, N has some prime factor q.",
      "q is one of p₁, …, pₖ, so q divides p₁p₂⋯pₖ.",
      "Then q divides N − p₁p₂⋯pₖ = 1, which is impossible.",
      "So there are infinitely many primes. ∎",
    ],
  },
  {
    title: "√2 is irrational.",
    lines: [
      "Suppose, for contradiction, that √2 = a/b with integers a, b in lowest terms.",
      "Squaring, 2b² = a², so a² is even.",
      "Hence a is even; write a = 2c.",
      "Then 2b² = 4c², so b² = 2c² and b is even.",
      "Both a and b are even, contradicting lowest terms.",
      "So √2 is irrational. ∎",
    ],
  },
  {
    title: "1 + 3 + 5 + ⋯ + (2n − 1) = n² for every n ≥ 1.",
    lines: [
      "Base case: for n = 1 the sum is 1 = 1².",
      "Inductive hypothesis: assume 1 + 3 + ⋯ + (2k − 1) = k² for some k ≥ 1.",
      "Add the next odd number, 2k + 1, to both sides.",
      "Then 1 + 3 + ⋯ + (2k − 1) + (2k + 1) = k² + 2k + 1 = (k + 1)².",
      "So the statement holds for k + 1, and by induction for every n ≥ 1. ∎",
    ],
  },
];

function parsons(rng: Rng, pool: typeof PROOFS, note = ""): ChallengeInstance {
  const proof = rng.pick(pool);
  let display = rng.shuffle(proof.lines.map((_, i) => i));
  while (display.every((v, i) => v === i)) display = rng.shuffle(display);
  const correctOrder = proof.lines.map((_, i) => display.indexOf(i));
  return {
    statement: `Put the lines of this proof in order.\n\nClaim: ${proof.title}${note}`,
    answer: { kind: "order", lines: display.map((i) => proof.lines[i]), correctOrder },
    steps: [
      "Find the line that only sets things up: an assumption or a base case.",
      "Every later line must follow from lines above it.",
      "The last line restates the claim.",
    ],
    solution: proof.lines.map((l, i) => `${i + 1}. ${l}`).join("\n"),
    canonical: correctOrder.join(","),
  };
}

export const proofs: DojoDef = {
  id: "proofs",
  step: 2,
  name: "What Is a Proof?",
  tagline: "Logic → techniques → writing proofs",
  description:
    "Past calculus, basically every maths book is written in proofs, so this comes before any new topic. Work through Book of Proof next to these challenges.",
  track: "core",
  recommendedAfter: ["foundations"],
  modules: [
    {
      id: "logic",
      name: "Logic & Quantifiers",
      description: "Truth tables, implication, and negating statements with ∀ and ∃.",
      resources: [R.bookOfProof("Chapter 2, Logic"), R.mathIsFun("sets/set-builder-notation.html", "Set-builder notation")],
      challenges: [
        ...level(
          1,
          "truth-table",
          "Count the True Rows",
          ["With 3 variables there are 2³ = 8 rows.", "P → Q is false only when P is true and Q is false."],
          (rng) => {
            const f = randomFormula(rng);
            let count = 0;
            const rows: string[] = [];
            for (const P of [true, false])
              for (const Q of [true, false])
                for (const Rv of [true, false]) {
                  const v = evalF(f, { P, Q, R: Rv });
                  if (v) count++;
                  rows.push(`${+P}${+Q}${+Rv}→${+v}`);
                }
            return {
              statement: `In how many of the 8 rows of its truth table is \`${showF(f)}\` true?`,
              answer: { kind: "number", value: count },
              steps: [
                "List the 8 assignments of T/F to P, Q, R.",
                "Evaluate the parenthesised part first in each row.",
                "Then apply the outer connective and count the T's.",
              ],
              solution: `Rows (P Q R → value): ${rows.join("  ")}. True in ${count} rows.`,
              canonical: String(count),
            };
          }
        ),
        ...level(
          2,
          "negation",
          "Negate a Statement",
          ["¬(∀x P) is ∃x ¬P, and ¬(∃x P) is ∀x ¬P.", "¬(A → B) is A ∧ ¬B."],
          (rng) => {
            const item = rng.pick(NEGATIONS);
            const options = rng.shuffle([item.negation, ...item.distractors]);
            return {
              statement: `Which statement is the negation of:\n\n"${item.claim}"`,
              answer: { kind: "choice", options, correct: options.indexOf(item.negation) },
              steps: [
                "Swap every ∀ with ∃ and every ∃ with ∀, moving left to right.",
                "Negate the innermost condition. An implication A → B becomes A ∧ ¬B.",
              ],
              solution: `The negation is: "${item.negation}"`,
              canonical: String(options.indexOf(item.negation)),
            };
          }
        ),
      ],
    },
    {
      id: "techniques",
      name: "Counterexamples & Induction",
      description: "Break false claims with one example; prove formulas for all n with induction.",
      resources: [
        R.bookOfProof("Chapter 10, Mathematical Induction"),
        {
          kind: "practice",
          title: "Project Euler",
          source: "projecteuler.net",
          url: "https://projecteuler.net/archives",
          note: "Work a bit past your level. Start at problem 1.",
        },
      ],
      challenges: [
        ...level(
          1,
          "counterexample",
          "Break the Claim",
          [
            "Don't trust a pattern because the first few cases work. Test more values.",
            "Try a value of n that makes the expression obviously factor.",
          ],
          (rng) => {
            const variant = rng.int(0, 1);
            if (variant === 0) {
              const c = rng.pick([5, 11, 17, 41]);
              let first = 0;
              while (isPrime(first * first + first + c)) first++;
              return {
                statement: `Claim: "n² + n + ${c} is prime for every integer n ≥ 0."\n\nFind any n ≥ 0 that breaks the claim.`,
                answer: {
                  kind: "witness",
                  test: (n) => n >= 0 && !isPrime(n * n + n + c),
                  describe: "n² + n + c is still prime there (or n is negative).",
                },
                answerFormat: "an integer n",
                steps: [
                  "Tabulate n² + n + c for n = 0, 1, 2, …: the workspace has isprime(n).",
                  `What happens when n = ${c}? Factor n² + n + ${c} with n = ${c}.`,
                ],
                solution: `The smallest counterexample is n = ${first}: ${first}² + ${first} + ${c} = ${first * first + first + c}, which is composite. n = ${c} always works too: ${c}² + ${c} + ${c} = ${c}·${c + 2}.`,
                canonical: String(c),
                starter: `isprime(${first}^2 + ${first} + ${c})`,
              };
            }
            return {
              statement:
                'Claim: "If p is prime, then 2^p − 1 is prime."\n\nFind a prime p that breaks the claim.',
              answer: {
                kind: "witness",
                test: (n) => isPrime(n) && n < 53 && !isPrime(2 ** n - 1),
                describe: "either p isn't prime, 2^p − 1 is prime, or p is above 52 (keep it small).",
              },
              answerFormat: "a prime p",
              steps: ["Try p = 2, 3, 5, 7, 11 in order.", "Use isprime(2^p - 1) in the workspace."],
              solution: "p = 11: 2¹¹ − 1 = 2047 = 23 × 89.",
              canonical: "11",
              starter: "isprime(2^11 - 1)",
            };
          }
        ),
        ...level(
          2,
          "closed-form",
          "Find the Closed Form",
          [
            "Split the sum: Σ(a·k + b) = a·Σk + b·Σ1.",
            "Σk from 1 to n is n(n + 1)/2. Σk² is n(n + 1)(2n + 1)/6.",
          ],
          (rng) => {
            const square = rng.next() < 0.4;
            const a = rng.int(1, 6);
            const b = rng.int(-5, 5);
            const term = square ? `${a === 1 ? "" : a}k²` : `${a === 1 ? "" : a}k`;
            const termFull = b === 0 ? term : `${term} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
            const expr = square
              ? `${a}*n*(n+1)*(2*n+1)/6 + ${b}*n`
              : `${a}*n*(n+1)/2 + ${b}*n`;
            return {
              statement: `Find a closed-form formula in n for \`S(n) = Σ_{k=1}^{n} (${termFull})\`. An induction proof would then confirm it.`,
              answer: { kind: "expression", expr, variables: ["n"], domain: [1, 12] },
              answerFormat: "a formula in n",
              steps: [
                `Split: S(n) = ${a}·Σk${square ? "²" : ""} ${b < 0 ? "−" : "+"} ${Math.abs(b)}·Σ1.`,
                square ? "Σk² = n(n + 1)(2n + 1)/6." : "Σk = n(n + 1)/2.",
                "Σ1 from 1 to n is n. Combine.",
                "Check S(1) and S(2) by hand against your formula.",
              ],
              solution: `S(n) = ${expr.replace(/\*/g, "·")}.`,
              canonical: expr,
            };
          }
        ),
      ],
    },
    {
      id: "writing-proofs",
      name: "Writing Proofs",
      description: "Direct proof, contradiction and induction, assembled line by line.",
      resources: [
        R.bookOfProof("Chapters 4–6, Direct proof, contrapositive, contradiction"),
        {
          kind: "practice",
          title: "Real Analysis, The Game",
          source: "Alex Kontorovich (runs in the browser; the computer checks every step)",
          url: "https://adam.math.hhu.de/#/g/alexkontorovich/realanalysisgame",
        },
      ],
      challenges: [
        ...single(
          1,
          "parsons-direct",
          "Assemble a Direct Proof",
          ["A direct proof starts from the hypothesis and unpacks the definitions.", "The middle is algebra; the end restates the claim."],
          (rng) => parsons(rng, PROOFS.slice(0, 2)),
          true
        ),
        ...single(
          2,
          "parsons-classic",
          "Assemble a Classic Proof",
          [
            "Proofs by contradiction open with 'Suppose, for contradiction…'.",
            "Induction proofs open with the base case.",
          ],
          (rng) =>
            parsons(
              rng,
              PROOFS.slice(2),
              "\n\nBefore you order the lines, try to prove it yourself on paper. Only then look at how the classic proof goes."
            )
        ),
      ],
    },
  ],
};
