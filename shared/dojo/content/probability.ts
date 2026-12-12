import type { DojoDef } from "../types";
import { choose, factorial } from "../../math/engine";
import { R, frac, level, r } from "./helpers";

const WORDS = ["BANANA", "LETTER", "PEPPER", "COOKBOOK", "STATISTICS", "MISSISSIPPI", "ALGEBRA", "PROBABILITY"];

export const probability: DojoDef = {
  id: "probability",
  step: 5,
  name: "Probability",
  tagline: "Counting → conditioning → distributions → expectation",
  description:
    "The maths you'll use constantly in data science, and the subject that matters most in quant interviews. Harvard Stat 110 is the spine; Seeing Theory makes it visual.",
  track: "core",
  recommendedAfter: ["foundations", "calculus"],
  modules: [
    {
      id: "counting",
      name: "Counting",
      description: "Permutations, combinations and the multinomial: probability with equally likely outcomes.",
      resources: [
        R.stat110("Lectures 1–2, Probability and counting"),
        R.seeingTheory("compound-probability/index.html", "Compound probability"),
      ],
      challenges: [
        ...level(
          1,
          "committee",
          "Choose a Committee",
          ["Order doesn't matter, so use C(n, k) = n! / (k!(n − k)!).", "choose(n, k) works in the workspace."],
          (rng) => {
            const n = rng.int(6, 20);
            const k = rng.int(2, Math.min(6, n - 2));
            const v = choose(n, k);
            return {
              statement: `How many ways can a committee of ${k} be chosen from ${n} people?`,
              answer: { kind: "number", value: v },
              steps: [`Ordered selections: ${n}·${n - 1}·…·${n - k + 1}.`, `Each committee is counted ${k}! times, so divide by ${k}! = ${factorial(k)}.`],
              solution: `C(${n}, ${k}) = ${v}.`,
              canonical: String(v),
              starter: `choose(${n}, ${k})`,
            };
          }
        ),
        ...level(
          2,
          "anagrams",
          "Rearrange the Letters",
          ["Start from n! arrangements of n distinct letters.", "Divide by the factorial of each letter's count to undo overcounting."],
          (rng) => {
            const w = rng.pick(WORDS);
            const counts: Record<string, number> = {};
            for (const ch of w.split("")) counts[ch] = (counts[ch] ?? 0) + 1;
            const repeated = Object.entries(counts).filter(([, c]) => c > 1);
            const v = Object.values(counts).reduce((acc, c) => acc / factorial(c), factorial(w.length));
            return {
              statement: `How many distinct arrangements of the letters of ${w} are there?`,
              answer: { kind: "number", value: v },
              steps: [
                `${w} has ${w.length} letters: ${w.length}! orderings if all were distinct.`,
                `Repeated letters: ${repeated.map(([ch, c]) => `${ch}×${c}`).join(", ")}.`,
                "Divide by the factorial of each repeat count.",
              ],
              solution: `${w.length}! / (${repeated.map(([, c]) => `${c}!`).join("·")}) = ${v}.`,
              canonical: String(v),
              starter: `fact(${w.length}) / (${repeated.map(([, c]) => `fact(${c})`).join("*")})`,
            };
          }
        ),
        ...level(
          3,
          "coin-flips",
          "Exactly k Heads",
          ["There are 2ⁿ equally likely sequences.", "C(n, k) of them have exactly k heads."],
          (rng) => {
            const n = rng.int(4, 12);
            const k = rng.int(1, n - 1);
            const v = choose(n, k) / 2 ** n;
            return {
              statement: `A fair coin is flipped ${n} times. What is the probability of exactly ${k} heads?`,
              answer: { kind: "number", value: v },
              answerFormat: "exact fraction or decimal",
              steps: [`Total outcomes: 2^${n} = ${2 ** n}.`, `Favourable: C(${n}, ${k}) = ${choose(n, k)}.`],
              solution: `P = ${choose(n, k)}/${2 ** n} = ${frac(choose(n, k), 2 ** n)} ≈ ${r(v)}.`,
              canonical: frac(choose(n, k), 2 ** n),
            };
          }
        ),
      ],
    },
    {
      id: "conditional",
      name: "Conditional Probability & Bayes",
      description: "Updating beliefs with evidence, and why a positive test isn't proof.",
      resources: [
        R.stat110("Lectures 4–5, Conditional probability"),
        R.seeingTheory("bayesian-inference/index.html", "Bayesian inference"),
        R.mitProb(),
      ],
      challenges: [
        ...level(
          1,
          "bayes",
          "The Positive Test",
          [
            "P(D | +) = P(+ | D)·P(D) / P(+).",
            "P(+) = P(+ | D)P(D) + P(+ | not D)P(not D): the law of total probability.",
          ],
          (rng) => {
            const prev = rng.pick([0.001, 0.005, 0.01, 0.02, 0.05, 0.1]);
            const sens = rng.pick([0.9, 0.95, 0.98, 0.99]);
            const fpr = rng.pick([0.01, 0.02, 0.05, 0.1]);
            const num = sens * prev;
            const den = num + fpr * (1 - prev);
            const v = num / den;
            return {
              statement: `A disease affects ${r(prev * 100)}% of people. A test detects it ${r(sens * 100)}% of the time when present, and gives a false positive ${r(fpr * 100)}% of the time when absent. You test positive. What is the probability you have the disease? (3 decimal places is enough.)`,
              givens: [`P(D) = ${prev}`, `P(+ | D) = ${sens}`, `P(+ | not D) = ${fpr}`],
              answer: { kind: "number", value: v, tol: 0.0006 },
              answerFormat: "a probability, e.g. 0.161",
              steps: [
                `P(+ and D) = ${sens} × ${prev} = ${r(num, 6)}.`,
                `P(+) = ${r(num, 6)} + ${fpr} × ${r(1 - prev, 4)} = ${r(den, 6)}.`,
                "Divide.",
              ],
              solution: `P(D | +) = ${r(num, 6)} / ${r(den, 6)} ≈ ${r(v, 4)}. Low prevalence drags it down, the base-rate effect.`,
              canonical: r(v, 6),
              starter: `(${sens} * ${prev}) / (${sens} * ${prev} + ${fpr} * (1 - ${prev}))`,
            };
          }
        ),
        ...level(
          2,
          "dice-conditional",
          "Condition on the Sum",
          ["Conditioning shrinks the sample space to the outcomes where the condition holds.", "List all (die 1, die 2) pairs with the given sum."],
          (rng) => {
            const s = rng.int(4, 10);
            const pairs: [number, number][] = [];
            for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) pairs.push([a, b]);
            const target = rng.next() < 0.5 ? "six" : "double";
            const good = pairs.filter(([a, b]) => (target === "six" ? a === 6 || b === 6 : a === b));
            return {
              statement: `Two fair dice are rolled and their sum is ${s}. What is the probability that ${target === "six" ? "at least one die shows a 6" : "both dice show the same number"}?`,
              answer: { kind: "number", value: good.length / pairs.length },
              answerFormat: "exact fraction",
              steps: [`Pairs with sum ${s}: ${pairs.map(([a, b]) => `(${a},${b})`).join(" ")}.`, "Count how many of those satisfy the event."],
              solution: `${good.length} of ${pairs.length}: P = ${frac(good.length, pairs.length)}.`,
              canonical: frac(good.length, pairs.length),
            };
          }
        ),
      ],
    },
    {
      id: "distributions",
      name: "Random Variables & Distributions",
      description: "Binomial and geometric distributions: their shape, mean and spread.",
      lab: { id: "probability", label: "Probability Lab" },
      resources: [
        R.stat110("Lectures 7–12, Random variables, expectation, variance"),
        R.seeingTheory("probability-distributions/index.html", "Probability distributions"),
      ],
      challenges: [
        ...level(
          1,
          "binomial-moments",
          "Mean & Variance of a Binomial",
          ["X ~ Bin(n, p) is a sum of n independent Bernoulli(p) trials.", "E[X] = np and Var(X) = np(1 − p)."],
          (rng) => {
            const n = rng.int(10, 200);
            const pr = rng.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]);
            const mu = n * pr;
            const v = n * pr * (1 - pr);
            return {
              statement: `X ~ Binomial(n = ${n}, p = ${pr}). Give E[X] and Var(X).`,
              answer: { kind: "vector", values: [mu, v], tol: 1e-9 },
              answerFormat: "mean, variance",
              steps: [`E[X] = ${n} × ${pr}.`, `Var(X) = ${n} × ${pr} × ${r(1 - pr)}.`],
              solution: `E[X] = ${r(mu)}, Var(X) = ${r(v)}.`,
              canonical: `${r(mu, 10)}, ${r(v, 10)}`,
            };
          }
        ),
        ...level(
          2,
          "binomial-cdf",
          "At Most k Successes",
          ["P(X ≤ k) = Σ_{i=0}^{k} C(n, i) pⁱ (1 − p)ⁿ⁻ⁱ.", "binompmf(n, i, p) in the workspace gives one term."],
          (rng) => {
            const n = rng.int(5, 12);
            const k = rng.int(1, Math.min(4, n - 1));
            const pr = rng.pick([0.2, 0.3, 0.4, 0.5]);
            let v = 0;
            for (let i = 0; i <= k; i++) v += choose(n, i) * pr ** i * (1 - pr) ** (n - i);
            return {
              statement: `X ~ Binomial(${n}, ${pr}). Compute P(X ≤ ${k}) to 4 decimal places.`,
              answer: { kind: "number", value: v, tol: 6e-5 },
              steps: [`Sum ${k + 1} terms: i = 0, 1, …, ${k}.`, `Term i is C(${n}, i)·${pr}^i·${r(1 - pr)}^(${n} − i).`],
              solution: `P(X ≤ ${k}) ≈ ${r(v, 5)}.`,
              canonical: r(v, 8),
              starter: Array.from({ length: k + 1 }, (_, i) => `binompmf(${n}, ${i}, ${pr})`).join(" + "),
            };
          }
        ),
        ...level(
          3,
          "geometric",
          "Waiting for Success",
          ["Number of trials until the first success is Geometric(p).", "E[trials] = 1/p."],
          (rng) => {
            const sides = rng.pick([4, 6, 8, 10, 12, 20]);
            const target = rng.int(1, 3);
            const pr = target / sides;
            return {
              statement: `You roll a fair ${sides}-sided die until you get one of ${target === 1 ? "one specific face" : `${target} specific faces`}. What is the expected number of rolls?`,
              answer: { kind: "number", value: 1 / pr },
              steps: [`Success probability per roll: p = ${target}/${sides}.`, "E[rolls] = 1/p."],
              solution: `E = ${sides}/${target} = ${frac(sides, target)}.`,
              canonical: frac(sides, target),
            };
          }
        ),
      ],
    },
    {
      id: "expectation",
      name: "Expectation",
      description: "Linearity of expectation: the most useful trick in probability.",
      resources: [R.stat110("Lectures 8–9, Expectation and indicator random variables")],
      challenges: [
        ...level(
          1,
          "fair-game",
          "Price a Game",
          ["E[payoff] = Σ payoff(outcome) × P(outcome).", "A fair price equals the expected payoff."],
          (rng) => {
            const pay = Array.from({ length: 6 }, () => rng.int(-3, 10));
            const v = pay.reduce((a, x) => a + x, 0) / 6;
            return {
              statement: `You roll a fair die. Faces 1–6 pay $${pay.join(", $")} respectively (negative means you pay). What is the fair price to play?`,
              answer: { kind: "number", value: v },
              answerFormat: "exact, e.g. 7/3",
              steps: ["Each face has probability 1/6.", `E = (${pay.join(" + ")}) / 6.`],
              solution: `E = ${pay.reduce((a, x) => a + x, 0)}/6 = ${frac(pay.reduce((a, x) => a + x, 0), 6)}.`,
              canonical: frac(pay.reduce((a, x) => a + x, 0), 6),
            };
          }
        ),
        ...level(
          2,
          "indicators",
          "Count With Indicators",
          [
            "Write the count as a sum of indicator variables, one per position.",
            "E[sum] = sum of E[indicator] = sum of probabilities, even when they're dependent.",
          ],
          (rng) => {
            const n = rng.int(10, 60);
            const sides = rng.pick([6, 4, 8]);
            const v = (n - 1) / sides;
            return {
              statement: `A fair ${sides}-sided die is rolled ${n} times. What is the expected number of times a roll equals the roll right before it?`,
              answer: { kind: "number", value: v },
              steps: [
                `There are ${n - 1} consecutive pairs. Let Iⱼ = 1 if roll j + 1 equals roll j.`,
                `P(Iⱼ = 1) = 1/${sides}.`,
                "Sum the expectations.",
              ],
              solution: `E = ${n - 1}/${sides} = ${frac(n - 1, sides)}.`,
              canonical: frac(n - 1, sides),
            };
          }
        ),
      ],
    },
  ],
};
