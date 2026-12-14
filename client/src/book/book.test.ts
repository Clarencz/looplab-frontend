import { describe, expect, it } from "vitest";
import type { Exercise } from "@/learn/types";
import { VISUALS } from "@/learn/visuals";
import { texts } from "@/learn/blockText";
import { checkExercise, formProblem, parseComplex, parseIntervals } from "./check";
import { BOOKS, LESSONS, SECTIONS, exercisesOf, findSectionByCode, sectionById } from "./library";
import { expandBinomials, factorPairs, largestSquareFactor, standardForm } from "./visuals/ch1";
import { RELATIONS, PIECEWISE, absEquation, avgRate, piecewiseAt, transformText } from "./visuals/ch3";
import { DATASETS, SCENARIOS, constantDifferences, leastSquares, sse } from "./visuals/ch4";
import { HUNTS, negateX, polyEval, polyText, rationalCandidates, signChanges, synth } from "./visuals/ch5";
import { EXP_DATA, compound, fitExponential, fitLogarithmic, logb } from "./visuals/ch6";
import { coterminal, piText, quadrant, referenceAngle } from "./visuals/ch7";
import { trigAsymptotes } from "./visuals/ch8";
import { looksIdentical, solveTrig } from "./visuals/ch9";
import { complexRoots, triangle } from "./visuals/ch10";
import { SYSTEMS, det, inverse2, matMul, rowReduce } from "./visuals/ch11";
import { classifyConic, rotationAngle } from "./visuals/ch12";
import { EVENTS, SEQS, nCr, nPr, pascalRow, terms } from "./visuals/ch13";
import { crossover } from "./visuals/ca1-1";
import { PROBES, largestDelta, riemann } from "./visuals/ca1-2";
import { DFUNCS, IMPLICIT, MOTIONS, deriv } from "./visuals/ca1-3";
import { NEWTONS, newton, rootsOn } from "./visuals/ca1-4";
import { simpson } from "./visuals/ca1-5";
import { chordLength } from "./visuals/ca1-6";
import { COVERS, PARTS, RULEFUNCS, TABLE, midpointRule, partsAreas, simpsonRule, spikeArea, tailArea, trapezoidRule, trigStrategy } from "./visuals/ca2-3";
import { LINEARS, ODES, coolTime, cooling, euler, logistic, residual, rk4 } from "./visuals/ca2-4";
import { ALTS, COMPARES, RATIOS, SEQS as LIMIT_SEQS, partialSums, pSeriesSum, settleIndex } from "./visuals/ca2-5";
import { absSolution, linear, lineThrough, quadRoots, radicalCandidates } from "./visuals/ch2";

function canonical(ex: Exercise): string {
  if (ex.canonical) return ex.canonical;
  switch (ex.answer.kind) {
    case "number":
      return String(ex.answer.value);
    case "expression":
      return ex.answer.expr;
    case "set":
    case "vector":
      return ex.answer.values.join(", ");
    case "choice":
      return String(ex.answer.correct);
    default:
      throw new Error(`no canonical answer for ${ex.id}`);
  }
}

describe("library", () => {
  it("has unique section ids and codes, and every lesson belongs to a listed section", () => {
    const ids = SECTIONS.map((r) => r.section.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(SECTIONS.map((r) => r.section.code)).size).toBe(ids.length);
    for (const id of Object.keys(LESSONS)) expect(sectionById(id), id).toBeDefined();
  });

  it("numbers chapters 1..n in every book", () => {
    for (const b of BOOKS) expect(b.chapters.map((c) => c.n), b.id).toEqual(b.chapters.map((_, i) => i + 1));
  });

  it("finds sections by code", () => {
    expect(findSectionByCode("1.3")?.section.id).toBe("at-1-3");
    expect(findSectionByCode("AT 1.5")?.section.id).toBe("at-1-5");
    expect(findSectionByCode("at1.6")?.section.id).toBe("at-1-6");
    expect(findSectionByCode("2.4")?.section.id).toBe("at-2-4");
    expect(findSectionByCode("CA1 1.5")?.section.id).toBe("calc1-1-5");
    expect(findSectionByCode("calc1 1.2")?.section.id).toBe("calc1-1-2");
    expect(findSectionByCode("mml 1.1")).toBeUndefined();
  });
});

