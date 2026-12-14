/**
 * Instruments for Algebra & Trigonometry, Chapter 4 (Linear Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { linear } from "./ch2";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const snap = (v: number, s = 1) => Math.round(v / s) * s;

/* ---------- pure helpers (tested) ---------- */

/** Least-squares line and correlation coefficient for (x, y) data. */
export function leastSquares(pts: [number, number][]): { m: number; b: number; r: number } {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of pts) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  const m = sxy / sxx;
  return { m, b: my - m * mx, r: syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy) };
}

/** Sum of squared vertical misses of y = mx + b. */
export const sse = (pts: [number, number][], m: number, b: number) => pts.reduce((s, [x, y]) => s + (y - (m * x + b)) ** 2, 0);

/** Are successive differences in a table equal (for equally spaced x)? */
export const constantDifferences = (ys: number[]) => ys.slice(1).every((y, i, a) => Math.abs(y - ys[i] - (a[0] - ys[0])) < 1e-9);

/* ================= 4.1 Slope as a rate: one function, four views ================= */

const frameSL = makeFrame(-1, 8, -6, 14, 560, 420);

export function SlopeRate() {
  const cm = useColor("rate");
  const cb = useColor("start");
  const cl = useColor("line");
  const [m, setM] = useState(1.5);
  const [b, setB] = useState(2);
  const [x0, setX0] = useState(2);
  const trend = m > 0 ? "increasing" : m < 0 ? "decreasing" : "constant";
  const xs = [0, 1, 2, 3, 4];
  const ys = xs.map((x) => m * x + b);
  const eq = `f(x) = ${linear(m, b)}`;
  usePublish({ m, b, trend, eq, x0, step: n2(m) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: eq, color: cl },
            { label: "slope: change per +1 in x", value: n2(m), color: cm },
            { label: "y-intercept: value at x = 0", value: n2(b), color: cb },
            { label: "function is", value: trend },
          ]}
        />
      }
      controls={
        <>
          <Slider label="slope m" value={m} min={-3} max={3} step={0.5} onChange={setM} color={cm} />
          <Slider label="intercept b" value={b} min={-4} max={8} step={1} onChange={setB} color={cb} />
          <table className="w-full border-collapse font-mono text-[0.85rem]">
            <thead>
              <tr className={dim}>
                <th className="text-left font-normal">x</th>
                {xs.map((x) => (
                  <th key={x} className="font-normal">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={dim}>f(x)</td>
                {ys.map((y, i) => (
                  <td key={i} className="text-center tabular-nums" style={{ color: i === 0 ? cb : cl }}>
                    {n2(y)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className={dim}>Δ</td>
                <td />
                {ys.slice(1).map((y, i) => (
                  <td key={i} className="text-center tabular-nums" style={{ color: cm }}>
                    {m >= 0 ? "+" : ""}
                    {n2(y - ys[i])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </>
      }
    >
      <Stage frame={frameSL} stepY={2} label={`Graph of ${eq}, ${trend}`}>
        <Plot f={(x) => m * x + b} color={cl} width={3.5} />
        <circle cx={frameSL.X(0)} cy={frameSL.Y(b)} r={6} fill={cb} />
        <Label x={0} y={b} dy={-12} anchor="start" color={cb}>
          {"  "}(0, {n2(b)})
        </Label>
        {/* the rise-over-run step from x0 */}
        <Seg x1={x0} y1={m * x0 + b} x2={x0 + 1} y2={m * x0 + b} color={cm} width={2.5} />
        <Seg x1={x0 + 1} y1={m * x0 + b} x2={x0 + 1} y2={m * (x0 + 1) + b} color={cm} width={2.5} arrow={m !== 0} />
        <Label x={x0 + 0.5} y={m * x0 + b} dy={m >= 0 ? 16 : -8} color={cm}>
          +1
        </Label>
        <Label x={x0 + 1} y={m * (x0 + 0.5) + b} dy={4} anchor="start" color={cm}>
          {"  "}
          {m >= 0 ? "+" : ""}
          {n2(m)}
        </Label>
        <Handle x={x0} y={m * x0 + b} color={cm} label="move the step along the line" onMove={(nx) => setX0(Math.max(-1, Math.min(6, snap(nx, 0.5))))} constrain={(nx) => [nx, m * nx + b]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Drag the step anywhere along the line: every step of +1 in x changes f by the same <span style={{ color: cm }}>{n2(m)}</span>. That constant rate is what makes it linear.
      </div>
    </Panel>
  );
}

/* ================= 4.2 Building a model from data ================= */

export const SCENARIOS: {
  name: string;
  x: string;
  y: string;
  data: [number, number][];
  frame: [number, number, number, number];
  step: [number, number];
  start: [[number, number], [number, number]];
}[] = [
  {
    name: "draining tank",
    x: "minutes",
    y: "litres",
    data: [
      [0, 1200],
      [4, 1000],
      [10, 700],
      [16, 400],
    ],
    frame: [-2, 30, -150, 1400],
    step: [5, 200],
    start: [
      [0, 1100],
      [20, 300],
    ],
  },
  {
    name: "car rental",
    x: "days",
    y: "dollars",
    data: [
      [1, 70],
      [3, 130],
      [4, 160],
      [7, 250],
    ],
    frame: [-1, 10, -20, 320],
    step: [1, 50],
    start: [
      [0, 20],
      [8, 220],
    ],
  },
];

export function ModelBuilder() {
  const cd = useColor("data");
  const cl = useColor("model");
  const cz = useColor("zero");
  const [si, setSi] = useState(0);
  const sc = SCENARIOS[si];
  const [P, setP] = useState(sc.start[0]);
  const [Q, setQ] = useState(sc.start[1]);
  const frame = useMemo(() => makeFrame(...sc.frame, 560, 420), [sc]);
  const m = Q[0] === P[0] ? 0 : (Q[1] - P[1]) / (Q[0] - P[0]);
  const b = P[1] - m * P[0];
  const miss = Math.max(...sc.data.map(([x, y]) => Math.abs(y - (m * x + b))));
  const zero = m === 0 ? NaN : -b / m;
  const exact = miss < 1e-6;
  usePublish({ scenario: sc.name, m: n2(m, 3), b: n2(b, 2), miss: n2(miss, 1), zero: Number.isFinite(zero) ? n2(zero, 2) : "none", fit: exact ? "exact" : "not yet" });
  const sx = (sc.frame[1] - sc.frame[0]) / 200;
  const sy = (sc.frame[3] - sc.frame[2]) / 200;
  const move = (set: (p: [number, number]) => void) => (x: number, y: number) => set([snap(x, sx * 5 > 0.5 ? 1 : 0.5), snap(y, sy * 5 > 5 ? 10 : 5)]);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "your model", value: `y = ${linear(+m.toFixed(3), +b.toFixed(2))}`, color: cl },
            { label: `slope (${sc.y} per ${sc.x.replace(/s$/, "")})`, value: n2(m, 3), color: cl },
            { label: "largest miss", value: exact ? "0: fits every point" : n2(miss, 1), color: cd },
            { label: "x-intercept", value: Number.isFinite(zero) ? n2(zero, 2) : "none", color: cz },
          ]}
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((q, j) => (
            <Btn
              key={q.name}
              active={j === si}
              onClick={() => {
                setSi(j);
                setP(q.start[0]);
                setQ(q.start[1]);
              }}
            >
              {q.name}
            </Btn>
          ))}
        </div>
      }
    >
      <Stage frame={frame} step={sc.step[0]} stepY={sc.step[1]} label={`${sc.name}: data and your line y = ${linear(m, b)}`}>
        <Plot f={(x) => m * x + b} color={cl} width={3} />
        {sc.data.map(([x, y]) => (
          <g key={x}>
            <Seg x1={x} y1={y} x2={x} y2={m * x + b} color={cd} width={1.2} dash="3 3" />
            <circle cx={frame.X(x)} cy={frame.Y(y)} r={6} fill={cd} />
          </g>
        ))}
        {Number.isFinite(zero) && zero >= sc.frame[0] && zero <= sc.frame[1] && (
          <>
            <circle cx={frame.X(zero)} cy={frame.Y(0)} r={6} fill="none" stroke={cz} strokeWidth={3} />
            <Label x={zero} y={0} dy={-12} color={cz}>
              {n2(zero, 1)} {sc.x}
            </Label>
          </>
        )}
        <Handle x={P[0]} y={P[1]} color={cl} label="model point 1" onMove={move(setP)} />
        <Handle x={Q[0]} y={Q[1]} color={cl} label="model point 2" onMove={move(setQ)} />
        <Label x={sc.frame[1]} y={sc.frame[2]} dy={-6} anchor="end" color="var(--lab-dim)" size={11}>
          {sc.x} →
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Drag the two handles until the line passes through every data point. Then read the slope as a rate and the intercepts as starting and ending values.
      </div>
    </Panel>
  );
}

/* ================= 4.3 Line of best fit ================= */

export const DATASETS: { name: string; x: string; y: string; pts: [number, number][]; frame: [number, number, number, number]; step: [number, number] }[] = [
  {
    name: "study hours → score",
    x: "hours",
    y: "score",
    pts: [
      [1, 44],
      [2, 47],
      [2, 52],
      [3, 50],
      [4, 55],
      [5, 54],
      [5, 60],
      [6, 58],
      [7, 63],
      [8, 61],
      [9, 67],
      [10, 66],
    ],
    frame: [0, 12, 30, 80],
    step: [1, 10],
  },
  {
    name: "speed → braking distance",
    x: "km/h",
    y: "metres",
    pts: [
      [20, 3],
      [30, 6],
      [40, 10],
      [50, 15],
      [60, 22],
      [70, 30],
      [80, 39],
      [90, 49],
      [100, 61],
    ],
    frame: [0, 110, -10, 70],
    step: [10, 10],
  },
  {
    name: "shoe size → exam score",
    x: "shoe size",
    y: "score",
    pts: [
      [5, 62],
      [6, 48],
      [6, 71],
      [7, 55],
      [8, 66],
      [8, 45],
      [9, 58],
      [10, 69],
      [10, 50],
      [11, 61],
    ],
    frame: [3, 13, 30, 80],
    step: [1, 10],
  },
];

export function BestFit() {
  const cp = useColor("pts");
  const cu = useColor("yours");
  const cbest = useColor("best");
  const cres = useColor("resid");
  const [di, setDi] = useState(0);
  const [m, setM] = useState(1);
  const [b, setB] = useState(50);
  const [showBest, setShowBest] = useState(false);
  const [outlier, setOutlier] = useState(false);
  const ds = DATASETS[di];
  const pts = useMemo<[number, number][]>(
    () => (outlier ? [...ds.pts, [ds.frame[1] - (ds.frame[1] - ds.frame[0]) * 0.1, ds.frame[2] + (ds.frame[3] - ds.frame[2]) * 0.08]] : ds.pts),
    [ds, outlier],
  );
  const frame = useMemo(() => makeFrame(...ds.frame, 560, 420), [ds]);
  const fit = leastSquares(pts);
  const mine = sse(pts, m, b);
  const best = sse(pts, fit.m, fit.b);
  const strength = Math.abs(fit.r) > 0.9 ? "strong" : Math.abs(fit.r) > 0.6 ? "moderate" : Math.abs(fit.r) > 0.3 ? "weak" : "little or none";
  usePublish({
    data: ds.name,
    m,
    b,
    mine: n2(mine, 1),
    best: n2(best, 1),
    bm: n2(fit.m, 3),
    bb: n2(fit.b, 2),
    r: n2(fit.r, 3),
    strength,
    outlier: outlier ? "on" : "off",
  });
  const mRange = di === 1 ? [-0.5, 1.5, 0.05] : [-3, 6, 0.25];
  const bRange = di === 1 ? [-40, 40, 1] : [20, 80, 1];

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "your line", value: `y = ${linear(m, b)}`, color: cu },
            { label: "your squared misses", value: n2(mine, 1), color: cu },
            { label: "best possible", value: n2(best, 1), color: cbest },
            { label: "correlation r", value: `${n2(fit.r, 3)} (${strength})`, color: cbest },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {DATASETS.map((q, j) => (
              <Btn
                key={q.name}
                active={j === di}
                onClick={() => {
                  setDi(j);
                  setShowBest(false);
                  setOutlier(false);
                  setM(j === 1 ? 0.3 : 1);
                  setB(j === 1 ? 0 : 50);
                }}
              >
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="your slope m" value={m} min={mRange[0]} max={mRange[1]} step={mRange[2]} onChange={setM} color={cu} />
          <Slider label="your intercept b" value={b} min={bRange[0]} max={bRange[1]} step={bRange[2]} onChange={setB} color={cu} />
          <div className="flex flex-wrap gap-1.5">
            <Btn active={showBest} onClick={() => setShowBest(!showBest)}>
              {showBest ? "hide" : "show"} best fit
            </Btn>
            <Btn active={outlier} onClick={() => setOutlier(!outlier)}>
              {outlier ? "remove" : "add"} an outlier
            </Btn>
          </div>
        </>
      }
    >
      <Stage frame={frame} step={ds.step[0]} stepY={ds.step[1]} label={`Scatter plot of ${ds.name}, ${pts.length} points, r = ${n2(fit.r, 2)}`}>
        {pts.map(([x, y], i) => (
          <Seg key={`r${i}`} x1={x} y1={y} x2={x} y2={m * x + b} color={cres} width={1.3} />
        ))}
        <Plot f={(x) => m * x + b} color={cu} width={3} />
        {showBest && <Plot f={(x) => fit.m * x + fit.b} color={cbest} width={2.5} dash="8 5" />}
        {pts.map(([x, y], i) => (
          <circle key={i} cx={frame.X(x)} cy={frame.Y(y)} r={5.5} fill={cp} stroke="var(--lab-paper)" strokeWidth={1.5} />
        ))}
        {showBest && (
          <Label x={ds.frame[0] + (ds.frame[1] - ds.frame[0]) * 0.03} y={ds.frame[3]} dy={16} anchor="start" color={cbest}>
            best fit: y = {linear(+fit.m.toFixed(3), +fit.b.toFixed(2))}
          </Label>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The thin lines are the <span style={{ color: cres }}>residuals</span>, each point's vertical miss. The best-fit line makes the sum of their squares as small as possible.
      </div>
    </Panel>
  );
}
