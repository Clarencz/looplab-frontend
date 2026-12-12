import type { DojoDef } from "../types";
import { R, frac, level, p, poly, signed } from "./helpers";

const SPECIAL: Record<number, string> = {
  0: "0",
  0.5: "1/2",
  [Math.SQRT2 / 2]: "√2/2",
  [Math.sqrt(3) / 2]: "√3/2",
  1: "1",
};

function exactTrig(v: number): string {
  const rounded = Math.abs(v) < 1e-12 ? 0 : v;
  const key = Object.keys(SPECIAL).find((k) => Math.abs(Number(k) - Math.abs(rounded)) < 1e-9);
  if (key === undefined) return String(rounded);
  const body = SPECIAL[Number(key)];
  return rounded < 0 ? `-${body}` : body;
}

const QUADRANT = (deg: number) =>
  deg % 90 === 0 ? "on an axis" : deg < 90 ? "Quadrant I" : deg < 180 ? "Quadrant II" : deg < 270 ? "Quadrant III" : "Quadrant IV";

export const foundations: DojoDef = {
  id: "foundations",
  step: 1,
  name: "School Maths, Repaired",
  tagline: "Algebra 1 → Algebra 2 → Trigonometry → Precalculus",
  description:
    "If school maths is rusty, start here. If it isn't, solve the solo (X.1) levels as a placement test and move on. Nothing is locked.",
  track: "core",
  recommendedAfter: [],
  modules: [
    {
      id: "algebra-1",
      name: "Linear Equations & Lines",
      description: "Isolate a variable, read a slope off two points, and write the equation of a line.",
      resources: [
        R.khan("algebra", "Algebra 1"),
        R.mathIsFun("algebra/linear-equations.html", "Linear equations"),
        R.xaktly("Lines and slope"),
      ],
      challenges: [
        ...level(
          1,
          "solve-linear",
          "Solve for x",
          ["Undo the operations in reverse order: deal with the constant first.", "Whatever you do to one side, do to the other."],
          (rng) => {
            const x = rng.nonZero(-9, 9);
            const a = rng.nonZero(-9, 9) || 2;
            const b = rng.int(-20, 20);
            const c = a * x + b;
            return {
              statement: `Solve \`${a === 1 ? "" : a === -1 ? "-" : a}x ${signed(b)} = ${c}\` for x.`,
              givens: [`a = ${a}`, `b = ${b}`, `c = ${c}`],
              answer: { kind: "number", value: x },
              answerFormat: "a number, e.g. -4",
              steps: [
                `Subtract ${b} from both sides: ${a}x = ${c} - ${p(b)} = ${c - b}.`,
                `Divide both sides by ${a}.`,
                "Check: substitute your x back into the original equation.",
              ],
              solution: `${a}x = ${c - b}, so x = ${c - b} / ${a} = ${x}.`,
              canonical: String(x),
              starter: `(${c} - ${p(b)}) / ${a}`,
            };
          }
        ),
        ...level(
          2,
          "slope",
          "Slope Between Two Points",
          ["Slope is rise over run.", "Rise = y₂ − y₁, run = x₂ − x₁. Keep the order the same top and bottom."],
          (rng) => {
            const x1 = rng.int(-6, 6);
            const y1 = rng.int(-6, 6);
            const x2 = x1 + rng.nonZero(-6, 6);
            const y2 = y1 + rng.nonZero(-9, 9);
            const ans = frac(y2 - y1, x2 - x1);
            return {
              statement: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
              givens: [`P₁ = (${x1}, ${y1})`, `P₂ = (${x2}, ${y2})`],
              answer: { kind: "number", value: (y2 - y1) / (x2 - x1) },
              answerFormat: "exact, e.g. -3/4",
              steps: [
                `Rise: y₂ − y₁ = ${y2} − ${p(y1)} = ${y2 - y1}.`,
                `Run: x₂ − x₁ = ${x2} − ${p(x1)} = ${x2 - x1}.`,
                "Slope = rise / run. Simplify the fraction.",
              ],
              solution: `m = (${y2} − ${p(y1)}) / (${x2} − ${p(x1)}) = ${y2 - y1}/${x2 - x1} = ${ans}.`,
              canonical: ans,
              starter: `(${y2} - ${p(y1)}) / (${x2} - ${p(x1)})`,
            };
          }
        ),
        ...level(
          3,
          "line-equation",
          "Equation of a Line",
          ["Find the slope m first.", "Then use y = m x + b and substitute one point to find b."],
          (rng) => {
            const m = rng.nonZero(-5, 5);
            const b = rng.int(-9, 9);
            const x1 = rng.int(-4, 0);
            const x2 = rng.int(1, 5);
            const pt = (x: number) => `(${x}, ${m * x + b})`;
            const canonical = poly([m, b]);
            return {
              statement: `Write the equation of the line through ${pt(x1)} and ${pt(x2)} in the form \`y = mx + b\`. Enter the right-hand side.`,
              givens: [`P₁ = ${pt(x1)}`, `P₂ = ${pt(x2)}`],
              answer: { kind: "expression", expr: `${m}*x + ${p(b)}`, variables: ["x"] },
              answerFormat: "a formula in x, e.g. 2x - 3",
              steps: [
                `Slope: m = (${m * x2 + b} − ${p(m * x1 + b)}) / (${x2} − ${p(x1)}) = ${m}.`,
                `Substitute ${pt(x2)} into y = ${m}x + b and solve for b.`,
                "Enter m x + b with your numbers.",
              ],
              solution: `m = ${m}; ${m * x2 + b} = ${m}·${x2} + b gives b = ${b}. So y = ${canonical}.`,
              canonical,
            };
          }
        ),
      ],
    },
    {
      id: "algebra-2",
      name: "Quadratics, Exponents & Logs",
      description: "Factor quadratics, and use logarithms as the inverse of exponentiation.",
      resources: [
        R.khan("algebra2", "Algebra 2"),
        R.mathIsFun("algebra/quadratic-equation.html", "Quadratic equations"),
        R.mathIsFun("algebra/logarithms.html", "Logarithms"),
      ],
      challenges: [
        ...level(
          1,
          "quadratic-roots",
          "Roots of a Quadratic",
          [
            "Look for two numbers that multiply to the constant term and add to the x-coefficient.",
            "Or use the quadratic formula: x = (−b ± √(b² − 4ac)) / 2a.",
          ],
          (rng) => {
            const [r1, r2] = rng.distinct(2, -9, 9);
            const b = -(r1 + r2);
            const c = r1 * r2;
            const eq = poly([1, b, c]);
            return {
              statement: `Find both roots of \`${eq} = 0\`.`,
              givens: [`a = 1`, `b = ${b}`, `c = ${c}`],
              answer: { kind: "set", values: [r1, r2] },
              answerFormat: "both roots, comma-separated",
              steps: [
                `Find two numbers whose product is ${c} and whose sum is ${b}.`,
                "Write the quadratic as (x − r₁)(x − r₂) = 0.",
                "Each factor gives one root.",
              ],
              solution: `${eq} = (x ${signed(-r1)})(x ${signed(-r2)}), so x = ${r1} or x = ${r2}.`,
              canonical: `${r1}, ${r2}`,
              starter: `(${-b} + sqrt(${b}^2 - 4*${p(c)})) / 2`,
            };
          }
        ),
        ...level(
          2,
          "solve-exponential",
          "Solve an Exponential Equation",
          ["Ask: which power of the base gives this number?", "That question is exactly log_b(N) = ln(N) / ln(b)."],
          (rng) => {
            const base = rng.pick([2, 3, 5, 7]);
            const k = rng.int(2, base === 2 ? 10 : 5);
            const n = base ** k;
            const shift = rng.int(-4, 4);
            const x = k - shift;
            return {
              statement: `Solve \`${base}^(x ${signed(shift)}) = ${n}\` for x.`,
              givens: [`base = ${base}`, `N = ${n}`],
              answer: { kind: "number", value: x },
              steps: [
                `Take log base ${base} of both sides: x ${signed(shift)} = log_${base}(${n}).`,
                `log_${base}(${n}) = ln(${n}) / ln(${base}).`,
                `Then subtract ${shift}.`,
              ],
              solution: `${n} = ${base}^${k}, so x ${signed(shift)} = ${k} and x = ${x}.`,
              canonical: String(x),
              starter: `ln(${n}) / ln(${base})`,
            };
          }
        ),
        ...level(
          3,
          "log-laws",
          "Logarithm Laws",
          ["log(a·b) = log a + log b, and log(a / b) = log a − log b.", "log_b(b^k) = k."],
          (rng) => {
            const b = rng.pick([2, 3, 10]);
            const [i, j, k] = [rng.int(1, 4), rng.int(1, 4), rng.int(0, 3)];
            const [A, B, C] = [b ** i, b ** j, b ** k];
            const ans = i + j - k;
            return {
              statement: `Evaluate \`log_${b}(${A}) + log_${b}(${B}) − log_${b}(${C})\` without a calculator.`,
              answer: { kind: "number", value: ans },
              steps: [
                `Write each argument as a power of ${b}: ${A} = ${b}^${i}, ${B} = ${b}^${j}, ${C} = ${b}^${k}.`,
                `log_${b}(${b}^n) = n for each term.`,
                "Add and subtract the exponents.",
              ],
              solution: `${i} + ${j} − ${k} = ${ans}.`,
              canonical: String(ans),
            };
          }
        ),
      ],
    },
    {
      id: "trigonometry",
      name: "Trigonometry & the Unit Circle",
      description: "Sine and cosine as coordinates on the unit circle; radians as arc length.",
      lab: { id: "trigonometry", label: "Unit Circle Lab" },
      resources: [
        R.khan("trigonometry", "Trigonometry"),
        R.mathIsFun("geometry/unit-circle.html", "The unit circle"),
      ],
      challenges: [
        ...level(
          1,
          "degrees-radians",
          "Degrees to Radians",
          ["A full turn is 360° = 2π radians.", "Multiply degrees by π/180."],
          (rng) => {
            const deg = rng.pick([30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
            const ans = frac(deg, 180);
            return {
              statement: `Convert ${deg}° to radians. Give an exact answer in terms of pi.`,
              answer: { kind: "number", value: (deg * Math.PI) / 180 },
              answerFormat: "e.g. 3pi/4",
              steps: ["180° = π radians.", `So ${deg}° = ${deg} · π/180.`, "Simplify the fraction in front of π."],
              solution: `${deg}° × π/180 = (${ans})·π.`,
              canonical: `(${ans})*pi`,
            };
          }
        ),
        ...level(
          2,
          "unit-circle",
          "Read the Unit Circle",
          [
            "cos θ is the x-coordinate and sin θ the y-coordinate of the point at angle θ.",
            "Find the reference angle in Quadrant I, then fix the sign by quadrant.",
          ],
          (rng) => {
            const deg = rng.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330, 90, 180, 270]);
            const fn = rng.pick(["sin", "cos"] as const);
            const rad = (deg * Math.PI) / 180;
            const v = fn === "sin" ? Math.sin(rad) : Math.cos(rad);
            const exact = exactTrig(v);
            const ref = deg % 180 === 0 ? 0 : Math.min(deg % 180, 180 - (deg % 180));
            return {
              statement: `What is \`${fn}(${deg}°)\`? Give the exact value.`,
              answer: { kind: "number", value: v },
              answerFormat: "exact, e.g. -√3/2 or -sqrt(3)/2",
              steps: [
                `${deg}° is ${QUADRANT(deg)}.`,
                deg % 90 === 0 ? "On an axis the point is (±1, 0) or (0, ±1)." : `The reference angle is ${ref}°.`,
                `${fn === "sin" ? "sin is the y-coordinate" : "cos is the x-coordinate"}: choose its sign for that position.`,
              ],
              solution: `${fn}(${deg}°) = ${exact}.`,
              canonical: exact,
              starter: `${fn}(${deg} * pi / 180)`,
            };
          }
        ),
        ...level(
          3,
          "pythagoras",
          "Right Triangles",
          ["a² + b² = c² where c is the hypotenuse.", "Pythagorean triples like 3-4-5 and 5-12-13 scale."],
          (rng) => {
            const [a0, b0, c0] = rng.pick([
              [3, 4, 5],
              [5, 12, 13],
              [8, 15, 17],
              [7, 24, 25],
            ]);
            const k = rng.int(1, 4);
            const [a, b, c] = [a0 * k, b0 * k, c0 * k];
            const askLeg = rng.next() < 0.5;
            return askLeg
              ? {
                  statement: `A right triangle has hypotenuse ${c} and one leg ${a}. How long is the other leg?`,
                  answer: { kind: "number", value: b },
                  steps: [`b² = c² − a² = ${c * c} − ${a * a}.`, "Take the square root."],
                  solution: `b = √(${c * c - a * a}) = ${b}.`,
                  canonical: String(b),
                  starter: `sqrt(${c}^2 - ${a}^2)`,
                }
              : {
                  statement: `A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`,
                  answer: { kind: "number", value: c },
                  steps: [`c² = ${a}² + ${b}² = ${a * a + b * b}.`, "Take the square root."],
                  solution: `c = √${a * a + b * b} = ${c}.`,
                  canonical: String(c),
                  starter: `sqrt(${a}^2 + ${b}^2)`,
                };
          }
        ),
      ],
    },
    {
      id: "precalculus",
      name: "Functions & Sequences",
      description: "Composition, inverse functions and series: the language calculus is written in.",
      resources: [R.khan("precalculus", "Precalculus"), R.mathIsFun("sets/function-composition.html", "Composition of functions")],
      challenges: [
        ...level(
          1,
          "composition",
          "Compose Two Functions",
          ["f(g(x)) means: compute g first, then feed the result into f.", "Work from the inside out."],
          (rng) => {
            const a = rng.nonZero(-4, 4);
            const b = rng.int(-6, 6);
            const c = rng.int(-5, 5);
            const k = rng.int(-3, 3);
            const g = k * k + c;
            const ans = a * g + b;
            return {
              statement: `Let \`f(x) = ${poly([a, b])}\` and \`g(x) = ${poly([1, 0, c])}\`. Compute \`f(g(${k}))\`.`,
              answer: { kind: "number", value: ans },
              steps: [`g(${k}) = ${p(k)}² ${signed(c)} = ${g}.`, `f(${g}) = ${a}·${p(g)} ${signed(b)}.`],
              solution: `g(${k}) = ${g}, f(${g}) = ${ans}.`,
              canonical: String(ans),
            };
          }
        ),
        ...level(
          2,
          "inverse",
          "Invert a Function",
          ["Write y = f(x) and solve for x in terms of y.", "Then rename y to x."],
          (rng) => {
            const a = rng.nonZero(-6, 6);
            const b = rng.int(-9, 9);
            return {
              statement: `Find the inverse of \`f(x) = ${poly([a, b])}\`. Enter f⁻¹(x).`,
              answer: { kind: "expression", expr: `(x - ${p(b)}) / ${p(a)}`, variables: ["x"] },
              answerFormat: "a formula in x",
              steps: [`y = ${a}x ${signed(b)}.`, `y ${signed(-b)} = ${a}x.`, `x = (y ${signed(-b)}) / ${a}. Swap the names.`],
              solution: `f⁻¹(x) = (x ${signed(-b)}) / ${a}.`,
              canonical: `(x - ${p(b)})/${p(a)}`,
            };
          }
        ),
        ...level(
          3,
          "arithmetic-series",
          "Sum an Arithmetic Series",
          ["Pair the first term with the last, the second with the second-to-last…", "Sum = n · (first + last) / 2."],
          (rng) => {
            const a = rng.int(-5, 12);
            const d = rng.nonZero(-3, 7);
            const n = rng.int(8, 40);
            const last = a + (n - 1) * d;
            const sum = (n * (a + last)) / 2;
            return {
              statement: `Sum the first ${n} terms of the arithmetic sequence ${a}, ${a + d}, ${a + 2 * d}, …`,
              givens: [`a₁ = ${a}`, `d = ${d}`, `n = ${n}`],
              answer: { kind: "number", value: sum },
              steps: [`Last term: a₁ + (n − 1)d = ${a} + ${n - 1}·${p(d)} = ${last}.`, `Sum = ${n} · (${a} + ${p(last)}) / 2.`],
              solution: `S = ${n}(${a} + ${p(last)})/2 = ${sum}.`,
              canonical: String(sum),
              starter: `${n} * (${a} + ${p(last)}) / 2`,
            };
          }
        ),
      ],
    },
  ],
};