describe("book lessons", () => {
  const entries = Object.entries(LESSONS);

  it("open with a question and include an instrument, a prediction and exercises", () => {
    for (const [id, l] of entries) {
      const kinds = l.blocks.map((b) => b.t);
      expect(kinds[0], id).toBe("wonder");
      expect(kinds, id).toContain("visual");
      expect(kinds, id).toContain("predict");
      expect(exercisesOf(id).length, id).toBeGreaterThanOrEqual(5);
    }
  });

  it("evidence every learning objective with a heading and at least one exercise", () => {
    for (const [id, l] of entries) {
      const objectives = sectionById(id)!.section.objectives;
      const heads = new Set(l.blocks.flatMap((b) => (b.t === "h" && b.obj ? [b.obj] : [])));
      const exObjs = new Set(exercisesOf(id).map((e) => e.obj));
      objectives.forEach((_, i) => {
        expect(heads.has(i + 1), `${id} heading for obj ${i + 1}`).toBe(true);
        expect(exObjs.has(i + 1), `${id} exercise for obj ${i + 1}`).toBe(true);
      });
      for (const o of Array.from(exObjs)) expect(o, id).toBeLessThanOrEqual(objectives.length);
    }
  });

  it("uses registered instruments, valid predictions, unique ids and defined colours", () => {
    const ids = new Set<string>();
    for (const [id, l] of entries) {
      const palette = l.palette ?? {};
      for (const b of l.blocks) {
        if (b.t === "visual") expect(VISUALS[b.v], `${id}: ${b.v}`).toBeDefined();
        if (b.t === "predict" || b.t === "exercise") {
          expect(ids.has(b.id), b.id).toBe(false);
          ids.add(b.id);
        }
        if (b.t === "predict") expect(b.answer).toBeLessThan(b.options.length);
        if (b.t === "formula") for (const p of b.parts) if (Array.isArray(p)) expect(palette[p[1]], `${id} formula ${p[1]}`).toBeDefined();
        for (const t of texts(b)) for (const m of Array.from(t.matchAll(/\{\{([^}=|][^}|]*)\|[^}]*\}\}/g))) expect(palette[m[1]], `${id}: ${m[1]}`).toBeDefined();
      }
    }
  });

  it("accepts every exercise's correct answer", () => {
    for (const [id] of entries)
      for (const ex of exercisesOf(id)) expect(checkExercise(ex, canonical(ex)), `${ex.id}: ${canonical(ex)}`).toEqual({ correct: true });
  });

  it("refuses the question typed back when a form is asked for", () => {
    const ex = (id: string) => entries.flatMap(([s]) => exercisesOf(s)).find((e) => e.id === id)!;
    const refused = (id: string, raw: string) => expect(checkExercise(ex(id), raw).correct, `${id} ← ${raw}`).toBe(false);
    refused("at11-e9", "5(x + 3) − 2(4x − 1)");
    refused("at14-e4", "(3x − 1)(x + 5)");
    refused("at15-e2", "x² − 2x − 24");
    refused("at15-e5", "x^2+10x+25");
    refused("at13-e2", "√48");
    refused("at13-e2", "2√12");
    refused("at13-e5", "6/√3");
    refused("at12-e6", "(3x²)² · x⁻³");
    refused("at16-e1", "(x² − 9)/(x² + x − 6)");
    refused("at16-e4", "1/x + 2/(x + 1)");
    // …while equivalent answers in the right form pass.
    expect(checkExercise(ex("at15-e2"), "(x+4)(x-6)").correct).toBe(true);
    expect(checkExercise(ex("at13-e2"), "4sqrt(3)").correct).toBe(true);
    expect(checkExercise(ex("at16-e4"), "(3x+1)/(x^2+x)").correct).toBe(true);
    refused("at24-e1", "(3 + 2i) + (5 − 6i)");
    refused("at24-e4", "(2 + 3i)(4 − i)");
    refused("at24-e6", "(7 + i)/(1 − i)");
    refused("at24-e7", "i^35");
    refused("at26-e5", "1, 6");
    refused("at22-e4", "0");
    refused("at31-e4", "(a+1)^2+1");
    refused("at34-e4", "(2x+1)^2");
    expect(checkExercise(ex("at35-e10"), "-2|x+1|+3").correct).toBe(true);
    expect(checkExercise(ex("at37-e6"), "∛(x+4)").correct).toBe(true);
    expect(checkExercise(ex("at37-e6"), "(x+4)^(1/3)").correct).toBe(true);
    expect(checkExercise(ex("at37-e5"), "y = (x-5)/2").correct).toBe(true);
    refused("at51-e3", "x² − 4x + 7");
    refused("at63-e3", "log_3(81)");
    refused("at72-e3", "sin(pi/3)");
    refused("at83-e3", "sin^-1(1/2)");
    expect(checkExercise(ex("ca125-e2"), "ε/4").correct).toBe(true);
    expect(checkExercise(ex("ca1410-e4"), "x^4 - x^2 + x + 7").correct).toBe(true);
    refused("ca1410-e5", "x^2 + x");
    refused("at91-e1", "tan(x)cos(x)");
    expect(checkExercise(ex("at103-e4"), "3/sin(θ)").correct).toBe(true);
    expect(checkExercise(ex("at103-e4"), "3csc(theta)").correct).toBe(true);
    refused("at94-e4", "sin(5x) + sin(x)");
    expect(checkExercise(ex("at91-e5"), "sin(x)/cos(x)").correct).toBe(true);
    expect(checkExercise(ex("at83-e6"), "arcsin(0.3)").correct).toBe(true);
    expect(checkExercise(ex("at74-e10"), "cot(40pi/180)").correct).toBe(true);
    refused("at65-e4", "ln(x^2y/z)");
    refused("at65-e5", "3log(x) - log(y)");
    expect(checkExercise(ex("at62-e6"), "-2^x + 4").correct).toBe(true);
    expect(checkExercise(ex("at65-e6"), "log_5(30)").correct).toBe(true);
    refused("at54-e3", "(x^3-7x-6)/(x-3)");
    expect(checkExercise(ex("at55-e6"), "2x^3 - 4x^2 - 10x + 12").correct).toBe(true);
    expect(checkExercise(ex("at57-e2"), "∛((5-x)/2)").correct).toBe(true);
    expect(checkExercise(ex("at24-e4"), "10i + 11").correct).toBe(true);
    expect(checkExercise(ex("at27-e3"), "[3, ∞) ∪ (−∞, 0)").correct).toBe(true);
    expect(checkExercise(ex("at27-e1"), "x >= -2").correct).toBe(false);
  });
});

