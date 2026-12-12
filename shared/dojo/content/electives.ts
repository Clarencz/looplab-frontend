import type { DojoDef } from "../types";
import { gcd, modInverse, modPow } from "../../math/engine";
import { R, level, r, single } from "./helpers";

/** Roadmap 1, "Mathematics for ML": the same core maths, applied. */
export const mathForMl: DojoDef = {
  id: "math-for-ml",
  step: 7,
  name: "Mathematics for ML",
  tagline: "Gradients, neurons, losses: the core maths, applied",
  description:
    "You don't need to be a maths genius for AI, but you do need a clear plan. This dojo applies linear algebra, calculus and probability to the building blocks of machine learning.",
  track: "elective",
  recommendedAfter: ["linear-algebra", "calculus", "probability"],
  modules: [
    {
      id: "neurons",
      name: "Neurons & Activations",
      description: "A neuron is a dot product, a bias and a non-linearity.",
      resources: [R.mmlBook("Chapters 2–3, Linear algebra and analytic geometry"), R.threeBlue("Neural networks", "https://www.3blue1brown.com/topics/neural-networks")],
      challenges: [
        ...level(
          1,
          "neuron",
          "Forward Pass of a Neuron",
          ["z = w · x + b.", "Output = σ(z) = 1 / (1 + e^(−z))."],
          (rng) => {
            const w = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)].map((v) => v / 2);
            const x = [rng.int(-2, 2), rng.int(-2, 2), rng.int(-2, 2)];
            const b = rng.int(-2, 2) / 2;
            const z = w.reduce((s, wi, i) => s + wi * x[i], 0) + b;
            const out = 1 / (1 + Math.exp(-z));
            return {
              statement: `A sigmoid neuron has weights w = (${w.join(", ")}), bias b = ${b}, and input x = (${x.join(", ")}). What is its output (4 decimal places)?`,
              answer: { kind: "number", value: out, tol: 6e-5 },
              steps: [`z = ${w.map((wi, i) => `${wi}·${x[i]}`).join(" + ")} + ${b} = ${r(z)}.`, `σ(${r(z)}) = 1/(1 + e^(${r(-z)})).`],
              solution: `z = ${r(z)}, σ(z) ≈ ${r(out, 5)}.`,
              canonical: r(out, 8),
              starter: `sigmoid(${w.map((wi, i) => `${wi}*${x[i] < 0 ? `(${x[i]})` : x[i]}`).join(" + ")} + ${b})`,
            };
          }
        ),
        ...level(
          2,
          "softmax",
          "Softmax Probability",
          ["softmax(z)ᵢ = e^{zᵢ} / Σⱼ e^{zⱼ}.", "Subtracting max(z) from every logit doesn't change the answer."],
          (rng) => {
            const z = [rng.int(-2, 3), rng.int(-2, 3), rng.int(-2, 3)];
            const i = rng.int(0, 2);
            const den = z.reduce((s, v) => s + Math.exp(v), 0);
            const v = Math.exp(z[i]) / den;
            return {
              statement: `A classifier outputs logits z = (${z.join(", ")}) for classes A, B, C. What probability does softmax assign to class ${"ABC"[i]}? (4 decimal places)`,
              answer: { kind: "number", value: v, tol: 6e-5 },
              steps: [`Exponentiate: ${z.map((zz) => `e^${zz}`).join(", ")}.`, `Divide e^${z[i]} by the sum.`],
              solution: `${r(Math.exp(z[i]))} / ${r(den)} ≈ ${r(v, 5)}.`,
              canonical: r(v, 8),
              starter: `exp(${z[i]}) / (${z.map((zz) => `exp(${zz})`).join(" + ")})`,
            };
          }
        ),
      ],
    },
    {
      id: "losses",
      name: "Losses & Training",
      description: "What a model minimises, and how gradient descent minimises it.",
      resources: [R.mmlBook("Chapter 7, Continuous optimization"), R.calc2("Unit 2, Partial derivatives")],
      challenges: [
        ...level(
          1,
          "mse",
          "Mean Squared Error",
          ["MSE = (1/n) Σ (ŷᵢ − yᵢ)².", "Square each residual before averaging."],
          (rng) => {
            const n = rng.int(4, 6);
            const y = Array.from({ length: n }, () => rng.int(-5, 10));
            const yh = y.map((v) => v + rng.int(-3, 3));
            const mse = y.reduce((s, v, i) => s + (yh[i] - v) ** 2, 0) / n;
            return {
              statement: `Targets y = (${y.join(", ")}), predictions ŷ = (${yh.join(", ")}). Compute the mean squared error.`,
              answer: { kind: "number", value: mse },
              steps: [`Residuals: ${yh.map((v, i) => v - y[i]).join(", ")}.`, "Square, sum, divide by n."],
              solution: `MSE = ${r(mse)}.`,
              canonical: r(mse, 10),
            };
          }
        ),
        ...level(
          2,
          "cross-entropy",
          "Cross-Entropy Loss",
          ["For one example, loss = −ln(probability given to the true class).", "Confident and wrong means a large loss."],
          (rng) => {
            const pr = rng.int(2, 98) / 100;
            const v = -Math.log(pr);
            return {
              statement: `A model gives the correct class probability ${pr}. What is the cross-entropy loss for this example (natural log, 4 decimal places)?`,
              answer: { kind: "number", value: v, tol: 6e-5 },
              steps: [`loss = −ln(${pr}).`],
              solution: `−ln(${pr}) ≈ ${r(v, 5)}.`,
              canonical: r(v, 8),
              starter: `-ln(${pr})`,
            };
          }
        ),
        ...level(
          3,
          "gd-converge",
          "Run Gradient Descent",
          ["For f(x) = a(x − m)², f′(x) = 2a(x − m).", "Each step multiplies the distance to m by (1 − 2aη)."],
          (rng) => {
            const a = rng.pick([0.5, 1, 2]);
            const m = rng.int(-5, 5);
            const x0 = m + rng.nonZero(-6, 6);
            const eta = rng.pick([0.1, 0.2, 0.05]);
            const k = rng.int(3, 6);
            const xk = m + (1 - 2 * a * eta) ** k * (x0 - m);
            return {
              statement: `Run ${k} steps of gradient descent on f(x) = ${a}(x − ${m < 0 ? `(${m})` : m})² from x₀ = ${x0} with learning rate η = ${eta}. What is x_${k}? (4 decimal places)`,
              answer: { kind: "number", value: xk, tol: 6e-5 },
              steps: [
                `x_{t+1} = x_t − ${eta}·${2 * a}(x_t − ${m}).`,
                `That is x_{t+1} − ${m} = ${r(1 - 2 * a * eta)}·(x_t − ${m}).`,
                `So x_${k} = ${m} + ${r(1 - 2 * a * eta)}^${k}·(${x0 - m}).`,
              ],
              solution: `x_${k} ≈ ${r(xk, 5)}, converging toward the minimum at ${m}.`,
              canonical: r(xk, 8),
            };
          }
        ),
      ],
    },
  ],
};

