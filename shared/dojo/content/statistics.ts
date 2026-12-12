import type { DojoDef } from "../types";
import { mean, median, normalCdf, sampleVariance } from "../../math/engine";
import { R, level, r } from "./helpers";

export const statistics: DojoDef = {
  id: "statistics",
  step: 6,
  name: "Statistics",
  tagline: "Describe → estimate → test → fit",
  description: "MIT 18.05: probability turned around, from data back to the process that made it. The problem sets and exams come with solutions.",
  track: "core",
  recommendedAfter: ["probability"],
  modules: [
    {
      id: "descriptive",
      name: "Describing Data",
      description: "Centre and spread: mean, median, sample variance and standard deviation.",
      resources: [R.mit1805("Unit 1, Probability and data"), R.seeingTheory("basic-probability/index.html", "Basic probability: expectation & variance")],
      challenges: [
        ...level(
          1,
          "mean-median",
          "Mean & Median",
          ["Mean = sum / count.", "Median: sort, then take the middle (or the average of the two middles)."],
          (rng) => {
            const n = rng.int(6, 9);
            const xs = Array.from({ length: n }, () => rng.int(1, 40));
            const sorted = [...xs].sort((a, b) => a - b);
            return {
              statement: `Data: ${xs.join(", ")}. Give the mean and the median.`,
              answer: { kind: "vector", values: [mean(xs), median(xs)], tol: 1e-9 },
              answerFormat: "mean, median",
              steps: [`Sum = ${xs.reduce((a, x) => a + x, 0)}, n = ${n}.`, `Sorted: ${sorted.join(", ")}.`],
              solution: `Mean = ${r(mean(xs))}, median = ${r(median(xs))}.`,
              canonical: `${r(mean(xs), 10)}, ${r(median(xs), 10)}`,
              starter: `mean(${xs.join(", ")})`,
            };
          }
        ),
        ...level(
          2,
          "std",
          "Sample Standard Deviation",
          ["s² = Σ(xᵢ − x̄)² / (n − 1). Note the n − 1.", "s = √s²."],
          (rng) => {
            const xs = Array.from({ length: rng.int(5, 7) }, () => rng.int(0, 20));
            const s = Math.sqrt(sampleVariance(xs));
            return {
              statement: `Data: ${xs.join(", ")}. Compute the sample standard deviation s (to 3 decimal places).`,
              answer: { kind: "number", value: s, tol: 6e-4 },
              steps: [`x̄ = ${r(mean(xs))}.`, "Square each deviation from x̄ and add.", `Divide by n − 1 = ${xs.length - 1}, then take √.`],
              solution: `s² = ${r(sampleVariance(xs))}, s ≈ ${r(s)}.`,
              canonical: r(s, 8),
              starter: `std(${xs.join(", ")})`,
            };
          }
        ),
      ],
    },
    {
      id: "inference",
      name: "Estimation & Testing",
      description: "z-scores, confidence intervals and hypothesis tests.",
      resources: [R.mit1805("Unit 3, Statistics: confidence intervals and NHST"), R.seeingTheory("frequentist-inference/index.html", "Frequentist inference")],
      challenges: [
        ...level(
          1,
          "ci",
          "95% Confidence Interval",
          ["With σ known: x̄ ± 1.96·σ/√n.", "Compute the margin first."],
          (rng) => {
            const n = rng.pick([16, 25, 36, 49, 64, 100]);
            const sigma = rng.int(4, 30);
            const xbar = rng.int(50, 150);
            const m = (1.96 * sigma) / Math.sqrt(n);
            return {
              statement: `A sample of n = ${n} has mean x̄ = ${xbar}. The population σ = ${sigma} is known. Give the 95% confidence interval (lower, upper) to 2 decimal places.`,
              answer: { kind: "vector", values: [xbar - m, xbar + m], tol: 0.006 },
              answerFormat: "lower, upper",
              steps: [`Standard error = ${sigma}/√${n} = ${r(sigma / Math.sqrt(n))}.`, `Margin = 1.96 × SE = ${r(m)}.`],
              solution: `(${r(xbar - m, 3)}, ${r(xbar + m, 3)}).`,
              canonical: `${r(xbar - m, 6)}, ${r(xbar + m, 6)}`,
            };
          }
        ),
        ...level(
          2,
          "z-test",
          "Run a z-Test",
          ["z = (x̄ − μ₀) / (σ/√n).", "Two-sided at 5%: reject H₀ when |z| > 1.96."],
          (rng) => {
            const n = rng.pick([25, 36, 64, 100]);
            const sigma = rng.int(5, 20);
            const mu0 = rng.int(40, 120);
            const shift = rng.pick([0.5, 1, 1.5, 2.5, 3]) * (sigma / Math.sqrt(n)) * rng.sign();
            const xbar = +(mu0 + shift).toFixed(2);
            const z = (xbar - mu0) / (sigma / Math.sqrt(n));
            const reject = Math.abs(z) > 1.96;
            const pval = 2 * (1 - normalCdf(Math.abs(z)));
            const options = ["Reject H₀ at the 5% level", "Do not reject H₀ at the 5% level"];
            return {
              statement: `H₀: μ = ${mu0} vs H₁: μ ≠ ${mu0}. A sample of n = ${n} gives x̄ = ${xbar}; σ = ${sigma} is known. What do you conclude at α = 0.05?`,
              answer: { kind: "choice", options, correct: reject ? 0 : 1 },
              steps: [`SE = ${sigma}/√${n} = ${r(sigma / Math.sqrt(n))}.`, "z = (x̄ − μ₀)/SE.", "Compare |z| with 1.96."],
              solution: `z ≈ ${r(z, 3)}, p ≈ ${r(pval, 4)}: ${reject ? "|z| > 1.96, so reject" : "|z| ≤ 1.96, so do not reject"} H₀.`,
              canonical: reject ? "0" : "1",
              starter: `(${xbar} - ${mu0}) / (${sigma} / sqrt(${n}))`,
            };
          }
        ),
      ],
    },
    {
      id: "regression",
      name: "Least Squares",
      description: "Fitting a line to data: where statistics meets linear algebra and ML.",
      resources: [R.mit1805("Unit 4, Linear regression"), R.mmlBook("Chapter 9, Linear regression"), R.strang("Lecture 16, Projections and least squares")],
      challenges: [
        ...level(
          1,
          "least-squares",
          "Fit a Line",
          ["slope b = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)².", "intercept a = ȳ − b·x̄."],
          (rng) => {
            const xs = rng.distinct(5, 0, 9).sort((u, v) => u - v);
            const m = rng.nonZero(-3, 3);
            const c = rng.int(-5, 5);
            const ys = xs.map((x) => m * x + c + rng.int(-2, 2));
            const xb = mean(xs);
            const yb = mean(ys);
            const sxy = xs.reduce((s, x, i) => s + (x - xb) * (ys[i] - yb), 0);
            const sxx = xs.reduce((s, x) => s + (x - xb) ** 2, 0);
            const b = sxy / sxx;
            const a = yb - b * xb;
            return {
              statement: `Fit y = a + b·x by least squares to the points ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ")}. Give a and b.`,
              answer: { kind: "vector", values: [a, b], tol: 1e-6 },
              answerFormat: "a (intercept), b (slope)",
              steps: [`x̄ = ${r(xb)}, ȳ = ${r(yb)}.`, `Σ(x − x̄)(y − ȳ) = ${r(sxy)}, Σ(x − x̄)² = ${r(sxx)}.`, "b = ratio; a = ȳ − b x̄."],
              solution: `b = ${r(b)}, a = ${r(a)}.`,
              canonical: `${r(a, 10)}, ${r(b, 10)}`,
            };
          }
        ),
      ],
    },
  ],
};