describe("answer forms", () => {
  it("tells expanded from factored", () => {
    expect(formProblem("expanded", "2x^2-5x-12")).toBeNull();
    expect(formProblem("expanded", "(2x+3)(x-4)")).not.toBeNull();
    expect(formProblem("factored", "3x(x+2)")).toBeNull();
    expect(formProblem("factored", "(x+5)^2")).toBeNull();
    expect(formProblem("factored", "(x^2+5x+6)")).not.toBeNull();
  });
  it("knows simplest radical form", () => {
    expect(formProblem("radical", "6√2")).toBeNull();
    expect(formProblem("radical", "√72")).not.toBeNull();
    expect(formProblem("radical", "√9")).not.toBeNull();
    expect(formProblem("radical", "8.485")).not.toBeNull();
  });
});

describe("complex and interval answers", () => {
  it("reads a + bi", () => {
    expect(parseComplex("3 - 2i")).toEqual({ re: 3, im: -2 });
    expect(parseComplex("−i")).toEqual({ re: 0, im: -1 });
    expect(parseComplex("4i")).toEqual({ re: 0, im: 4 });
    expect(parseComplex("z = 5")).toEqual({ re: 5, im: 0 });
    expect(() => parseComplex("2 + i^2")).toThrow(/a \+ bi/);
    expect(() => parseComplex("√(-4)")).toThrow(/using i/);
  });
  it("reads interval notation and explains bracket mistakes", () => {
    expect(parseIntervals("(-inf, 3] U [5, ∞)")).toEqual([
      { lo: -Infinity, hi: 3, loClosed: false, hiClosed: true },
      { lo: 5, hi: Infinity, loClosed: true, hiClosed: false },
    ]);
    expect(() => parseIntervals("[-2, inf]")).toThrow(/round bracket/);
    expect(() => parseIntervals("(5, 1)")).toThrow(/smaller/);
    const ex = exercisesOf("at-2-7").find((e) => e.id === "at27-e2")!;
    expect(checkExercise(ex, "[-1, 4]").feedback).toMatch(/included/);
    expect(checkExercise(ex, "(-1, 5]").feedback).toMatch(/endpoints/);
  });
});

