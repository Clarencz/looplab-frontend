/**
 * Instruments for Algebra & Trigonometry, Chapter 11 (Systems of Equations and Inequalities).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { ReactNode, useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/* ---------- pure helpers (tested) ---------- */

export type Matrix = number[][];

export const matMul = (A: Matrix, B: Matrix): Matrix => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));

export function det(A: Matrix): number {
  if (A.length === 1) return A[0][0];
  if (A.length === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  return A[0].reduce((s, a, j) => s + (j % 2 ? -1 : 1) * a * det(A.slice(1).map((r) => r.filter((_, k) => k !== j))), 0);
}

export function inverse2(A: Matrix): Matrix | null {
  const d = det(A);
  if (Math.abs(d) < 1e-12) return null;
  return [
    [A[1][1] / d, -A[0][1] / d],
    [-A[1][0] / d, A[0][0] / d],
  ];
}

/** Gauss-Jordan elimination on an augmented matrix, recording every row operation. */
export function rowReduce(aug: Matrix): { steps: { op: string; M: Matrix; row: number }[]; kind: "unique" | "none" | "infinite" } {
  const M = aug.map((r) => [...r]);
  const rows = M.length;
  const cols = M[0].length - 1;
  const steps: { op: string; M: Matrix; row: number }[] = [{ op: "start", M: M.map((r) => [...r]), row: -1 }];
  const fmt = (v: number) => n2(v, 3);
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    const p = M.slice(r).findIndex((row) => Math.abs(row[c]) > 1e-12);
    if (p < 0) continue;
    const pr = p + r;
    if (pr !== r) {
      [M[r], M[pr]] = [M[pr], M[r]];
      steps.push({ op: `swap R${r + 1} ↔ R${pr + 1}`, M: M.map((x) => [...x]), row: r });
    }
    const pv = M[r][c];
    if (Math.abs(pv - 1) > 1e-12) {
      M[r] = M[r].map((v) => v / pv);
      steps.push({ op: `R${r + 1} → R${r + 1} ÷ ${fmt(pv)}`, M: M.map((x) => [...x]), row: r });
    }
    for (let i = 0; i < rows; i++) {
      if (i === r || Math.abs(M[i][c]) < 1e-12) continue;
      const f = M[i][c];
      M[i] = M[i].map((v, j) => v - f * M[r][j]);
      steps.push({ op: `R${i + 1} → R${i + 1} ${f > 0 ? "−" : "+"} ${fmt(Math.abs(f))}·R${r + 1}`, M: M.map((x) => [...x]), row: i });
    }
    r++;
  }
  const none = M.some((row) => row.slice(0, cols).every((v) => Math.abs(v) < 1e-9) && Math.abs(row[cols]) > 1e-9);
  return { steps, kind: none ? "none" : r < cols ? "infinite" : "unique" };
}

/* ================= 11.1 Two lines, one solution? ================= */

const frameS2 = makeFrame(-6, 6, -6, 6, 520, 520);