/** Side quest: the original Math Dojo targets, now with a fresh instance per learner. */
export const numberTheory: DojoDef = {
  id: "number-theory",
  step: 8,
  name: "Number Theory & Crypto",
  tagline: "gcd → modular arithmetic → RSA",
  description:
    "Project Euler-style problems you mostly solve by computing. Work a bit past your level, and the workspace terminal does the heavy lifting.",
  track: "elective",
  recommendedAfter: ["proofs"],
  modules: [
    {
      id: "modular",
      name: "Modular Arithmetic",
      description: "Euclid's algorithm, modular inverses and fast exponentiation.",
      resources: [
        R.bookOfProof("Chapter 1 & divisibility"),
        { kind: "practice", title: "Project Euler", source: "projecteuler.net", url: "https://projecteuler.net/archives", note: "Start at problem 1." },
      ],
      challenges: [
        ...level(
          1,
          "euclid",
          "Euclid's Algorithm",
          ["gcd(a, b) = gcd(b, a mod b).", "Stop when the remainder is 0."],
          (rng) => {
            const g = rng.int(2, 30);
            let a: number;
            let b: number;
            do {
              a = g * rng.int(5, 60);
              b = g * rng.int(5, 60);
            } while (gcd(a, b) !== g || a === b);
            return {
              statement: `Compute gcd(${a}, ${b}).`,
              answer: { kind: "number", value: g },
              steps: [`${Math.max(a, b)} mod ${Math.min(a, b)} = ${Math.max(a, b) % Math.min(a, b)}.`, "Repeat with the smaller number and the remainder."],
              solution: `gcd(${a}, ${b}) = ${g}.`,
              canonical: String(g),
            };
          }
        ),
        ...level(
          2,
          "modinv",
          "Modular Inverse",
          ["Find x with a·x ≡ 1 (mod m).", "The extended Euclidean algorithm, or modinv(a, m)."],
          (rng) => {
            const m = rng.pick([97, 101, 89, 83, 79]);
            const a = rng.int(2, m - 2);
            const x = modInverse(a, m)!;
            const k = rng.int(2, 4);
            const v = modPow(x, k, m);
            return {
              statement: `Solve ${a}x ≡ 1 (mod ${m}), then compute x^${k} mod ${m}.`,
              answer: { kind: "number", value: v },
              steps: [`x = ${a}⁻¹ mod ${m}.`, `Then reduce x^${k} mod ${m}.`],
              solution: `x = ${x} (since ${a}·${x} = ${a * x} ≡ 1), and ${x}^${k} mod ${m} = ${v}.`,
              canonical: String(v),
              starter: `modinv(${a}, ${m})`,
            };
          }
        ),
        ...level(
          3,
          "euler-1",
          "Multiples of a or b",
          ["Inclusion–exclusion: multiples of a + multiples of b − multiples of lcm(a, b).", "The sum of k, 2k, …, nk is k·n(n + 1)/2."],
          (rng) => {
            const [a, b] = rng.distinct(2, 2, 9);
            const N = rng.pick([100, 500, 1000, 2026]);
            let s = 0;
            for (let i = 1; i < N; i++) if (i % a === 0 || i % b === 0) s += i;
            return {
              statement: `Find the sum of all natural numbers below ${N} that are multiples of ${a} or ${b}.`,
              answer: { kind: "number", value: s },
              steps: [`Sum of multiples of ${a} below ${N}.`, `Plus multiples of ${b}.`, `Minus multiples of lcm(${a}, ${b}), which were counted twice.`],
              solution: `The sum is ${s}.`,
              canonical: String(s),
            };
          }
        ),
      ],
    },
    {
      id: "rsa",
      name: "RSA",
      description: "Public-key cryptography from primes, φ and modular inverses.",
      resources: [{ kind: "reading", title: "RSA (cryptosystem)", source: "Wikipedia", url: "https://en.wikipedia.org/wiki/RSA_(cryptosystem)" }],
      challenges: [
        ...single(
          1,
          "rsa-recover",
          "RSA Key Recovery",
          ["Factor N = p·q (factor(N) in the workspace).", "φ(N) = (p − 1)(q − 1), d = e⁻¹ mod φ(N), m = c^d mod N."],
          (rng) => {
            const primes = [53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
            const [pi, qi] = rng.distinct(2, 0, primes.length - 1);
            const P = primes[pi];
            const Q = primes[qi];
            const N = P * Q;
            const phi = (P - 1) * (Q - 1);
            const e = [17, 5, 7, 11, 13, 19, 23].find((x) => gcd(x, phi) === 1)!;
            const d = modInverse(e, phi)!;
            const m = rng.int(2, N - 1);
            const c = modPow(m, e, N);
            return {
              statement: `An RSA message was encrypted with public key (N = ${N}, e = ${e}). The ciphertext is c = ${c}. Recover the plaintext m.`,
              givens: [`N = ${N}`, `e = ${e}`, `c = ${c}`],
              answer: { kind: "number", value: m },
              steps: ["Factor N.", "Compute φ(N).", "d = modinv(e, φ).", "m = modpow(c, d, N)."],
              solution: `N = ${P}·${Q}, φ = ${phi}, d = ${d}, m = ${c}^${d} mod ${N} = ${m}.`,
              canonical: String(m),
              starter: `factor(${N})`,
            };
          },
          true
        ),
      ],
    },
  ],
};