describe("instrument maths", () => {
  it("writes lines and solves quadratics", () => {
    expect(lineThrough(1, 2, 3, 8).text).toBe("y = 3x − 1");
    expect(lineThrough(2, 0, 2, 5).text).toBe("x = 2");
    expect(linear(-1, 0)).toBe("−x");
    expect(linear(0, 4)).toBe("4");
    expect(quadRoots(1, -2, -3)).toEqual([-1, 3]);
    expect(quadRoots(1, 2, 1)).toEqual([-1]);
    expect(quadRoots(1, 0, 4)).toEqual([]);
  });
  it("runs the line tests, piecewise rules and transformations", () => {
    const circle = RELATIONS.find((r) => r.name.startsWith("x² + y²"))!;
    expect(circle.ys(0)).toHaveLength(2);
    expect(circle.ys(3)).toHaveLength(1);
    const sq = RELATIONS[0];
    expect(sq.xs(4)).toEqual([-2, 2]);
    const three = PIECEWISE[0].pieces;
    expect(piecewiseAt(three, -3).y).toBe(-1);
    expect(piecewiseAt(three, 2)).toEqual({ y: 4, k: 1 });
    expect(piecewiseAt(three, 5).y).toBe(1);
    expect(Number.isNaN(piecewiseAt(PIECEWISE[1].pieces, -1).y)).toBe(true);
    expect(avgRate((x) => x * x, 1, 4)).toBe(5);
    expect(absEquation(2, 1, -2, 4)).toEqual([-2, 4]);
    expect(absEquation(1, 1, 0, 0)).toEqual([1]);
    expect(absEquation(-1, 0, 4, 5)).toEqual([]);
    expect(transformText("x²", -2, 1, -1, 3)).toBe("−2(x + 1)² + 3");
    expect(transformText("√x", 1, 1, 0, 0)).toBe("√x");
    expect(transformText("|x|", 1, 2, 1, 0)).toBe("|2(x − 1)|");
  });
  it("fits least-squares lines and builds exact models", () => {
    const fit = leastSquares([[1, 2], [2, 4], [3, 5], [4, 4], [5, 6]]);
    expect(fit.m).toBeCloseTo(0.8);
    expect(fit.b).toBeCloseTo(1.8);
    expect(leastSquares([[0, 1], [1, 3], [2, 5]]).r).toBeCloseTo(1);
    // No line beats least squares on any dataset.
    for (const d of DATASETS) {
      const f = leastSquares(d.pts);
      for (const [dm, db] of [[0.01, 0], [-0.01, 0], [0, 0.5], [0, -0.5]]) expect(sse(d.pts, f.m + dm, f.b + db)).toBeGreaterThan(sse(d.pts, f.m, f.b));
    }
    expect(Math.abs(leastSquares(DATASETS[2].pts).r)).toBeLessThan(0.3);
    // Each model-builder scenario is exactly linear, so a perfect fit exists.
    for (const s of SCENARIOS) expect(sse(s.data, leastSquares(s.data).m, leastSquares(s.data).b)).toBeLessThan(1e-9);
    expect(constantDifferences([2, 5, 8, 11])).toBe(true);
    expect(constantDifferences([1, 3, 9, 27])).toBe(false);
  });
  it("divides, evaluates and hunts zeros of polynomials", () => {
    expect(polyText([2, -3, 0, 5])).toBe("2x³ − 3x² + 5");
    expect(polyText([-1, 0, 1])).toBe("−x² + 1");
    expect(synth([1, 0, -7, -6], 3)).toEqual({ row: [1, 3, 2, 0], quotient: [1, 3, 2], remainder: 0 });
    expect(synth([2, 0, 1, -4], -1).remainder).toBe(polyEval([2, 0, 1, -4], -1));
    expect(rationalCandidates([2, 1, -7, -6])).toHaveLength(12);
    expect(signChanges([1, -3, 2, -1, 5])).toBe(4);
    expect(signChanges(negateX([1, -3, 2, -1, 5]))).toBe(0);
    // Every hunt preset has at least one rational zero among its candidates.
    for (const h of HUNTS) expect(rationalCandidates(h).some((c) => Math.abs(polyEval(h, c)) < 1e-9)).toBe(true);
  });
  it("compounds interest and fits exponential and log models", () => {
    expect(compound(1000, 1, 1, 1)).toBeCloseTo(2000);
    expect(compound(1000, 1, Infinity, 1)).toBeCloseTo(1000 * Math.E);
    expect(compound(1000, 1, 1e6, 1)).toBeLessThan(compound(1000, 1, Infinity, 1));
    expect(logb(2, 32)).toBeCloseTo(5);
    const e = fitExponential([[0, 5], [1, 7.5], [2, 11.25]]);
    expect(e.a).toBeCloseTo(5);
    expect(e.b).toBeCloseTo(1.5);
    const l = fitLogarithmic([[1, 20], [Math.E, 32], [Math.E ** 2, 44]]);
    expect(l.a).toBeCloseTo(20);
    expect(l.b).toBeCloseTo(12);
    expect(fitExponential(EXP_DATA[0].pts).r).toBeGreaterThan(0.99);
    expect(fitLogarithmic(EXP_DATA[1].pts).r).toBeGreaterThan(0.99);
  });
  it("measures angles", () => {
    expect(piText((5 * Math.PI) / 6)).toBe("5π/6");
    expect(piText(Math.PI)).toBe("π");
    expect(piText(-Math.PI / 3)).toBe("−π/3");
    expect(coterminal(800)).toBe(80);
    expect(coterminal(-60)).toBe(300);
    expect([30, 150, 210, 330].map(referenceAngle)).toEqual([30, 30, 30, 30]);
    expect([45, 135, 225, 315, 90].map(quadrant)).toEqual([1, 2, 3, 4, 0]);
  });
  it("places trig asymptotes", () => {
    expect(trigAsymptotes("tan", 1, -Math.PI, Math.PI).map((x) => +x.toFixed(6))).toEqual([-Math.PI / 2, Math.PI / 2].map((x) => +x.toFixed(6)));
    expect(trigAsymptotes("cot", 1, -0.1, 4).map((x) => +x.toFixed(6))).toEqual([0, +Math.PI.toFixed(6)]);
    expect(trigAsymptotes("sec", 2, 0, Math.PI)).toHaveLength(2);
  });
  it("tells identities apart and solves trig equations", () => {
    expect(looksIdentical((x) => Math.sin(2 * x), (x) => 2 * Math.sin(x) * Math.cos(x))).toBe(true);
    expect(looksIdentical((x) => Math.sin(2 * x), (x) => 2 * Math.sin(x))).toBe(false);
    const near = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
    expect(near(solveTrig("sin", 1, 0.5), [Math.PI / 6, (5 * Math.PI) / 6])).toBe(true);
    expect(near(solveTrig("tan", 1, -1), [(3 * Math.PI) / 4, (7 * Math.PI) / 4])).toBe(true);
    expect(solveTrig("sin", 2, Math.sqrt(3) / 2)).toHaveLength(4);
    expect(solveTrig("cos", 1, 2)).toEqual([]);
    expect(near(solveTrig("cos", 1, 1), [0])).toBe(true);
  });
  it("solves triangles and finds complex roots", () => {
    const t = triangle([0, 0], [4, 0], [0, 3]);
    expect(t.c).toBeCloseTo(4);
    expect((t.A * 180) / Math.PI).toBeCloseTo(90);
    expect(t.area).toBeCloseTo(6);
    expect(t.heron).toBeCloseTo(6);
    expect(t.a / Math.sin(t.A)).toBeCloseTo(t.b / Math.sin(t.B));
    const r = complexRoots(8, 0, 3);
    expect(r).toHaveLength(3);
    for (const [x, y] of r) {
      // (x + iy)³ = 8
      const re = x ** 3 - 3 * x * y * y;
      const im = 3 * x * x * y - y ** 3;
      expect(re).toBeCloseTo(8);
      expect(im).toBeCloseTo(0);
    }
  });
  it("multiplies, inverts and row-reduces matrices", () => {
    expect(matMul([[1, 2], [3, 4]], [[2, 0], [1, 1]])).toEqual([[4, 2], [10, 4]]);
    expect(det([[1, 2, 3], [0, 1, 4], [5, 6, 0]])).toBe(1);
    expect(det([[1, 1, 1], [2, -1, 1], [1, 2, -1]])).toBe(7);
    expect(inverse2([[2, 1], [5, 3]])).toEqual([[3, -1], [-5, 2]]);
    expect(inverse2([[2, 4], [1, 2]])).toBeNull();
    const kinds = SYSTEMS.map((s) => rowReduce(s.aug).kind);
    expect(kinds).toEqual(["unique", "none", "infinite", "unique"]);
    const last = rowReduce(SYSTEMS[0].aug).steps.at(-1)!.M;
    expect(last.map((r) => +r[3].toFixed(9))).toEqual([1, 2, 3]);
  });
  it("classifies and rotates conics", () => {
    expect(classifyConic(4, 0, 9)).toBe("ellipse");
    expect(classifyConic(1, 0, 1)).toBe("circle");
    expect(classifyConic(1, 0, -4)).toBe("hyperbola");
    expect(classifyConic(0, 1, 0)).toBe("hyperbola");
    expect(classifyConic(1, 2, 1)).toBe("parabola");
    expect((rotationAngle(1, 2 * Math.sqrt(3), 3) * 180) / Math.PI).toBeCloseTo(60);
    expect((rotationAngle(1, 1, 1) * 180) / Math.PI).toBeCloseTo(45);
  });
  it("counts, sequences and dice", () => {
    expect(nPr(8, 3)).toBe(336);
    expect(nCr(10, 4)).toBe(210);
    expect(pascalRow(5)).toEqual([1, 5, 10, 10, 5, 1]);
    expect(terms(SEQS[4].rule, 8)).toEqual([1, 1, 2, 3, 5, 8, 13, 21]);
    expect(terms(SEQS[3].rule, 4)).toEqual([2, 5, 14, 41]);
    const count = (name: string) => {
      const e = EVENTS.find((x) => x.name === name)!;
      let c = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (e.test(a, b)) c++;
      return c;
    };
    expect(count("sum = 7")).toBe(6);
    expect(count("even sum or sum > 9")).toBe(20);
    expect(count("at least one 6") + count("no 6 at all")).toBe(36);
  });
  it("sums rectangles, probes limits and finds deltas", () => {
    expect(riemann((x) => x * x, 0, 2, 4, "left")).toBeCloseTo(1.75);
    expect(riemann((x) => x * x, 0, 2, 2000, "mid")).toBeCloseTo(8 / 3, 5);
    expect(largestDelta((x) => 3 * x - 1, 2, 5, 0.3)).toBeCloseTo(0.1, 2);
    const sinc = PROBES[0];
    expect(sinc.f(1e-4)).toBeCloseTo(1, 6);
    const jump = PROBES[2];
    expect(jump.f(-1e-6)).toBe(-1);
    expect(jump.f(1e-6)).toBe(1);
  });
  it("keeps every derivative instrument consistent with numerical differentiation", () => {
    for (const q of DFUNCS.slice(0, 4)) for (const x of [-1.3, 0.4, 1.1]) expect(q.d(x)).toBeCloseTo(deriv(q.f, x), 5);
    for (const m of MOTIONS) for (const t of [0.3, 1.7]) {
      expect(m.v(t)).toBeCloseTo(deriv(m.s, t), 4);
      expect(m.a(t)).toBeCloseTo(deriv(m.v, t), 4);
    }
    // Implicit slopes agree with the parametrised curves' dy/dx.
    for (const c of IMPLICIT) for (const t of [0.7, 1.9]) {
      const [x, y] = c.p(t);
      const [dx, dy] = [deriv((u) => c.p(u)[0], t), deriv((u) => c.p(u)[1], t)];
      expect(c.slope(x, y)).toBeCloseTo(dy / dx, 3);
    }
  });
  it("finds roots and runs Newton's method", () => {
    expect(rootsOn((x) => 3 * x * x - 6 * x, -1, 3).map((r) => +r.toFixed(6))).toEqual([0, 2]);
    const xs = newton(NEWTONS[0].f, NEWTONS[0].df, 1, 4);
    expect(xs[1]).toBe(1.5);
    expect(xs[4]).toBeCloseTo(Math.SQRT2, 10);
    const cyc = newton(NEWTONS[2].f, NEWTONS[2].df, 0, 4);
    expect(cyc).toEqual([0, 1, 0, 1, 0]);
  });
  it("integrates numerically", () => {
    expect(simpson((x) => x * x, 0, 3)).toBeCloseTo(9, 10);
    expect(simpson(Math.sin, 0, Math.PI)).toBeCloseTo(2, 8);
    expect(simpson((t) => 1 / t, 1, Math.E)).toBeCloseTo(1, 8);
    expect(simpson((t) => 1 / (1 + t * t), 0, 1)).toBeCloseTo(Math.PI / 4, 8);
    expect(simpson((t) => Math.abs(t * t - 4 * t + 3), 0, 4, 4000)).toBeCloseTo(4, 3);
  });
  it("approximates arc length by chords", () => {
    expect(chordLength((x) => 2 * x, 0, 3, 1)).toBeCloseTo(3 * Math.sqrt(5), 10);
    expect(chordLength((x) => (2 / 3) * x ** 1.5, 0, 3, 2000)).toBeCloseTo(14 / 3, 5);
  });
  it("finds where exponentials overtake powers", () => {
    expect(crossover(2, 10)).toBe(59);
    expect(crossover(2, 4)).toBe(17);
  });
  it("finds extraneous roots and absolute-value solution sets", () => {
    expect(radicalCandidates(3, 3)).toEqual([
      { x: 1, keep: false },
      { x: 6, keep: true },
    ]);
    expect(absSolution(1, 4, "<")).toBe("(−3, 5)");
    expect(absSolution(0, 2, "≥")).toBe("(−∞, −2] ∪ [2, ∞)");
    expect(absSolution(0, -1, "<")).toMatch(/no solution/);
  });
  it("writes numbers out in standard form", () => {
    expect(standardForm(1.7, 0).text).toBe("1.7");
    expect(standardForm(4.2, -5).text).toBe("0.000042");
    expect(standardForm(3, 8).text).toBe("300,000,000");
    expect(standardForm(9.5, 3).text).toBe("9,500");
  });
  it("finds the largest square factor", () => {
    expect(largestSquareFactor(72)).toBe(6);
    expect(largestSquareFactor(48)).toBe(4);
    expect(largestSquareFactor(30)).toBe(1);
    expect(largestSquareFactor(144)).toBe(12);
  });
  it("lists factor pairs and expands binomials", () => {
    expect(factorPairs(-12).every(([p, q]) => p * q === -12)).toBe(true);
    expect(factorPairs(-12).some(([p, q]) => p + q === -1)).toBe(true);
    expect(factorPairs(8).some(([p, q]) => p + q === 5)).toBe(false);
    expect(expandBinomials(3, 2)).toBe("x² + 5x + 6");
    expect(expandBinomials(5, -5)).toBe("x² − 25");
    expect(expandBinomials(-1, 0)).toBe("x² − x");
  });
  it("checks the integration-technique instruments", () => {
    for (const q of PARTS) {
      const { udv, vdu, uv } = partsAreas(q, q.b[1]);
      expect(udv + vdu).toBeCloseTo(uv, 8);
    }
    expect(trigStrategy(2, 3)).toMatch(/cos power odd/);
    expect(trigStrategy(3, 2)).toMatch(/sin power odd/);
    expect(trigStrategy(2, 2)).toMatch(/both even/);
    for (const c of COVERS) for (const { p, A } of c.poles) expect(c.f(p + 1e-7) * 1e-7).toBeCloseTo(A, 5);
    for (const t of TABLE)
      for (const a of [0.7, 2]) {
        const x = (t.dom[0] + t.dom[1]) / 2 + 0.1;
        if (Math.abs(x) >= a && t.entry.includes("√")) continue;
        const d = (t.F(x + 1e-5, a) - t.F(x - 1e-5, a)) / 2e-5;
        expect(d).toBeCloseTo(t.f(x, a), 5);
      }
    const sq = (x: number) => x * x;
    expect(midpointRule(sq, 0, 2, 2)).toBe(2.5);
    expect(trapezoidRule(sq, 0, 2, 2)).toBe(3);
    expect(trapezoidRule(sq, 0, 2, 4) - 8 / 3).toBeCloseTo(1 / 12, 12);
    expect(simpsonRule((x) => x ** 3, 0, 2, 2)).toBeCloseTo(4, 12);
    expect(simpsonRule(Math.sin, 0, Math.PI, 2)).toBeCloseTo((2 * Math.PI) / 3, 12);
    for (const r of RULEFUNCS) expect(simpsonRule(r.f, r.a, r.b, 400)).toBeCloseTo(r.exact, 9);
    expect(tailArea(2, 1e9)).toBeCloseTo(1, 8);
    expect(tailArea(1, Math.E)).toBeCloseTo(1, 12);
    expect(spikeArea(0.5, 1e-12)).toBeCloseTo(2, 5);
  });
  it("checks the differential-equation instruments", () => {
    for (const q of ODES) for (const c of q.cands) expect(residual(q, c, 1.7) < 0.01, `${q.eq} / ${c.name}`).toBe(c.ok);
    const e = euler((_x, y) => y, 0, 1, 0.5, 1);
    expect(e.at(-1)).toEqual([1, 2.25]);
    expect(euler((x, y) => x - y, 0, 1, 0.5, 1).at(-1)![1]).toBeCloseTo(0.5, 12);
    expect(rk4((_x, y) => y, 0, 1, 1).at(-1)![1]).toBeCloseTo(Math.E, 10);
    expect(cooling(90, 20, 0.08, 10)).toBeCloseTo(51.45, 2);
    expect(coolTime(90, 20, 0.08, 60)).toBeCloseTo(Math.log(1.75) / 0.08, 10);
    expect(coolTime(90, 20, 0.08, 10)).toBeNaN();
    expect(logistic(5, 0.5, 80, Math.log(15) / 0.5)).toBeCloseTo(40, 8);
    const lg = rk4((_t, P) => 0.5 * P * (1 - P / 80), 0, 5, 10).at(-1)![1];
    expect(lg).toBeCloseTo(logistic(5, 0.5, 80, 10), 6);
    for (const l of LINEARS) {
      const end = rk4((x, y) => l.Q(x) - l.P(x) * y, l.x0, 2.5, l.x0 + 2).at(-1)!;
      expect(end[1]).toBeCloseTo(l.sol(end[0], 2.5), 6);
    }
  });
  it("checks the sequence and series instruments", () => {
    for (const q of LIMIT_SEQS) if (q.L !== null) expect(q.a(1e6)).toBeCloseTo(q.L, 4);
    expect(settleIndex((n) => n / (n + 1), 1, 0.05)).toBe(20);
    expect(partialSums((n) => 1 / (n * (n + 1)), 9).at(-1)).toBeCloseTo(0.9, 12);
    expect(pSeriesSum(2)).toBeCloseTo((Math.PI * Math.PI) / 6, 8);
    expect(pSeriesSum(4)).toBeCloseTo(Math.PI ** 4 / 90, 10);
    for (const c of COMPARES) expect(c.fa(1000) / c.fb(1000)).toBeCloseTo(c.L, 2);
    for (const a of ALTS) expect(partialSums((n) => (-1) ** (n + 1) * a.b(n), 200000).at(-1)).toBeCloseTo(a.S, 5);
    for (const r of RATIOS) if (r.L < 2) expect(r.a(41) / r.a(40)).toBeCloseTo(r.L, 1);
  });
  it("never nests a live value inside a coloured span (the markup can't parse it)", () => {
    for (const [id, l] of Object.entries(LESSONS)) expect(JSON.stringify(l.blocks), id).not.toMatch(/\{\{[A-Za-z]+\|[^}]*\{\{/);
  });
});