export function System2() {
  const c1 = useColor("one");
  const c2 = useColor("two");
  const cs = useColor("sol");
  const [l1, setL1] = useState([1, 1, 5]); // a, b, c in ax + by = c
  const [l2, setL2] = useState([1, -1, 1]);
  const D = l1[0] * l2[1] - l1[1] * l2[0];
  const x = (l1[2] * l2[1] - l1[1] * l2[2]) / D;
  const y = (l1[0] * l2[2] - l1[2] * l2[0]) / D;
  const proportional = Math.abs(D) < 1e-12;
  const same = proportional && Math.abs(l1[0] * l2[2] - l2[0] * l1[2]) < 1e-12 && Math.abs(l1[1] * l2[2] - l2[1] * l1[2]) < 1e-12;
  const kind = !proportional ? "one solution" : same ? "infinitely many (dependent)" : "no solution (inconsistent)";
  const term = (k: number, v: string) => (k === 1 ? v : k === -1 ? `−${v}` : `${n2(k)}${v}`);
  const eq = (l: number[]) => {
    const parts = [l[0] ? term(l[0], "x") : "", l[1] ? (l[0] ? `${l[1] < 0 ? " − " : " + "}${term(Math.abs(l[1]), "y")}` : term(l[1], "y")) : ""].join("");
    return `${parts || "0"} = ${n2(l[2])}`;
  };
  usePublish({ eq1: eq(l1), eq2: eq(l2), kind, sol: proportional ? "—" : `(${n2(x, 3)}, ${n2(y, 3)})` });
  const line = (l: number[], color: string) =>
    Math.abs(l[1]) > 1e-12 ? <Plot f={(t) => (l[2] - l[0] * t) / l[1]} color={color} width={3} /> : <Seg x1={l[2] / l[0]} y1={-6} x2={l[2] / l[0]} y2={6} color={color} width={3} />;
  const sliders = (l: number[], set: (v: number[]) => void, color: string, name: string) =>
    ["a", "b", "c"].map((k, j) => (
      <Slider key={k} label={`${name}: ${k}`} value={l[j]} min={-4} max={j === 2 ? 8 : 4} step={0.5} onChange={(v) => set(l.map((w, i) => (i === j ? v : w)))} color={color} />
    ));

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "line 1", value: eq(l1), color: c1 },
            { label: "line 2", value: eq(l2), color: c2 },
            { label: "solutions", value: kind, color: cs },
            ...(!proportional ? [{ label: "intersection", value: `(${n2(x, 3)}, ${n2(y, 3)})`, color: cs }] : []),
          ]}
        />
      }
      controls={
        <>
          {sliders(l1, setL1, c1, "line 1")}
          {sliders(l2, setL2, c2, "line 2")}
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => setL2([l1[0] * 2, l1[1] * 2, l1[2] * 2 + 2])}>make parallel</Btn>
            <Btn onClick={() => setL2([l1[0] * 2, l1[1] * 2, l1[2] * 2])}>make the same line</Btn>
          </div>
        </>
      }
    >
      <Stage frame={frameS2} label={`${eq(l1)} and ${eq(l2)}: ${kind}`}>
        {line(l1, c1)}
        {line(l2, c2)}
        {!proportional && Math.abs(x) < 6 && Math.abs(y) < 6 && (
          <>
            <circle cx={frameS2.X(x)} cy={frameS2.Y(y)} r={7} fill={cs} />
            <Label x={x} y={y} dy={-14} color={cs}>
              ({n2(x, 2)}, {n2(y, 2)})
            </Label>
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Two lines meet once, never (parallel: inconsistent) or everywhere (the same line: dependent). Those are the only three possibilities.
      </div>
    </Panel>
  );
}

/* ================= 11.2 / 11.6 Row reduction, step by step ================= */

export const SYSTEMS: { name: string; aug: Matrix; vars: string[] }[] = [
  {
    name: "3 × 3, one solution",
    aug: [
      [1, 1, 1, 6],
      [2, -1, 1, 3],
      [1, 2, -1, 2],
    ],
    vars: ["x", "y", "z"],
  },
  {
    name: "3 × 3, inconsistent",
    aug: [
      [1, 1, 1, 2],
      [2, 2, 2, 5],
      [1, -1, 0, 0],
    ],
    vars: ["x", "y", "z"],
  },
  {
    name: "3 × 3, dependent",
    aug: [
      [1, 1, 1, 4],
      [2, 2, 2, 8],
      [1, -1, 0, 0],
    ],
    vars: ["x", "y", "z"],
  },
  {
    name: "2 × 2",
    aug: [
      [1, 2, 5],
      [3, 4, 6],
    ],
    vars: ["x", "y"],
  },
];

