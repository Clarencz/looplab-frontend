/**
 * Instruments for Calculus Volume 2, Chapter 4 (Introduction to Differential Equations).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2, type Frame } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const footStyle = { background: "var(--lab-paper)" };

type F2 = (x: number, y: number) => number;

/** Euler's method: the list of points (x₀, y₀), (x₁, y₁), … up to x_end. */
export function euler(f: F2, x0: number, y0: number, h: number, xEnd: number): [number, number][] {
  const pts: [number, number][] = [[x0, y0]];
  let x = x0;
  let y = y0;
  const n = Math.round(Math.abs(xEnd - x0) / h);
  const s = Math.sign(xEnd - x0) * h;
  for (let i = 0; i < n; i++) {
    y += s * f(x, y);
    x += s;
    pts.push([x, y]);
  }
  return pts;
}

/** Classical Runge–Kutta, for a near-exact reference curve. */
export function rk4(f: F2, x0: number, y0: number, xEnd: number, n = 400): [number, number][] {
  const pts: [number, number][] = [[x0, y0]];
  const h = (xEnd - x0) / n;
  let x = x0;
  let y = y0;
  for (let i = 0; i < n; i++) {
    const k1 = f(x, y);
    const k2 = f(x + h / 2, y + (h / 2) * k1);
    const k3 = f(x + h / 2, y + (h / 2) * k2);
    const k4 = f(x + h, y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    x += h;
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) break;
    pts.push([x, y]);
  }
  return pts;
}

