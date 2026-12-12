import type { DojoDef } from "../types";
import { R, frac, level, matrixStr, p } from "./helpers";

export const linearAlgebra: DojoDef = {
  id: "linear-algebra",
  step: 3,
  name: "Linear Algebra",
  tagline: "Vectors → matrices → Ax = b → eigenvalues",
  description:
    "It shows up in pretty much everything, from machine learning to quant to physics. Follow Strang's 18.06 lectures in order. Watch 3Blue1Brown next to them, not instead of them.",
  track: "core",
  recommendedAfter: ["foundations"],
  modules: [
    {
      id: "vectors",
      name: "Vectors & Dot Products",
      description: "Length, angle and orthogonality, all from one operation.",
      resources: [
        R.strang("Lecture 1, The geometry of linear equations"),
        R.threeBlue("Essence of linear algebra, ch. 1 & 9", "https://www.3blue1brown.com/topics/linear-algebra"),
        R.khan("linear-algebra", "Linear algebra"),
      ],
      challenges: [
        ...level(
          1,
          "dot",
          "Dot Product",
          ["Multiply matching components, then add.", "u·v = u₁v₁ + u₂v₂ + u₃v₃."],
          (rng) => {
            const u = [rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6)];
            const v = [rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6)];
            const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
            return {
              statement: `Compute u · v for u = (${u.join(", ")}) and v = (${v.join(", ")}).`,
              answer: { kind: "number", value: d },
              steps: [
                `Products: ${u.map((x, i) => `${p(x)}·${p(v[i])}`).join(", ")}.`,
                `= ${u.map((x, i) => x * v[i]).join(", ")}. Add them.`,
              ],
              solution: `u · v = ${d}.`,
              canonical: String(d),
              starter: u.map((x, i) => `${p(x)}*${p(v[i])}`).join(" + "),
            };
          }
        ),
        ...level(
          2,
          "norm",
          "Length of a Vector",
          ["‖v‖ = √(v · v).", "Exact answers like sqrt(29) are fine."],
          (rng) => {
            const v = [rng.int(-7, 7), rng.int(-7, 7), rng.nonZero(-7, 7)];
            const s = v.reduce((a, x) => a + x * x, 0);
            return {
              statement: `Find the length ‖v‖ of v = (${v.join(", ")}).`,
              answer: { kind: "number", value: Math.sqrt(s) },
              answerFormat: "exact, e.g. sqrt(29)",
              steps: [`v · v = ${v.map((x) => `${p(x)}²`).join(" + ")} = ${s}.`, "Take the square root."],
              solution: `‖v‖ = √${s}${Number.isInteger(Math.sqrt(s)) ? ` = ${Math.sqrt(s)}` : ""}.`,
              canonical: `sqrt(${s})`,
            };
          }
        ),
        ...level(
          3,
          "orthogonal",
          "Make It Orthogonal",
          ["Orthogonal means the dot product is zero.", "Write the dot product with the unknown and solve the linear equation."],
          (rng) => {
            const a = rng.nonZero(-6, 6);
            const b = rng.nonZero(-6, 6);
            const t = rng.nonZero(-3, 3);
            const v1 = -b * t;
            const k = a * t;
            return {
              statement: `For which k is u = (${a}, ${b}) orthogonal to v = (${v1}, k)?`,
              answer: { kind: "number", value: k },
              steps: [`u · v = ${a}·${p(v1)} + ${b}·k = ${a * v1} + ${b}k.`, "Set it to 0 and solve for k."],
              solution: `${a * v1} + ${b}k = 0 gives k = ${k}.`,
              canonical: String(k),
            };
          }
        ),
      ],
    },
    {
      id: "matrices",
      name: "Matrices as Transformations",
      description: "Matrix–vector and matrix–matrix products, and the determinant as signed area.",
      lab: { id: "linear-algebra", label: "Matrix Lab" },
      resources: [
        R.strang("Lectures 2–3, Elimination and multiplication"),
        R.threeBlue("Essence of linear algebra, ch. 3–6", "https://www.3blue1brown.com/topics/linear-algebra"),
        R.strangSC(),
      ],
      challenges: [
        ...level(
          1,
          "mat-vec",
          "Transform a Vector",
          ["Each output entry is a row of A dotted with x.", "Or: x₁·(column 1) + x₂·(column 2)."],
          (rng) => {
            const A = [
              [rng.int(-5, 5), rng.int(-5, 5)],
              [rng.int(-5, 5), rng.int(-5, 5)],
            ];
            const x = [rng.int(-5, 5), rng.int(-5, 5)];
            const y = A.map((row) => row[0] * x[0] + row[1] * x[1]);
            return {
              statement: `Compute A x for A = ${matrixStr(A)} and x = (${x.join(", ")}).`,
              answer: { kind: "vector", values: y },
              answerFormat: "two numbers, e.g. 3, -1",
              steps: [
                `Row 1 · x = ${A[0][0]}·${p(x[0])} + ${A[0][1]}·${p(x[1])}.`,
                `Row 2 · x = ${A[1][0]}·${p(x[0])} + ${A[1][1]}·${p(x[1])}.`,
              ],
              solution: `A x = (${y.join(", ")}).`,
              canonical: y.join(", "),
            };
          }
        ),
        ...level(
          2,
          "mat-mul",
          "Multiply Two Matrices",
          ["Entry (i, j) of AB is row i of A dotted with column j of B.", "Enter AB row by row: a, b, c, d."],
          (rng) => {
            const A = [
              [rng.int(-4, 4), rng.int(-4, 4)],
              [rng.int(-4, 4), rng.int(-4, 4)],
            ];
            const B = [
              [rng.int(-4, 4), rng.int(-4, 4)],
              [rng.int(-4, 4), rng.int(-4, 4)],
            ];
            const C = [0, 1].map((i) => [0, 1].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j]));
            return {
              statement: `Compute AB for A = ${matrixStr(A)} and B = ${matrixStr(B)}.`,
              answer: { kind: "vector", values: C.flat() },
              answerFormat: "4 entries row by row, e.g. 1, 0, 0, 1",
              steps: [
                `(1,1): ${A[0][0]}·${p(B[0][0])} + ${A[0][1]}·${p(B[1][0])}.`,
                `(1,2): ${A[0][0]}·${p(B[0][1])} + ${A[0][1]}·${p(B[1][1])}.`,
                "Same for row 2 of A.",
              ],
              solution: `AB = ${matrixStr(C)}.`,
              canonical: C.flat().join(", "),
            };
          }
        ),
        ...level(
          3,
          "det3",
          "3×3 Determinant",
          ["Expand along the first row with alternating signs + − +.", "Or use det(a,b,c,d,e,f,g,h,i) in the workspace to check."],
          (rng) => {
            const m = Array.from({ length: 9 }, () => rng.int(-4, 4));
            const [a, b, c, d, e, f, g, h, i] = m;
            const D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
            const M = [m.slice(0, 3), m.slice(3, 6), m.slice(6)];
            return {
              statement: `Compute det(A) for A = ${matrixStr(M)}.`,
              answer: { kind: "number", value: D },
              steps: [
                `a(ei − fh) = ${a}·(${e * i} − ${p(f * h)}) = ${a * (e * i - f * h)}.`,
                `−b(di − fg) = −${p(b)}·(${d * i} − ${p(f * g)}) = ${-b * (d * i - f * g)}.`,
                `c(dh − eg) = ${c}·(${d * h} − ${p(e * g)}) = ${c * (d * h - e * g)}.`,
                "Add the three terms.",
              ],
              solution: `det(A) = ${D}.`,
              canonical: String(D),
              starter: `det(${m.join(", ")})`,
            };
          }
        ),
      ],
    },
    {
      id: "systems",
      name: "Solving Ax = b",
      description: "Elimination, singular matrices, and when a system has no unique solution.",
      resources: [R.strang("Lectures 2, 7–8, Elimination; solving Ax = b"), R.strangSC()],
      challenges: [
        ...level(
          1,
          "solve-2x2",
          "Solve a 2×2 System",
          ["Eliminate one variable: scale one equation and subtract.", "Or x = A⁻¹b, with A⁻¹ = (1/det)·[[d, −b], [−c, a]]."],
          (rng) => {
            let A: number[][];
            do {
              A = [
                [rng.nonZero(-5, 5), rng.int(-5, 5)],
                [rng.int(-5, 5), rng.nonZero(-5, 5)],
              ];
            } while (A[0][0] * A[1][1] - A[0][1] * A[1][0] === 0);
            const x = [rng.int(-6, 6), rng.int(-6, 6)];
            const b = A.map((row) => row[0] * x[0] + row[1] * x[1]);
            const eq = (row: number[], rhs: number) =>
              `${row[0]}x ${row[1] < 0 ? "−" : "+"} ${Math.abs(row[1])}y = ${rhs}`;
            return {
              statement: `Solve the system\n  ${eq(A[0], b[0])}\n  ${eq(A[1], b[1])}\nEnter (x, y).`,
              answer: { kind: "vector", values: x },
              answerFormat: "x, y",
              steps: [
                `det = ${A[0][0]}·${p(A[1][1])} − ${p(A[0][1])}·${p(A[1][0])} = ${A[0][0] * A[1][1] - A[0][1] * A[1][0]} ≠ 0, so there is exactly one solution.`,
                "Multiply the equations so the x-coefficients match, then subtract to find y.",
                "Back-substitute to find x.",
              ],
              solution: `(x, y) = (${x.join(", ")}).`,
              canonical: x.join(", "),
            };
          }
        ),
        ...level(
          2,
          "singular",
          "Find the Singular Matrix",
          ["A matrix is singular exactly when its determinant is 0.", "Singular means the columns are parallel: one is a multiple of the other."],
          (rng) => {
            const a = rng.nonZero(-5, 5);
            const b = rng.nonZero(-6, 6);
            const m = rng.nonZero(-3, 3);
            const c = a * m;
            const k = b * m;
            return {
              statement: `For which k is A = [[${a}, ${b}], [${c}, k]] singular (not invertible)?`,
              answer: { kind: "number", value: k },
              steps: [`det(A) = ${a}k − ${p(b)}·${p(c)}.`, "Set det(A) = 0 and solve for k."],
              solution: `${a}k − ${b * c} = 0 gives k = ${k}: row 2 is ${m} × row 1.`,
              canonical: String(k),
            };
          }
        ),
      ],
    },
    {
      id: "eigen",
      name: "Eigenvalues & Eigenvectors",
      description: "Directions a matrix only stretches: the key to PCA, Markov chains and dynamics.",
      resources: [
        R.strang("Lectures 21–22, Eigenvalues and diagonalization"),
        R.threeBlue("Essence of linear algebra, ch. 14", "https://www.3blue1brown.com/lessons/eigenvalues"),
        R.mmlBook("Chapter 4, Matrix decompositions"),
      ],
      challenges: [
        ...level(
          1,
          "eigenvalues",
          "Eigenvalues of a 2×2",
          ["Solve det(A − λI) = 0.", "For a 2×2: λ² − (trace)λ + det = 0."],
          (rng) => {
            const [l1, l2] = rng.distinct(2, -5, 6);
            const T = l1 + l2;
            const D = l1 * l2;
            const a = rng.int(-4, 6);
            const d = T - a;
            const q = a * d - D;
            let b: number;
            let c: number;
            if (q === 0) {
              b = rng.nonZero(-4, 4);
              c = 0;
            } else {
              const divisors = [];
              for (let i = 1; i <= Math.abs(q); i++) if (q % i === 0) divisors.push(i, -i);
              b = rng.pick(divisors.filter((x) => Math.abs(x) <= 9).length ? divisors.filter((x) => Math.abs(x) <= 9) : divisors);
              c = q / b;
            }
            const A = [
              [a, b],
              [c, d],
            ];
            return {
              statement: `Find both eigenvalues of A = ${matrixStr(A)}.`,
              answer: { kind: "set", values: [l1, l2] },
              answerFormat: "both eigenvalues, comma-separated",
              steps: [
                `trace(A) = ${a} + ${p(d)} = ${T}; det(A) = ${a}·${p(d)} − ${p(b)}·${p(c)} = ${D}.`,
                `Characteristic polynomial: λ² − ${p(T)}λ + ${p(D)} = 0.`,
                "Factor it, or use the quadratic formula.",
              ],
              solution: `λ = ${l1} and λ = ${l2} (sum ${T} = trace, product ${D} = det).`,
              canonical: `${l1}, ${l2}`,
            };
          }
        ),
        ...level(
          2,
          "eigenvector",
          "Find an Eigenvector",
          ["Solve (A − λI)v = 0.", "With v = (1, y), the first row gives (a − λ) + b·y = 0."],
          (rng) => {
            const lam = rng.int(-4, 5);
            const b = rng.nonZero(-4, 4);
            const y = rng.nonZero(-3, 3);
            const d = rng.int(-4, 4);
            // Choose A so that A(1, y) = lam·(1, y).
            const a = lam - b * y;
            const c = (lam - d) * y;
            const A = [
              [a, b],
              [c, d],
            ];
            return {
              statement: `λ = ${lam} is an eigenvalue of A = ${matrixStr(A)}. Find y so that v = (1, y) is an eigenvector.`,
              answer: { kind: "number", value: y },
              steps: [`A − ${p(lam)}I has first row (${a - lam}, ${b}).`, `(${a - lam})·1 + ${p(b)}·y = 0. Solve for y.`],
              solution: `y = ${frac(lam - a, b)}. Check: A(1, ${y}) = (${a + b * y}, ${c + d * y}) = ${lam}·(1, ${y}).`,
              canonical: String(y),
            };
          }
        ),
      ],
    },
  ],
};