export function RowReduce() {
  const cpiv = useColor("pivot");
  const crow = useColor("row");
  const cres = useColor("result");
  const [i, setI] = useState(0);
  const sys = SYSTEMS[i];
  const red = useMemo(() => rowReduce(sys.aug), [sys]);
  const [k, setK] = useState(0);
  const step = red.steps[Math.min(k, red.steps.length - 1)];
  const done = k >= red.steps.length - 1;
  const cols = sys.aug[0].length - 1;
  const fmt = (v: number) => {
    const r = Math.round(v * 1000) / 1000;
    for (let q = 1; q <= 12; q++) if (Math.abs(r * q - Math.round(r * q)) < 1e-6) return q === 1 ? n2(r) : `${r < 0 ? "−" : ""}${Math.abs(Math.round(r * q))}/${q}`;
    return n2(r, 3);
  };
  const result = red.kind === "unique" ? sys.vars.map((v, j) => `${v} = ${fmt(step.M[j][cols])}`).join(", ") : red.kind === "none" ? "no solution" : "infinitely many solutions";
  usePublish({ system: sys.name, step: k, steps: red.steps.length - 1, op: step.op, kind: red.kind, result: done ? result : "…" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `step ${Math.min(k, red.steps.length - 1)} of ${red.steps.length - 1}`, value: step.op, color: crow },
            { label: "outcome", value: done ? result : "keep going", color: cres },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SYSTEMS.map((s, j) => (
              <Btn key={s.name} active={j === i} onClick={() => (setI(j), setK(0))}>
                {s.name}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => setK(Math.max(0, k - 1))}>◀ undo</Btn>
            <Btn onClick={() => setK(Math.min(red.steps.length - 1, k + 1))}>next row op ▶</Btn>
            <Btn onClick={() => setK(red.steps.length - 1)}>finish</Btn>
          </div>
        </>
      }
    >
      <div className="overflow-x-auto p-4 font-mono text-[1rem]" style={{ background: "var(--lab-paper)" }}>
        <table className="border-collapse">
          <tbody>
            {step.M.map((row, r) => (
              <tr key={r} style={{ background: r === step.row ? `color-mix(in srgb, ${crow} 14%, transparent)` : undefined }}>
                <td className={`pr-3 text-[0.75rem] ${dim}`}>R{r + 1}</td>
                {row.map((v, c) => {
                  // A finished pivot: a leading 1 whose column is otherwise cleared.
                  const pivot =
                    c < cols && Math.abs(v - 1) < 1e-9 && row.slice(0, c).every((u) => Math.abs(u) < 1e-9) && step.M.every((other, k) => k === r || Math.abs(other[c]) < 1e-9);
                  return (
                    <td
                      key={c}
                      className={`w-16 py-1.5 text-center tabular-nums ${c === cols ? "border-l-2" : ""}`}
                      style={{ color: pivot ? cpiv : c === cols ? cres : undefined, fontWeight: pivot ? 700 : 400, borderColor: "var(--lab-dim)" }}
                    >
                      {fmt(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={`mt-3 text-[0.8rem] ${dim}`}>columns: {sys.vars.join(", ")} | constants</div>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Three moves never change the solutions: swap rows, scale a row, add a multiple of one row to another. Use them to clear every column to a single 1. A row of zeros = nonzero means no
        solution.
      </div>
    </Panel>
  );
}

/* ================= 11.3 Nonlinear systems and inequalities ================= */

const frameNL = makeFrame(-6, 6, -6, 6, 520, 520);

export function NonlinearSystem() {
  const cc = useColor("circle");
  const cl = useColor("curve");
  const cs = useColor("sol");
  const [r, setR] = useState(5);
  const [kind, setKind] = useState<"line" | "parabola">("line");
  const [m, setM] = useState(1);
  const [b, setB] = useState(-1);
  const [shade, setShade] = useState(false);
  const g = (x: number) => (kind === "line" ? m * x + b : x * x + b);
  // Intersections: x² + g(x)² = r², scanned numerically and polished by bisection.
  const sols = useMemo(() => {
    const h = (x: number) => x * x + g(x) ** 2 - r * r;
    const out: [number, number][] = [];
    const step = 0.002;
    for (let x = -r; x < r; x += step) {
      const [a, c] = [h(x), h(x + step)];
      if (a === 0 || a * c < 0) {
        let [lo, hi] = [x, x + step];
        for (let k = 0; k < 40; k++) {
          const mid = (lo + hi) / 2;
          if (h(lo) * h(mid) <= 0) hi = mid;
          else lo = mid;
        }
        const xs = (lo + hi) / 2;
        if (!out.some(([p]) => Math.abs(p - xs) < 1e-4)) out.push([xs, g(xs)]);
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r, kind, m, b]);
  const geq = kind === "line" ? `y = ${n2(m)}x ${b < 0 ? "−" : "+"} ${n2(Math.abs(b))}` : `y = x² ${b < 0 ? "−" : "+"} ${n2(Math.abs(b))}`;
  usePublish({ r, curve: geq, count: sols.length, sols: sols.map(([x, y]) => `(${n2(x, 2)}, ${n2(y, 2)})`).join(", ") || "none" });
  const cells = useMemo(() => {
    if (!shade) return [];
    const out: [number, number][] = [];
    for (let x = -5.85; x < 6; x += 0.3) for (let y = -5.85; y < 6; y += 0.3) if (x * x + y * y < r * r && y > g(x)) out.push([x, y]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shade, r, kind, m, b]);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "circle", value: `x² + y² = ${r * r}`, color: cc },
            { label: kind, value: geq, color: cl },
            { label: `${sols.length} intersection${sols.length === 1 ? "" : "s"}`, value: sols.map(([x, y]) => `(${n2(x, 2)}, ${n2(y, 2)})`).join("  ") || "none", color: cs },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={kind === "line"} onClick={() => setKind("line")}>
              circle and line
            </Btn>
            <Btn active={kind === "parabola"} onClick={() => setKind("parabola")}>
              circle and parabola
            </Btn>
          </div>
          <Slider label="circle radius" value={r} min={1} max={6} step={0.5} onChange={setR} color={cc} />
          {kind === "line" && <Slider label="slope m" value={m} min={-3} max={3} step={0.5} onChange={setM} color={cl} />}
          <Slider label={kind === "line" ? "intercept b" : "shift b"} value={b} min={-6} max={6} step={0.5} onChange={setB} color={cl} />
          <Btn active={shade} onClick={() => setShade(!shade)}>
            shade x² + y² &lt; r² and y &gt; {kind === "line" ? "line" : "parabola"}
          </Btn>
        </>
      }
    >
      <Stage frame={frameNL} label={`Circle radius ${r} and ${geq}: ${sols.length} solutions`}>
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={frameNL.X(x - 0.15)} y={frameNL.Y(y + 0.15)} width={frameNL.X(0.3) - frameNL.X(0)} height={frameNL.X(0.3) - frameNL.X(0)} fill={cs} opacity={0.22} />
        ))}
        <circle cx={frameNL.X(0)} cy={frameNL.Y(0)} r={r * (frameNL.X(1) - frameNL.X(0))} fill="none" stroke={cc} strokeWidth={3} strokeDasharray={shade ? "6 5" : undefined} />
        <Plot f={g} color={cl} width={3} dash={shade ? "6 5" : undefined} />
        {sols.map(([x, y]) => (
          <circle key={x} cx={frameNL.X(x)} cy={frameNL.Y(y)} r={7} fill={cs} />
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Solutions of the system are where the curves cross: a line can meet a circle 0, 1 or 2 times; a parabola up to 4. Strict inequalities use dashed boundaries.
      </div>
    </Panel>
  );
}

/* ================= 11.4 Partial fractions ================= */

export const DECOMPS: { name: string; f: (x: number) => number; parts: { text: string; g: (x: number) => number }[]; poles: number[] }[] = [
  {
    name: "(5x − 1)/((x − 1)(x + 1))",
    f: (x) => (5 * x - 1) / ((x - 1) * (x + 1)),
    parts: [
      { text: "2/(x − 1)", g: (x) => 2 / (x - 1) },
      { text: "3/(x + 1)", g: (x) => 3 / (x + 1) },
    ],
    poles: [1, -1],
  },
  {
    name: "(3x + 1)/(x − 1)²",
    f: (x) => (3 * x + 1) / (x - 1) ** 2,
    parts: [
      { text: "3/(x − 1)", g: (x) => 3 / (x - 1) },
      { text: "4/(x − 1)²", g: (x) => 4 / (x - 1) ** 2 },
    ],
    poles: [1],
  },
  {
    name: "(2x² + x + 3)/(x(x² + 1))",
    f: (x) => (2 * x * x + x + 3) / (x * (x * x + 1)),
    parts: [
      { text: "3/x", g: (x) => 3 / x },
      { text: "(−x + 1)/(x² + 1)", g: (x) => (-x + 1) / (x * x + 1) },
    ],
    poles: [0],
  },
];

const framePF = makeFrame(-5, 5, -8, 8, 560, 420);

export function PartialFractions() {
  const cf = useColor("whole");
  const c1 = useColor("p1");
  const c2 = useColor("p2");
  const [i, setI] = useState(0);
  const [x, setX] = useState(2.5);
  const d = DECOMPS[i];
  const cols = [c1, c2];
  const near = (t: number) => d.poles.some((p) => Math.abs(t - p) < 0.03);
  const parts = d.parts.map((p) => p.g(x));
  usePublish({ f: d.name, decomp: d.parts.map((p) => p.text).join(" + "), x: n2(x, 2), fx: n2(d.f(x), 4), sum: n2(parts.reduce((a, b) => a + b, 0), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "f(x)", value: d.name, color: cf },
            { label: "partial fractions", value: d.parts.map((p) => p.text).join(" + ") },
            ...d.parts.map((p, j) => ({ label: `${p.text} at x = ${n2(x, 2)}`, value: n2(parts[j], 4), color: cols[j] })),
            { label: "sum of the pieces / f(x)", value: `${n2(parts.reduce((a, b) => a + b, 0), 4)} / ${n2(d.f(x), 4)}`, color: cf },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {DECOMPS.map((q, j) => (
              <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="test x" value={x} min={-4.5} max={4.5} step={0.05} onChange={setX} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={framePF} stepY={2} label={`${d.name} split into ${d.parts.map((p) => p.text).join(" plus ")}`}>
        {d.poles.map((p) => (
          <Seg key={p} x1={p} y1={-8} x2={p} y2={8} color="var(--lab-dim)" dash="4 5" width={1.2} />
        ))}
        {d.parts.map((p, j) => (
          <Plot key={p.text} f={(t) => (near(t) ? NaN : p.g(t))} color={cols[j]} width={2} dash="6 4" />
        ))}
        <Plot f={(t) => (near(t) ? NaN : d.f(t))} color={cf} width={3.5} />
        <Seg x1={x} y1={-8} x2={x} y2={8} color="var(--lab-dim)" width={1} dash="2 4" />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The solid curve is exactly the sum of the dashed pieces, each simple enough to handle on its own. Calculus integrates rational functions this way.
      </div>
    </Panel>
  );
}

/* ================= 11.5 / 11.7 / 11.8 A matrix as a transformation ================= */

const frameMG = makeFrame(-4, 4, -4, 4, 500, 500);

export function MatrixGrid() {
  const ci = useColor("i");
  const cj = useColor("j");
  const cs = useColor("square");
  const cv = useColor("vec");
  const [M, setM] = useState<Matrix>([
    [1, 1],
    [0, 1],
  ]);
  const [v, setV] = useState<[number, number]>([1, 1]);
  const [showInv, setShowInv] = useState(false);
  const inv = inverse2(M);
  const T = showInv && inv ? matMul(inv, M) : M;
  const map = ([x, y]: [number, number]): [number, number] => [T[0][0] * x + T[0][1] * y, T[1][0] * x + T[1][1] * y];
  const Mv = map(v);
  const d = det(M);
  const sq = ([[0, 0], [1, 0], [1, 1], [0, 1]] as [number, number][]).map(map);
  usePublish({ M: `[[${M[0].map((x) => n2(x)).join(", ")}], [${M[1].map((x) => n2(x)).join(", ")}]]`, det: n2(d, 3), inv: inv ? `[[${inv[0].map((x) => n2(x, 3)).join(", ")}], [${inv[1].map((x) => n2(x, 3)).join(", ")}]]` : "none (det = 0)", Mv: `(${n2(Mv[0], 2)}, ${n2(Mv[1], 2)})` });
  const set = (r: number, c: number) => (val: number) => setM(M.map((row, i) => row.map((x, j) => (i === r && j === c ? val : x))));
  const grid: ReactNode[] = [];
  for (let k = -4; k <= 4; k++) {
    const [a1, a2] = [map([k, -4]), map([k, 4])];
    const [b1, b2] = [map([-4, k]), map([4, k])];
    grid.push(<Seg key={`v${k}`} x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} color="var(--lab-line)" width={1} />);
    grid.push(<Seg key={`h${k}`} x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} color="var(--lab-line)" width={1} />);
  }

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "det (area scale)", value: n2(d, 3), color: cs },
            { label: "inverse", value: inv ? `[${inv[0].map((x) => n2(x, 3)).join(", ")}; ${inv[1].map((x) => n2(x, 3)).join(", ")}]` : "none: det = 0", color: cs },
            { label: `M · (${n2(v[0])}, ${n2(v[1])})`, value: `(${n2(Mv[0], 2)}, ${n2(Mv[1], 2)})`, color: cv },
          ]}
        />
      }
      controls={
        <>
          <div className="grid grid-cols-2 gap-x-3">
            <Slider label="a" value={M[0][0]} min={-3} max={3} step={0.5} onChange={set(0, 0)} color={ci} />
            <Slider label="b" value={M[0][1]} min={-3} max={3} step={0.5} onChange={set(0, 1)} color={cj} />
            <Slider label="c" value={M[1][0]} min={-3} max={3} step={0.5} onChange={set(1, 0)} color={ci} />
            <Slider label="d" value={M[1][1]} min={-3} max={3} step={0.5} onChange={set(1, 1)} color={cj} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={showInv} onClick={() => setShowInv(!showInv)}>
              {showInv ? "show M" : "apply M, then M⁻¹"}
            </Btn>
            <Btn onClick={() => setM([[2, 1], [4, 2]])}>a singular matrix</Btn>
            <Btn onClick={() => setM([[0, -1], [1, 0]])}>rotate 90°</Btn>
          </div>
        </>
      }
    >
      <Stage frame={frameMG} grid={false} label={`Matrix [[${M[0].join(", ")}], [${M[1].join(", ")}]] acting on the plane; determinant ${n2(d, 2)}`}>
        {grid}
        <polygon points={sq.map(([x, y]) => `${frameMG.X(x)},${frameMG.Y(y)}`).join(" ")} fill={cs} opacity={0.22} stroke={cs} strokeWidth={1.5} />
        <Seg x1={0} y1={0} x2={T[0][0]} y2={T[1][0]} color={ci} width={3.5} arrow />
        <Seg x1={0} y1={0} x2={T[0][1]} y2={T[1][1]} color={cj} width={3.5} arrow />
        <Seg x1={0} y1={0} x2={Mv[0]} y2={Mv[1]} color={cv} width={2.5} arrow />
        <Handle x={v[0]} y={v[1]} color={cv} label="input vector" r={6} onMove={(x, y) => setV([Math.round(x * 2) / 2, Math.round(y * 2) / 2])} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The columns of M are where (1, 0) and (0, 1) land. The unit square becomes the shaded parallelogram, whose signed area is det M. If det M = 0 the plane is squashed flat, and nothing can
        undo it: no inverse.
      </div>
    </Panel>
  );
}