function path(pts: [number, number][], fr: Frame): string {
  let d = "";
  let pen = false;
  for (const [x, y] of pts) {
    const ok = Number.isFinite(y) && y > fr.y0 - 5 * (fr.y1 - fr.y0) && y < fr.y1 + 5 * (fr.y1 - fr.y0);
    if (!ok) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${fr.X(x).toFixed(1)} ${fr.Y(y).toFixed(1)}`;
    pen = true;
  }
  return d;
}

/** Short slope marks on a grid. */
function Field({ f, frame, nx = 21, ny = 15, color = "var(--lab-dim)" }: { f: F2; frame: Frame; nx?: number; ny?: number; color?: string }) {
  const marks: string[] = [];
  const dx = (frame.x1 - frame.x0) / nx;
  const dy = (frame.y1 - frame.y0) / ny;
  const L = Math.min(frame.X(dx) - frame.X(0), frame.Y(0) - frame.Y(dy)) * 0.36;
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= ny; j++) {
      const x = frame.x0 + i * dx;
      const y = frame.y0 + j * dy;
      const m = f(x, y);
      if (!Number.isFinite(m)) continue;
      // Slope in pixel space (y flips).
      const px = frame.X(x);
      const py = frame.Y(y);
      const sx = frame.X(x + 1) - frame.X(x);
      const sy = frame.Y(y + m) - frame.Y(y);
      const len = Math.hypot(sx, sy);
      const ux = (sx / len) * L;
      const uy = (sy / len) * L;
      marks.push(`M${(px - ux).toFixed(1)} ${(py - uy).toFixed(1)}L${(px + ux).toFixed(1)} ${(py + uy).toFixed(1)}`);
    }
  return <path d={marks.join("")} stroke={color} strokeWidth={1.3} opacity={0.7} />;
}

/* ================= 4.1 Is it a solution? ================= */

export const ODES: {
  eq: string;
  order: number;
  lhs: (x: number, y: (t: number) => number) => number;
  cands: { name: string; y: (x: number, C: number) => number; ok: boolean }[];
  frame: [number, number, number, number];
  x0: number;
  y0: number;
}[] = [
  {
    eq: "y′ = 2y",
    order: 1,
    lhs: (x, y) => d1(y, x) - 2 * y(x),
    cands: [
      { name: "y = C e^(2x)", y: (x, C) => C * Math.exp(2 * x), ok: true },
      { name: "y = e^(2x) + C", y: (x, C) => Math.exp(2 * x) + C, ok: false },
      { name: "y = C e^x", y: (x, C) => C * Math.exp(x), ok: false },
    ],
    frame: [-2, 1.5, -4, 6],
    x0: 0,
    y0: 1,
  },
  {
    eq: "y′ = −x/y",
    order: 1,
    lhs: (x, y) => d1(y, x) + x / y(x),
    cands: [
      { name: "y = √(C − x²)", y: (x, C) => Math.sqrt(C - x * x), ok: true },
      { name: "y = C − x²/2", y: (x, C) => C - (x * x) / 2, ok: false },
      { name: "y = C/x", y: (x, C) => C / x, ok: false },
    ],
    frame: [-4, 4, -1, 4],
    x0: 1,
    y0: 2,
  },
  {
    eq: "y″ + 4y = 0",
    order: 2,
    lhs: (x, y) => d2(y, x) + 4 * y(x),
    cands: [
      { name: "y = C sin 2x", y: (x, C) => C * Math.sin(2 * x), ok: true },
      { name: "y = C sin 4x", y: (x, C) => C * Math.sin(4 * x), ok: false },
      { name: "y = C e^(2x)", y: (x, C) => C * Math.exp(2 * x), ok: false },
    ],
    frame: [-3.5, 3.5, -3, 3],
    x0: 0.5,
    y0: 1,
  },
];

function d1(y: (t: number) => number, x: number) {
  const h = 1e-5;
  return (y(x + h) - y(x - h)) / (2 * h);
}
function d2(y: (t: number) => number, x: number) {
  const h = 1e-3;
  return (y(x + h) - 2 * y(x) + y(x - h)) / (h * h);
}

/** Largest |residual| of a candidate over the visible window (finite points only). */
export function residual(q: (typeof ODES)[number], c: (typeof ODES)[number]["cands"][number], C: number): number {
  let worst = 0;
  for (let k = 1; k < 80; k++) {
    const x = q.frame[0] + ((q.frame[1] - q.frame[0]) * k) / 80;
    const y = (t: number) => c.y(t, C);
    const yv = y(x);
    if (!Number.isFinite(yv) || Math.abs(yv) > 50 || Math.abs(yv) < 0.05 || Math.abs(d1(y, x)) > 100) continue;
    const r = q.lhs(x, y);
    if (Number.isFinite(r)) worst = Math.max(worst, Math.abs(r) / Math.max(1, Math.abs(yv)));
  }
  return worst;
}

export function SolutionCheck() {
  const cy = useColor("y");
  const cr = useColor("res");
  const cp = useColor("point");
  const [i, setI] = useState(0);
  const [j, setJ] = useState(0);
  const [C, setC] = useState(1);
  const q = ODES[i];
  const c = q.cands[j];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 360), [q]);
  const res = residual(q, c, C);
  const solves = res < 0.01;
  const yAt = c.y(q.x0, C);
  const hits = Math.abs(yAt - q.y0) < 0.05;
  usePublish({ eq: q.eq, order: q.order, cand: c.name, C: n2(C, 2), verdict: solves ? "solves it" : "does not solve it", ivp: `y(${q.x0}) = ${q.y0}`, hits: hits ? "yes" : "no" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: `${q.eq}  (order ${q.order})` },
            { label: "candidate", value: c.name, color: cy },
            { label: "worst residual (LHS − RHS)", value: res < 0.01 ? "≈ 0" : n2(res, 4), color: cr },
            { label: "verdict", value: solves ? "a solution for this C" : "not a solution" },
            { label: `passes through (${q.x0}, ${q.y0})?`, value: hits ? "yes: a particular solution" : `no (y = ${n2(yAt, 3)})`, color: cp },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {ODES.map((o, k) => (
              <Btn
                key={o.eq}
                active={k === i}
                onClick={() => {
                  setI(k);
                  setJ(0);
                  setC(1);
                }}
              >
                {o.eq}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {q.cands.map((cd, k) => (
              <Btn key={cd.name} active={k === j} onClick={() => setJ(k)}>
                {cd.name}
              </Btn>
            ))}
          </div>
          <Slider label="constant C" value={C} min={-3} max={6} step={0.01} onChange={setC} color={cy} />
        </>
      }
    >
      <Stage frame={frame} label={`${c.name} tested against ${q.eq}`}>
        {[-2, -1, 0.5, 2, 4].map((k) => (
          <Plot key={k} f={(x) => c.y(x, k)} color={cy} width={1} opacity={0.25} />
        ))}
        <Plot f={(x) => c.y(x, C)} color={cy} width={3} />
        <circle cx={frame.X(q.x0)} cy={frame.Y(q.y0)} r={6} fill={cp} />
        <Label x={q.x0} y={q.y0} dy={-14} color={cp} size={11}>
          ({q.x0}, {q.y0})
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        Faint curves: other members of the family (other C). A solution makes the residual vanish for every x. The initial condition picks out one member: the particular solution.
      </div>
    </Panel>
  );
}

/* ================= 4.2 Slope fields and Euler's method ================= */

export const FIELDS: { name: string; f: F2; frame: [number, number, number, number] }[] = [
  { name: "y′ = x − y", f: (x, y) => x - y, frame: [-3, 3, -3, 3] },
  { name: "y′ = y", f: (_x, y) => y, frame: [-3, 3, -3, 3] },
  { name: "y′ = x² + y² − 1", f: (x, y) => x * x + y * y - 1, frame: [-2, 2, -2, 2] },
  { name: "y′ = sin(x) · y", f: (x, y) => Math.sin(x) * y, frame: [-4, 4, -3, 3] },
];

export function SlopeField() {
  const cf = useColor("field");
  const ce = useColor("euler");
  const ct = useColor("true");
  const [i, setI] = useState(0);
  const [p, setP] = useState<[number, number]>([-2, 1]);
  const [h, setH] = useState(0.5);
  const q = FIELDS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const xEnd = q.frame[1];
  const eu = euler(q.f, p[0], p[1], h, xEnd);
  const tr = rk4(q.f, p[0], p[1], xEnd, 600);
  const back = rk4(q.f, p[0], p[1], q.frame[0], 600);
  const eEnd = eu[eu.length - 1];
  const tEnd = rk4(q.f, p[0], p[1], eEnd[0], 800).at(-1)!;
  usePublish({ eq: q.name, x0: n2(p[0], 2), y0: n2(p[1], 2), h: n2(h, 2), steps: eu.length - 1, xe: n2(eEnd[0], 2), eulerY: n2(eEnd[1], 4), trueY: n2(tEnd[1], 4), err: n2(eEnd[1] - tEnd[1], 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "start", value: `(${n2(p[0], 2)}, ${n2(p[1], 2)})` },
            { label: `Euler, ${eu.length - 1} steps of h = ${n2(h, 2)}`, value: `y(${n2(eEnd[0], 2)}) ≈ ${n2(eEnd[1], 4)}`, color: ce },
            { label: "true solution", value: `y(${n2(eEnd[0], 2)}) = ${n2(tEnd[1], 4)}`, color: ct },
            { label: "Euler's error", value: n2(eEnd[1] - tEnd[1], 4) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {FIELDS.map((fd, k) => (
              <Btn key={fd.name} active={k === i} onClick={() => setI(k)}>
                {fd.name}
              </Btn>
            ))}
          </div>
          <Slider label="Euler step h" value={h} min={0.05} max={1} step={0.05} onChange={setH} color={ce} />
          <p className={`text-[0.8rem] ${dim}`}>Drag the starting point anywhere.</p>
        </>
      }
    >
      <Stage frame={frame} label={`Slope field of ${q.name} with a solution through (${n2(p[0], 2)}, ${n2(p[1], 2)})`}>
        <Field f={q.f} frame={frame} color={cf} />
        <path d={path(back, frame)} fill="none" stroke={ct} strokeWidth={2.5} opacity={0.6} />
        <path d={path(tr, frame)} fill="none" stroke={ct} strokeWidth={2.5} />
        <path d={path(eu, frame)} fill="none" stroke={ce} strokeWidth={2} />
        {eu.map(([x, y], k) => (y > q.frame[2] && y < q.frame[3] ? <circle key={k} cx={frame.X(x)} cy={frame.Y(y)} r={3} fill={ce} /> : null))}
        <Handle x={p[0]} y={p[1]} color={ct} label="starting point" onMove={(x, y) => setP([Math.round(x * 10) / 10, Math.round(y * 10) / 10])} />
      </Stage>
      <div className={foot} style={footStyle}>
        Every mark is the slope the equation demands at that point. A solution curve follows the marks. Euler walks in straight steps along the slope where it stands, so it drifts off when the field bends.
      </div>
    </Panel>
  );
}

/* ================= 4.3 Separable: Newton's law of cooling ================= */

/** T(t) = Tₐ + (T₀ − Tₐ) e^(−kt). */
export const cooling = (T0: number, Ta: number, k: number, t: number) => Ta + (T0 - Ta) * Math.exp(-k * t);
/** Time to reach temperature T (NaN if never). */
export function coolTime(T0: number, Ta: number, k: number, T: number): number {
  const r = (T - Ta) / (T0 - Ta);
  return r > 0 && r <= 1 ? -Math.log(r) / k : NaN;
}

export function Cooling() {
  const cT = useColor("T");
  const ca = useColor("room");
  const cg = useColor("goal");
  const [T0, setT0] = useState(90);
  const [Ta, setTa] = useState(20);
  const [k, setK] = useState(0.08);
  const [goal, setGoal] = useState(60);
  const frame = useMemo(() => makeFrame(-2, 60, -5, 105, 560, 340), []);
  const tg = coolTime(T0, Ta, k, goal);
  usePublish({ T0: n2(T0, 0), Ta: n2(Ta, 0), k: n2(k, 3), goal: n2(goal, 0), tg: Number.isFinite(tg) ? n2(tg, 2) : "never", T10: n2(cooling(T0, Ta, k, 10), 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "dT/dt = −k(T − Tₐ)", value: `k = ${n2(k, 3)}` },
            { label: "solution", value: `T = ${n2(Ta, 0)} + ${n2(T0 - Ta, 0)}e^(−${n2(k, 3)}t)`, color: cT },
            { label: "T after 10 min", value: `${n2(cooling(T0, Ta, k, 10), 2)}°`, color: cT },
            { label: `time to reach ${n2(goal, 0)}°`, value: Number.isFinite(tg) ? `${n2(tg, 2)} min` : "never", color: cg },
          ]}
        />
      }
      controls={
        <>
          <Slider label="start T₀ (°C)" value={T0} min={0} max={100} step={1} onChange={setT0} color={cT} format={(v) => `${v}°`} />
          <Slider label="room Tₐ (°C)" value={Ta} min={0} max={40} step={1} onChange={setTa} color={ca} format={(v) => `${v}°`} />
          <Slider label="rate k (per min)" value={k} min={0.01} max={0.3} step={0.005} onChange={setK} />
          <Slider label="target temperature" value={goal} min={0} max={100} step={1} onChange={setGoal} color={cg} format={(v) => `${v}°`} />
        </>
      }
    >
      <Stage frame={frame} step={10} stepY={20} label={`Cooling from ${T0} degrees in a ${Ta} degree room`}>
        <Seg x1={0} y1={Ta} x2={60} y2={Ta} color={ca} dash="6 4" width={1.6} />
        <Seg x1={0} y1={goal} x2={60} y2={goal} color={cg} dash="2 4" width={1.2} />
        <Plot f={(t) => cooling(T0, Ta, k, t)} color={cT} width={3} from={0} to={60} />
        {Number.isFinite(tg) && tg <= 60 && <circle cx={frame.X(tg)} cy={frame.Y(goal)} r={5} fill={cg} />}
        <Label x={58} y={Ta + 4} anchor="end" color={ca} size={11}>
          room
        </Label>
        <Label x={58} y={-2} anchor="end" size={10}>
          minutes
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        The gap to room temperature shrinks by the same fraction every minute. Separate the variables: dT/(T − Tₐ) = −k dt, integrate, and that exponential falls out.
      </div>
    </Panel>
  );
}

/* ================= 4.4 The logistic equation ================= */

/** P(t) = K P₀ e^(rt) / (K + P₀(e^(rt) − 1)). */
export const logistic = (P0: number, r: number, K: number, t: number) => (K * P0 * Math.exp(r * t)) / (K + P0 * (Math.exp(r * t) - 1));

export function Logistic() {
  const cP = useColor("P");
  const cK = useColor("K");
  const cf = useColor("field");
  const [r, setR] = useState(0.5);
  const [K, setK] = useState(80);
  const [P0, setP0] = useState(5);
  const frame = useMemo(() => makeFrame(-0.5, 20, -5, 125, 560, 360), []);
  const f: F2 = (_t, P) => r * P * (1 - P / K);
  const tHalf = P0 < K / 2 ? Math.log((K - P0) / P0) / r : NaN;
  usePublish({ r: n2(r, 2), K: n2(K, 0), P0: n2(P0, 0), tHalf: Number.isFinite(tHalf) ? n2(tHalf, 2) : "—", maxRate: n2((r * K) / 4, 2), P10: n2(logistic(P0, r, K, 10), 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "dP/dt = rP(1 − P/K)", value: `r = ${n2(r, 2)}, K = ${n2(K, 0)}` },
            { label: "P(10)", value: n2(logistic(P0, r, K, 10), 2), color: cP },
            { label: "fastest growth (at P = K/2)", value: `${n2((r * K) / 4, 2)} per unit time`, color: cK },
            { label: "time to reach K/2", value: Number.isFinite(tHalf) ? n2(tHalf, 2) : "starts above K/2" },
          ]}
        />
      }
      controls={
        <>
          <Slider label="growth rate r" value={r} min={0.1} max={1.5} step={0.05} onChange={setR} color={cP} />
          <Slider label="carrying capacity K" value={K} min={20} max={110} step={1} onChange={setK} color={cK} format={(v) => String(v)} />
          <p className={`text-[0.8rem] ${dim}`}>Drag the starting population on the vertical axis, even above K.</p>
        </>
      }
    >
      <Stage frame={frame} step={2} stepY={20} label={`Logistic growth with r = ${n2(r, 2)}, K = ${K}, starting at ${n2(P0, 0)}`}>
        <Field f={f} frame={frame} nx={20} ny={13} color={cf} />
        <Seg x1={0} y1={K} x2={20} y2={K} color={cK} dash="7 4" width={1.8} />
        <Seg x1={0} y1={K / 2} x2={20} y2={K / 2} color={cK} dash="2 5" width={1} />
        <Plot f={(t) => logistic(P0, r, K, t)} color={cP} width={3} from={0} to={20} />
        {Number.isFinite(tHalf) && tHalf < 20 && <circle cx={frame.X(tHalf)} cy={frame.Y(K / 2)} r={5} fill={cK} />}
        <Handle x={0} y={P0} color={cP} label="starting population" onMove={(_x, y) => setP0(Math.max(1, Math.min(120, Math.round(y))))} constrain={(_x, y) => [0, y]} />
        <Label x={19.5} y={K + 4} anchor="end" color={cK} size={11}>
          K
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        Below K the slopes point up; above K, down; at K they are flat. Every starting population (except 0) is drawn to K. The curve is steepest where it crosses K/2: the inflection point.
      </div>
    </Panel>
  );
}

/* ================= 4.5 Integrating factors ================= */

export const LINEARS: {
  name: string;
  p: string;
  mu: string;
  P: (x: number) => number;
  Q: (x: number) => number;
  sol: (x: number, y0: number) => number;
  formula: (y0: number) => string;
  x0: number;
  frame: [number, number, number, number];
  steady: string;
}[] = [
  {
    name: "y′ + y = x",
    p: "1",
    mu: "eˣ",
    P: () => 1,
    Q: (x) => x,
    sol: (x, y0) => x - 1 + (y0 + 1) * Math.exp(-x),
    formula: (y0) => `y = x − 1 + ${n2(y0 + 1, 2)}e^(−x)`,
    x0: 0,
    frame: [-0.5, 6, -2, 6],
    steady: "y → x − 1 (the line)",
  },
  {
    name: "y′ + 2y = 4",
    p: "2",
    mu: "e^(2x)",
    P: () => 2,
    Q: () => 4,
    sol: (x, y0) => 2 + (y0 - 2) * Math.exp(-2 * x),
    formula: (y0) => `y = 2 + ${n2(y0 - 2, 2)}e^(−2x)`,
    x0: 0,
    frame: [-0.5, 4, -1, 6],
    steady: "y → 2",
  },
  {
    name: "y′ + y/x = 3x (x > 0)",
    p: "1/x",
    mu: "x",
    P: (x) => 1 / x,
    Q: (x) => 3 * x,
    sol: (x, y0) => x * x + (y0 - 1) / x,
    formula: (y0) => `y = x² + ${n2(y0 - 1, 2)}/x`,
    x0: 1,
    frame: [0, 3, -2, 9],
    steady: "y → x² (the parabola)",
  },
];

export function IntegratingFactor() {
  const cy = useColor("y");
  const cm = useColor("mu");
  const cn = useColor("check");
  const [i, setI] = useState(0);
  const [y0, setY0] = useState(3);
  const q = LINEARS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 360), [q]);
  const f: F2 = (x, y) => q.Q(x) - q.P(x) * y;
  const num = rk4(f, q.x0, y0, q.frame[1], 400);
  const end = num[num.length - 1];
  const gap = Math.abs(end[1] - q.sol(end[0], y0));
  usePublish({ eq: q.name, p: q.p, mu: q.mu, y0: n2(y0, 2), formula: q.formula(y0), steady: q.steady, gap: gap.toExponential(1) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "standard form y′ + p(x)y = q(x)", value: `p(x) = ${q.p}` },
            { label: "integrating factor μ = e^(∫p dx)", value: q.mu, color: cm },
            { label: "solution", value: q.formula(y0), color: cy },
            { label: "long run", value: q.steady },
            { label: "numeric check (RK4 vs formula)", value: gap.toExponential(1), color: cn },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {LINEARS.map((l, k) => (
              <Btn
                key={l.name}
                active={k === i}
                onClick={() => {
                  setI(k);
                  setY0(3);
                }}
              >
                {l.name}
              </Btn>
            ))}
          </div>
          <p className={`text-[0.8rem] ${dim}`}>Drag the initial value y({q.x0}).</p>
        </>
      }
    >
      <Stage frame={frame} label={`Solutions of ${q.name}`}>
        <Field f={f} frame={frame} nx={18} ny={12} />
        {[-1, 0, 1, 2, 5].map((k) => (
          <Plot key={k} f={(x) => q.sol(x, k)} color={cy} width={1} opacity={0.25} from={Math.max(q.x0 === 1 ? 0.05 : q.frame[0], q.frame[0])} to={q.frame[1]} />
        ))}
        <Plot f={(x) => q.sol(x, y0)} color={cy} width={3} from={q.x0 === 1 ? 0.1 : q.frame[0]} to={q.frame[1]} />
        {num.filter((_, k) => k % 40 === 0).map(([x, y], k) => (
          <circle key={k} cx={frame.X(x)} cy={frame.Y(y)} r={3.5} fill="none" stroke={cn} strokeWidth={1.5} />
        ))}
        <Handle x={q.x0} y={y0} color={cy} label="initial value" onMove={(_x, y) => setY0(Math.round(y * 10) / 10)} constrain={(_x, y) => [q.x0, y]} />
      </Stage>
      <div className={foot} style={footStyle}>
        Multiply by μ and the left side becomes one derivative, (μy)′ = μq, which you integrate. The circles are a numerical solver walking the same equation: they land on the formula.
      </div>
    </Panel>
  );
}
