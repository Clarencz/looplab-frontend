import type { DojoDef } from "../types";
import { R, frac, level, p, poly, polyExpr, r } from "./helpers";

/** Exact integral of a polynomial (coeffs high→low) over [a, b], as num/den. */
function polyIntegral(coeffs: number[], a: number, b: number): { value: number; exact: string } {
  const deg = coeffs.length - 1;
  // Use a common denominator: lcm of 1..deg+1.
  let L = 1;
  for (let k = 1; k <= deg + 1; k++) {
    let x = L;
    let y = k;
    while (y) [x, y] = [y, x % y];
    L = (L * k) / x;
  }
  let num = 0;
  coeffs.forEach((c, i) => {
    const pw = deg - i + 1;
    num += (c * (L / pw)) * (b ** pw - a ** pw);
  });
  return { value: num / L, exact: frac(num, L) };
}

export const calculus: DojoDef = {
  id: "calculus",
  step: 4,
  name: "Calculus",
  tagline: "Derivatives → integrals → optimisation → many variables",
  description:
    "MIT 18.01SC, then 18.02SC: lectures, recitation videos, and problem sets with solutions. These challenges mirror each unit.",
  track: "core",
  recommendedAfter: ["foundations"],
  modules: [
    {
      id: "derivatives",
      name: "Derivatives",
      description: "The power rule, the chain rule, and tangent lines.",
      lab: { id: "calculus", label: "Derivative Lab" },
      resources: [
        R.calc1("Unit 1, Differentiation"),
        R.threeBlue("Essence of calculus", "https://www.3blue1brown.com/topics/calculus"),
        R.khan("calculus-1", "Calculus 1"),
      ],
      challenges: [
        ...level(
          1,
          "power-rule",
          "Differentiate a Polynomial",
          ["d/dx xⁿ = n·xⁿ⁻¹.", "Differentiate term by term; constants vanish."],
          (rng) => {
            const c = [rng.nonZero(-5, 5), rng.int(-6, 6), rng.int(-9, 9), rng.int(-9, 9)];
            const d = [3 * c[0], 2 * c[1], c[2]];
            return {
              statement: `Find f′(x) for \`f(x) = ${poly(c)}\`.`,
              answer: { kind: "expression", expr: polyExpr(d), variables: ["x"] },
              answerFormat: "a formula in x, e.g. 6x^2 - 2x + 1",
              steps: [
                `d/dx ${poly([c[0], 0, 0, 0])} = ${poly([3 * c[0], 0, 0])}.`,
                "Apply the same rule to each remaining term.",
                "The constant term differentiates to 0.",
              ],
              solution: `f′(x) = ${poly(d)}.`,
              canonical: poly(d),
            };
          }
        ),
        ...level(
          2,
          "chain-rule",
          "Chain Rule at a Point",
          ["d/dx g(h(x)) = g′(h(x))·h′(x).", "Here the outer function is uⁿ and the inner is ax + b."],
          (rng) => {
            const a = rng.nonZero(-3, 3);
            const b = rng.int(-3, 3);
            const n = rng.int(2, 5);
            const x0 = rng.int(-2, 2);
            const u = a * x0 + b;
            const val = n * u ** (n - 1) * a;
            return {
              statement: `Let \`f(x) = (${poly([a, b])})^${n}\`. Compute f′(${x0}).`,
              answer: { kind: "number", value: val },
              steps: [
                `f′(x) = ${n}(${poly([a, b])})^${n - 1} · ${a}.`,
                `At x = ${x0}, the inner value is ${a}·${p(x0)} + ${p(b)} = ${u}.`,
                `f′(${x0}) = ${n} · ${p(u)}^${n - 1} · ${a}.`,
              ],
              solution: `f′(${x0}) = ${val}.`,
              canonical: String(val),
              starter: `deriv("(${polyExpr([a, b])})^${n}", ${x0})`,
            };
          }
        ),
        ...level(
          3,
          "tangent",
          "Tangent Line",
          ["The tangent at x₀ has slope f′(x₀) and passes through (x₀, f(x₀)).", "y = f(x₀) + f′(x₀)(x − x₀)."],
          (rng) => {
            const c = [rng.nonZero(-3, 3), rng.int(-5, 5), rng.int(-6, 6)];
            const x0 = rng.int(-3, 3);
            const f0 = c[0] * x0 * x0 + c[1] * x0 + c[2];
            const m = 2 * c[0] * x0 + c[1];
            const b = f0 - m * x0;
            return {
              statement: `Find the tangent line to \`f(x) = ${poly(c)}\` at x = ${x0}. Enter the right-hand side of y = …`,
              answer: { kind: "expression", expr: `${m}*x + ${p(b)}`, variables: ["x"] },
              steps: [`f(${x0}) = ${f0}.`, `f′(x) = ${poly([2 * c[0], c[1]])}, so f′(${x0}) = ${m}.`, `y = ${f0} + ${m}(x − ${p(x0)}). Simplify.`],
              solution: `y = ${poly([m, b])}.`,
              canonical: poly([m, b]),
            };
          }
        ),
      ],
    },
    {
      id: "integration",
      name: "Integration",
      description: "Riemann sums, antiderivatives and the Fundamental Theorem of Calculus.",
      resources: [R.calc1("Unit 3, The definite integral and its applications"), R.khan("integral-calculus", "Integral calculus")],
      challenges: [
        ...level(
          1,
          "riemann",
          "Left Riemann Sum",
          ["Δx = (b − a)/n. Rectangle i has height f(a + i·Δx) for i = 0 … n − 1.", "Sum the heights, then multiply by Δx."],
          (rng) => {
            const k = rng.int(1, 3);
            const B = rng.int(2, 4);
            const n = rng.pick([4, 5, 8]);
            const dx = B / n;
            let s = 0;
            for (let i = 0; i < n; i++) s += k * (i * dx) ** 2;
            const val = s * dx;
            const exact = (k * B ** 3) / 3;
            return {
              statement: `Approximate ∫₀^${B} ${k === 1 ? "" : k}x² dx with a left Riemann sum using n = ${n} rectangles.`,
              answer: { kind: "number", value: val, tol: 1e-6 },
              answerFormat: "exact or decimal",
              steps: [
                `Δx = ${B}/${n} = ${r(dx)}.`,
                `Left endpoints: ${Array.from({ length: n }, (_, i) => r(i * dx)).join(", ")}.`,
                `Sum f at those points, then multiply by Δx.`,
              ],
              solution: `L₍${n}₎ = ${r(val, 6)}. The exact integral is ${r(exact, 6)}: a left sum underestimates an increasing function.`,
              canonical: r(val, 10),
            };
          }
        ),
        ...level(
          2,
          "definite",
          "Definite Integral",
          ["Find an antiderivative F with F′ = f.", "∫ₐᵇ f(x) dx = F(b) − F(a)."],
          (rng) => {
            const c = [rng.int(-3, 3), rng.int(-4, 4), rng.nonZero(-5, 5)];
            const a = rng.int(-2, 1);
            const b = a + rng.int(1, 3);
            const { value, exact } = polyIntegral(c, a, b);
            return {
              statement: `Evaluate \`∫_{${a}}^{${b}} (${poly(c)}) dx\` exactly.`,
              answer: { kind: "number", value },
              answerFormat: "exact, e.g. 26/3",
              steps: [
                `F(x) = (${frac(c[0], 3)})x³ + (${frac(c[1], 2)})x² + (${c[2]})x.`,
                `Compute F(${b}) and F(${a}).`,
                "Subtract.",
              ],
              solution: `The integral equals ${exact}.`,
              canonical: exact,
              starter: `integrate("${polyExpr(c)}", ${a}, ${b})`,
            };
          }
        ),
        ...level(
          3,
          "antiderivative",
          "Find an Antiderivative",
          ["Reverse the power rule: xⁿ → xⁿ⁺¹/(n + 1).", "Any constant C works: you'll be checked up to +C."],
          (rng) => {
            const c = [rng.nonZero(-4, 4) * 3, rng.int(-3, 3) * 2, rng.int(-6, 6)];
            const F = [c[0] / 3, c[1] / 2, c[2], 0];
            return {
              statement: `Find an antiderivative F(x) of \`f(x) = ${poly(c)}\`.`,
              answer: { kind: "expression", expr: polyExpr(F), variables: ["x"], upToConstant: true },
              answerFormat: "a formula in x (+C optional)",
              steps: ["Integrate each term separately.", "Check by differentiating your answer."],
              solution: `F(x) = ${poly(F)} + C.`,
              canonical: polyExpr(F),
            };
          }
        ),
      ],
    },
    {
      id: "optimisation",
      name: "Optimisation",
      description: "Critical points, second-derivative test, and word problems.",
      resources: [R.calc1("Unit 2, Applications of differentiation")],
      challenges: [
        ...level(
          1,
          "local-min",
          "Find the Valley",
          ["Critical points solve f′(x) = 0.", "f″ > 0 at a local minimum."],
          (rng) => {
            const k = rng.int(1, 4);
            const c = rng.int(-20, 20);
            const coeffs = [1, 0, -3 * k * k, c];
            const val = -2 * k ** 3 + c;
            return {
              statement: `\`f(x) = ${poly(coeffs)}\` has one local minimum with x > 0. What is the minimum value f(x_min)?`,
              answer: { kind: "number", value: val },
              steps: [
                `f′(x) = 3x² − ${3 * k * k} = 0 gives x = ±${k}.`,
                `f″(x) = 6x, which is positive at x = ${k}: a minimum.`,
                `Evaluate f(${k}).`,
              ],
              solution: `x_min = ${k}, f(${k}) = ${k ** 3} − ${3 * k ** 3} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${val}.`,
              canonical: String(val),
              starter: `deriv("${polyExpr(coeffs)}", ${k})`,
            };
          }
        ),
        ...level(
          2,
          "fence",
          "Fence Along a River",
          ["Let x be the side perpendicular to the river. Then the parallel side is L − 2x.", "Maximise A(x) = x(L − 2x)."],
          (rng) => {
            const L = 4 * rng.int(10, 60);
            const area = (L * L) / 8;
            return {
              statement: `You have ${L} m of fencing for three sides of a rectangle; a straight river forms the fourth side. What is the largest area you can enclose (m²)?`,
              answer: { kind: "number", value: area },
              steps: [`A(x) = x(${L} − 2x).`, `A′(x) = ${L} − 4x = 0 gives x = ${L / 4}.`, `A(${L / 4}) = ${L / 4} · ${L / 2}.`],
              solution: `x = ${L / 4} m, parallel side ${L / 2} m, area ${area} m².`,
              canonical: String(area),
            };
          }
        ),
      ],
    },
    {
      id: "multivariable",
      name: "Many Variables & Gradients",
      description: "Partial derivatives and the gradient: the engine of machine learning.",
      resources: [
        R.calc2("Unit 2, Partial derivatives"),
        R.mmlBook("Chapter 5, Vector calculus"),
        R.khan("multivariable-calculus", "Multivariable calculus"),
      ],
      challenges: [
        ...level(
          1,
          "partial",
          "Partial Derivative",
          ["∂f/∂x treats every other variable as a constant.", "Differentiate only the parts that contain x."],
          (rng) => {
            const a = rng.nonZero(-4, 4);
            const b = rng.nonZero(-4, 4);
            const c = rng.int(-5, 5);
            const [x0, y0] = [rng.int(-3, 3), rng.int(-3, 3)];
            const val = 2 * a * x0 * y0 + b * y0 * y0;
            return {
              statement: `Let \`f(x, y) = ${a}x²y ${b < 0 ? "−" : "+"} ${Math.abs(b)}xy² ${c < 0 ? "−" : "+"} ${Math.abs(c)}y\`. Compute ∂f/∂x at (${x0}, ${y0}).`,
              answer: { kind: "number", value: val },
              steps: [`∂f/∂x = ${2 * a}xy ${b < 0 ? "−" : "+"} ${Math.abs(b)}y² (the ${c}y term has no x).`, `Substitute x = ${x0}, y = ${y0}.`],
              solution: `∂f/∂x(${x0}, ${y0}) = ${val}.`,
              canonical: String(val),
            };
          }
        ),
        ...level(
          2,
          "gradient",
          "Gradient Vector",
          ["∇f = (∂f/∂x, ∂f/∂y).", "Compute each partial, then plug in the point."],
          (rng) => {
            const [a, b, c] = [rng.nonZero(-3, 3), rng.int(-4, 4), rng.nonZero(-3, 3)];
            const [x0, y0] = [rng.int(-3, 3), rng.int(-3, 3)];
            const g = [2 * a * x0 + b * y0, b * x0 + 2 * c * y0];
            return {
              statement: `Compute ∇f(${x0}, ${y0}) for \`f(x, y) = ${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}xy ${c < 0 ? "−" : "+"} ${Math.abs(c)}y²\`.`,
              answer: { kind: "vector", values: g },
              answerFormat: "two numbers: ∂f/∂x, ∂f/∂y",
              steps: [`∂f/∂x = ${2 * a}x + ${p(b)}y.`, `∂f/∂y = ${b}x + ${p(2 * c)}y.`, `Substitute (${x0}, ${y0}).`],
              solution: `∇f(${x0}, ${y0}) = (${g.join(", ")}).`,
              canonical: g.join(", "),
            };
          }
        ),
        ...level(
          3,
          "gd-step",
          "One Step of Gradient Descent",
          ["Gradient descent moves against the gradient: p₁ = p₀ − η∇f(p₀).", "Compute ∇f at p₀ first."],
          (rng) => {
            const [a, c] = [rng.int(1, 3), rng.int(1, 3)];
            const [x0, y0] = [rng.nonZero(-4, 4), rng.nonZero(-4, 4)];
            const eta = rng.pick([0.1, 0.05, 0.25]);
            const g = [2 * a * x0, 2 * c * y0];
            const p1 = [x0 - eta * g[0], y0 - eta * g[1]];
            return {
              statement: `Minimise \`f(x, y) = ${a === 1 ? "" : a}x² + ${c === 1 ? "" : c}y²\` by gradient descent with learning rate η = ${eta}, starting at p₀ = (${x0}, ${y0}). Where is p₁?`,
              answer: { kind: "vector", values: p1, tol: 1e-9 },
              answerFormat: "x, y",
              steps: [`∇f = (${2 * a}x, ${2 * c}y), so ∇f(p₀) = (${g.join(", ")}).`, `p₁ = (${x0}, ${y0}) − ${eta}·(${g.join(", ")}).`],
              solution: `p₁ = (${p1.map((v) => r(v)).join(", ")}). It moved toward the minimum at (0, 0).`,
              canonical: p1.map((v) => r(v, 10)).join(", "),
            };
          }
        ),
      ],
    },
  ],
};
