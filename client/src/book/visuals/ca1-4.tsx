/**
 * Instruments for Calculus Volume 1, Chapter 4 (Applications of Derivatives).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { deriv } from "./ca1-3";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/* ---------- pure helpers (tested) ---------- */

/** Roots of g on [a, b] by scanning for sign changes and bisecting. */
export function rootsOn(g: (x: number) => number, a: number, b: number, n = 2000): number[] {
  const out: number[] = [];
  const step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    let lo = a + i * step;
    let hi = lo + step;
    const [ga, gb] = [g(lo), g(hi)];
    if (!Number.isFinite(ga) || !Number.isFinite(gb)) continue;
    if (ga === 0) {
      if (!out.some((r) => Math.abs(r - lo) < 1e-6)) out.push(lo);
      continue;
    }
    if (ga * gb > 0) continue;
    for (let k = 0; k < 50; k++) {
      const mid = (lo + hi) / 2;
      if (g(lo) * g(mid) <= 0) hi = mid;
      else lo = mid;
    }
    const r = (lo + hi) / 2;
    if (!out.some((s) => Math.abs(s - r) < 1e-6)) out.push(r);
  }
  return out;
}

/** Newton iterates x₀, x₁, … for f with derivative df. */
export function newton(f: (x: number) => number, df: (x: number) => number, x0: number, steps: number): number[] {
  const xs = [x0];
  for (let k = 0; k < steps; k++) {
    const x = xs[xs.length - 1];
    const d = df(x);
    if (!Number.isFinite(d) || Math.abs(d) < 1e-12) break;
    xs.push(x - f(x) / d);
  }
  return xs;
}

/* ================= 4.1 Related rates: the sliding ladder ================= */

export function SlidingLadder() {
  const cx = useColor("x");
  const cy = useColor("y");
  const cl = useColor("ladder");
  const [L, setL] = useState(10);
  const [x, setX] = useState(6);
  const [rate, setRate] = useState(1);
  const xx = Math.min(x, L - 0.05);
  const y = Math.sqrt(L * L - xx * xx);
  const dydt = (-xx / y) * rate;
  const S = 26;
  const ox = 70;
  const oy = 300;
  usePublish({ L, x: n2(xx, 2), y: n2(y, 3), dxdt: rate, dydt: n2(dydt, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "bottom x (from wall)", value: `${n2(xx, 2)} m`, color: cx },
            { label: "top y (height)", value: `${n2(y, 3)} m`, color: cy },
            { label: "dx/dt (pulled out)", value: `${n2(rate, 2)} m/s`, color: cx },
            { label: "dy/dt = −(x/y)·dx/dt", value: `${n2(dydt, 4)} m/s`, color: cy },
          ]}
        />
      }
      controls={
        <>
          <Slider label="ladder length L" value={L} min={5} max={12} step={0.5} onChange={setL} color={cl} />
          <Slider label="bottom distance x" value={xx} min={0.5} max={L - 0.1} step={0.05} onChange={setX} color={cx} format={(v) => v.toFixed(2)} />
          <Slider label="dx/dt" value={rate} min={0.2} max={3} step={0.1} onChange={setRate} color={cx} />
        </>
      }
    >
      <div className="p-3" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 330" className="w-full" role="img" aria-label={`Ladder: bottom ${n2(xx, 1)} m out, top ${n2(y, 1)} m high, falling at ${n2(-dydt, 2)} m/s`}>
          <line x1={ox} x2={ox} y1={oy} y2={oy - 12.5 * S} style={{ stroke: "var(--lab-dim)" }} strokeWidth={3} />
          <line x1={ox} x2={ox + 13 * S} y1={oy} y2={oy} style={{ stroke: "var(--lab-dim)" }} strokeWidth={3} />
          <line x1={ox + xx * S} y1={oy} x2={ox} y2={oy - y * S} stroke={cl} strokeWidth={6} strokeLinecap="round" />
          <line x1={ox} x2={ox + xx * S} y1={oy + 14} y2={oy + 14} stroke={cx} strokeWidth={2} />
          <text x={ox + (xx * S) / 2} y={oy + 28} textAnchor="middle" fontSize={12} fill={cx} fontFamily="IBM Plex Mono, monospace">
            x = {n2(xx, 2)}
          </text>
          <line x1={ox - 14} x2={ox - 14} y1={oy} y2={oy - y * S} stroke={cy} strokeWidth={2} />
          <text x={ox - 20} y={oy - (y * S) / 2} textAnchor="end" fontSize={12} fill={cy} fontFamily="IBM Plex Mono, monospace">
            y = {n2(y, 2)}
          </text>
          <line x1={ox + 6} x2={ox + 6} y1={oy - y * S} y2={oy - y * S + Math.min(80, -dydt * 20)} stroke={cy} strokeWidth={3} />
          <line x1={ox + xx * S} x2={ox + xx * S + rate * 20} y1={oy - 8} y2={oy - 8} stroke={cx} strokeWidth={3} />
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        x² + y² = L² at every instant. Differentiate with respect to time: 2x·dx/dt + 2y·dy/dt = 0. Pull the bottom out steadily and the top falls ever faster as it nears the ground.
      </div>
    </Panel>
  );
}

/* ================= 4.2 Linearization and differentials ================= */

const LINS: { name: string; f: (x: number) => number; a: number; frame: [number, number, number, number] }[] = [
  { name: "√x at a = 4", f: Math.sqrt, a: 4, frame: [0, 9, -0.5, 3.5] },
  { name: "sin x at a = 0", f: Math.sin, a: 0, frame: [-2, 2, -1.5, 1.5] },
  { name: "eˣ at a = 0", f: Math.exp, a: 0, frame: [-2, 2, -0.5, 5] },
  { name: "x³ at a = 2", f: (x) => x ** 3, a: 2, frame: [0, 3, -1, 20] },
];

export function Linearization() {
  const cf = useColor("f");
  const cl = useColor("lin");
  const cd = useColor("dy");
  const [i, setI] = useState(0);
  const [dx, setDx] = useState(0.5);
  const q = LINS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const m = deriv(q.f, q.a);
  const fa = q.f(q.a);
  const dy = m * dx;
  const Dy = q.f(q.a + dx) - fa;
  usePublish({ f: q.name, dx: n2(dx, 3), dy: n2(dy, 5), Dy: n2(Dy, 5), err: n2(Dy - dy, 5), pct: n2(Math.abs((Dy - dy) / (q.f(q.a + dx) || 1)) * 100, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "dy = f′(a)·dx (tangent)", value: n2(dy, 5), color: cl },
            { label: "Δy (actual change)", value: n2(Dy, 5), color: cf },
            { label: "error Δy − dy", value: n2(Dy - dy, 5), color: cd },
            { label: "L(x) = f(a) + f′(a)(x − a)", value: `${n2(fa, 3)} + ${n2(m, 3)}(x − ${q.a})`, color: cl },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {LINS.map((l, j) => (
              <Btn key={l.name} active={j === i} onClick={() => setI(j)}>
                {l.name}
              </Btn>
            ))}
          </div>
          <Slider label="dx" value={dx} min={-1.5} max={1.5} step={0.01} onChange={setDx} color={cd} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] - q.frame[0] > 5 ? 1 : 0.5} stepY={q.frame[3] > 10 ? 4 : q.frame[3] > 3 ? 1 : 0.5} label={`Linearization of ${q.name}`}>
        <Plot f={q.f} from={q.name.startsWith("√") ? 0 : undefined} color={cf} width={3} />
        <Plot f={(x) => fa + m * (x - q.a)} color={cl} width={2} dash="6 4" />
        <Seg x1={q.a} y1={fa} x2={q.a + dx} y2={fa} color="var(--lab-dim)" width={1.2} />
        <Seg x1={q.a + dx} y1={fa} x2={q.a + dx} y2={fa + dy} color={cl} width={3} />
        <Seg x1={q.a + dx} y1={fa + dy} x2={q.a + dx} y2={fa + Dy} color={cd} width={3} />
        <circle cx={frame.X(q.a)} cy={frame.Y(fa)} r={5} fill={cf} />
        <Label x={q.a + dx} y={fa + dy / 2} dy={4} anchor={dx >= 0 ? "start" : "end"} color={cl}>
          {dx >= 0 ? "  dy" : "dy  "}
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The tangent line is the best straight-line stand-in for f near a. Its rise dy approximates the true change Δy; the gap (in a third colour) shrinks like dx² as dx shrinks.
      </div>
    </Panel>
  );
}

/* ================= 4.3 Extrema on a closed interval ================= */

const EXT: { name: string; f: (x: number) => number; frame: [number, number, number, number] }[] = [
  { name: "x³ − 3x²", f: (x) => x ** 3 - 3 * x * x, frame: [-1.5, 3.5, -6, 3] },
  { name: "x⁴ − 4x² + 1", f: (x) => x ** 4 - 4 * x * x + 1, frame: [-2.4, 2.4, -4, 8] },
  { name: "sin x + x/3", f: (x) => Math.sin(x) + x / 3, frame: [-1, 7, -1.5, 3.5] },
];

export function ExtremaInterval() {
  const cf = useColor("f");
  const cc = useColor("crit");
  const cmax = useColor("max");
  const cmin = useColor("min");
  const [i, setI] = useState(0);
  const q = EXT[i];
  const [a, setA] = useState(-1);
  const [b, setB] = useState(3);
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const crit = rootsOn((x) => deriv(q.f, x), lo, hi, 800).filter((x) => x > lo + 1e-6 && x < hi - 1e-6);
  const cands = [lo, ...crit, hi].map((x) => ({ x, y: q.f(x) }));
  const max = cands.reduce((p, c) => (c.y > p.y ? c : p));
  const min = cands.reduce((p, c) => (c.y < p.y ? c : p));
  usePublish({ f: q.name, a: n2(lo, 2), b: n2(hi, 2), crit: crit.map((x) => n2(x, 3)).join(", ") || "none", max: `${n2(max.y, 3)} at x = ${n2(max.x, 3)}`, min: `${n2(min.y, 3)} at x = ${n2(min.x, 3)}` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "critical points inside", value: crit.map((x) => n2(x, 3)).join(", ") || "none", color: cc },
            { label: "absolute max", value: `${n2(max.y, 3)} at x = ${n2(max.x, 3)}`, color: cmax },
            { label: "absolute min", value: `${n2(min.y, 3)} at x = ${n2(min.x, 3)}`, color: cmin },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {EXT.map((e, j) => (
              <Btn
                key={e.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setA(e.frame[0] + 0.5);
                  setB(e.frame[1] - 0.5);
                }}
              >
                {e.name}
              </Btn>
            ))}
          </div>
          <p className={`text-[0.8rem] ${dim}`}>Drag the two endpoint handles on the axis.</p>
        </>
      }
    >
      <Stage frame={frame} label={`Extrema of ${q.name} on [${n2(lo, 2)}, ${n2(hi, 2)}]`}>
        <rect x={frame.X(lo)} y={frame.Y(q.frame[3])} width={frame.X(hi) - frame.X(lo)} height={frame.Y(q.frame[2]) - frame.Y(q.frame[3])} fill={cf} opacity={0.06} />
        <Plot f={q.f} color="var(--lab-dim)" width={1.2} dash="3 4" />
        <Plot f={q.f} from={lo} to={hi} color={cf} width={3.5} />
        {cands.map((c) => (
          <circle key={c.x} cx={frame.X(c.x)} cy={frame.Y(c.y)} r={c === max || c === min ? 7 : 4.5} fill={c === max ? cmax : c === min ? cmin : cc} />
        ))}
        <Handle x={a} y={q.frame[2] + 0.4} color={cf} label="left end" onMove={(x) => setA(Math.round(x * 20) / 20)} constrain={(x) => [x, q.frame[2] + 0.4]} r={6} />
        <Handle x={b} y={q.frame[2] + 0.4} color={cf} label="right end" onMove={(x) => setB(Math.round(x * 20) / 20)} constrain={(x) => [x, q.frame[2] + 0.4]} r={6} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        On a closed interval, a continuous function&apos;s highest and lowest values occur at a critical point (f′ = 0) or at an endpoint. Check all the candidates and compare.
      </div>
    </Panel>
  );
}

/* ================= 4.4 The Mean Value Theorem ================= */

const frameMV = makeFrame(-0.5, 4.5, -2, 6, 560, 400);

export function MeanValue() {
  const cf = useColor("f");
  const cs = useColor("secant");
  const ct = useColor("tangent");
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(3.5);
  const f = (x: number) => 0.4 * x ** 3 - 2 * x * x + 2 * x + 2;
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const m = (f(hi) - f(lo)) / (hi - lo || 1);
  const cs_ = rootsOn((x) => deriv(f, x) - m, lo, hi, 600).filter((x) => x > lo + 1e-6 && x < hi - 1e-6);
  usePublish({ a: n2(lo, 2), b: n2(hi, 2), m: n2(m, 4), c: cs_.map((x) => n2(x, 3)).join(", ") || "none" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "average slope (secant)", value: n2(m, 4), color: cs },
            { label: "points c with f′(c) = that", value: cs_.map((x) => n2(x, 3)).join(", ") || "none", color: ct },
          ]}
        />
      }
      controls={<p className={`text-[0.8rem] ${dim}`}>Drag the endpoints a and b along the curve.</p>}
    >
      <Stage frame={frameMV} label={`Mean value theorem on [${n2(lo, 2)}, ${n2(hi, 2)}]`}>
        <Plot f={f} color={cf} width={3} />
        <Seg x1={lo} y1={f(lo)} x2={hi} y2={f(hi)} color={cs} width={2.5} />
        {cs_.map((c) => (
          <g key={c}>
            <Plot f={(x) => f(c) + m * (x - c)} from={c - 1} to={c + 1} color={ct} width={2} dash="6 4" />
            <circle cx={frameMV.X(c)} cy={frameMV.Y(f(c))} r={6} fill={ct} />
          </g>
        ))}
        <Handle x={a} y={f(a)} color={cs} label="a" onMove={(x) => setA(Math.round(x * 20) / 20)} constrain={(x) => [x, f(x)]} />
        <Handle x={b} y={f(b)} color={cs} label="b" onMove={(x) => setB(Math.round(x * 20) / 20)} constrain={(x) => [x, f(x)]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        For a smooth curve, somewhere between a and b the tangent is parallel to the secant: the instantaneous rate equals the average rate at least once. If f(a) = f(b), that&apos;s Rolle&apos;s theorem: a flat tangent.
      </div>
    </Panel>
  );
}

/* ================= 4.7 Optimisation: the open box ================= */

export function OptimizeBox() {
  const cv = useColor("vol");
  const cb = useColor("best");
  const [W, setW] = useState(12);
  const [H, setH] = useState(12);
  const [x, setX] = useState(1);
  const V = (t: number) => t * (W - 2 * t) * (H - 2 * t);
  const xmax = Math.min(W, H) / 2;
  const crit = rootsOn((t) => deriv(V, t), 0.001, xmax - 0.001, 600);
  const best = crit.reduce((p, c) => (V(c) > V(p) ? c : p), crit[0] ?? 0);
  const vmax = V(best);
  const frame = useMemo(() => makeFrame(0, xmax, 0, vmax * 1.15, 560, 300), [xmax, vmax]);
  const S = 14;
  usePublish({ W, H, x: n2(x, 2), V: n2(V(x), 2), best: n2(best, 3), vmax: n2(vmax, 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `volume at x = ${n2(x, 2)}`, value: n2(V(x), 2), color: cv },
            { label: "best cut (V′ = 0)", value: `x = ${n2(best, 3)}`, color: cb },
            { label: "largest volume", value: n2(vmax, 2), color: cb },
          ]}
        />
      }
      controls={
        <>
          <Slider label="sheet width" value={W} min={6} max={20} step={1} onChange={setW} />
          <Slider label="sheet length" value={H} min={6} max={20} step={1} onChange={setH} />
          <Slider label="corner cut x" value={Math.min(x, xmax - 0.05)} min={0.05} max={xmax - 0.05} step={0.05} onChange={setX} color={cv} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <div className="grid gap-2 p-3 sm:grid-cols-[1fr_1.4fr]" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox={`0 0 ${W * S + 20} ${H * S + 20}`} className="w-full max-w-[260px]" role="img" aria-label={`Sheet ${W} by ${H} with corner squares of side ${n2(x, 2)} cut out`}>
          <rect x={10} y={10} width={W * S} height={H * S} fill="none" style={{ stroke: "var(--lab-dim)" }} />
          {[
            [10, 10],
            [10 + (W - x) * S, 10],
            [10, 10 + (H - x) * S],
            [10 + (W - x) * S, 10 + (H - x) * S],
          ].map(([px, py], k) => (
            <rect key={k} x={px} y={py} width={x * S} height={x * S} fill={cv} opacity={0.5} />
          ))}
          <rect x={10 + x * S} y={10 + x * S} width={(W - 2 * x) * S} height={(H - 2 * x) * S} fill={cb} opacity={0.15} stroke={cb} strokeDasharray="4 3" />
        </svg>
        <Stage frame={frame} step={Math.max(0.5, Math.round(xmax / 6))} stepY={Math.max(10, Math.round(vmax / 50) * 10)} label="Volume against cut size">
          <Plot f={V} from={0} to={xmax} color={cv} width={3} />
          <circle cx={frame.X(best)} cy={frame.Y(vmax)} r={6} fill={cb} />
          <circle cx={frame.X(x)} cy={frame.Y(V(x))} r={6} fill={cv} />
        </Stage>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Cut squares from the corners and fold up the sides. Too small a cut makes a shallow tray; too big a cut leaves no base. V(x) = x(W − 2x)(L − 2x) peaks where V′(x) = 0.
      </div>
    </Panel>
  );
}

/* ================= 4.8 L'Hôpital's rule: zoom until the curves are lines ================= */

const LH: { name: string; f: (x: number) => number; g: (x: number) => number; limit: number }[] = [
  { name: "sin x / x", f: Math.sin, g: (x) => x, limit: 1 },
  { name: "(eˣ − 1)/x", f: (x) => Math.exp(x) - 1, g: (x) => x, limit: 1 },
  { name: "(1 − cos x)/x²", f: (x) => 1 - Math.cos(x), g: (x) => x * x, limit: 0.5 },
  { name: "ln(1 + 2x)/x", f: (x) => Math.log(1 + 2 * x), g: (x) => x, limit: 2 },
];

export function LHopital() {
  const cf = useColor("f");
  const cg = useColor("g");
  const cr = useColor("ratio");
  const [i, setI] = useState(0);
  const [z, setZ] = useState(1);
  const q = LH[i];
  const frame = useMemo(() => makeFrame(-z, z, -z * 1.6, z * 1.6, 560, 380), [z]);
  const x = z / 2;
  usePublish({ name: q.name, zoom: n2(z, 3), ratio: n2(q.f(x) / q.g(x), 5), slopes: `${n2(deriv(q.f, 0), 3)} / ${n2(deriv(q.g, 0), 3)}`, limit: n2(q.limit, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `f/g at x = ${n2(x, 4)}`, value: n2(q.f(x) / q.g(x), 5), color: cr },
            { label: "f′(0)/g′(0)", value: Number.isFinite(deriv(q.f, 0) / deriv(q.g, 0)) && Math.abs(deriv(q.g, 0)) > 1e-6 ? n2(deriv(q.f, 0) / deriv(q.g, 0), 5) : "0/0 again: differentiate again", color: cr },
            { label: "the limit", value: n2(q.limit, 4) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {LH.map((l, j) => (
              <Btn key={l.name} active={j === i} onClick={() => setI(j)}>
                {l.name}
              </Btn>
            ))}
          </div>
          <Slider label="zoom: window ±" value={z} min={0.01} max={2} step={0.01} onChange={setZ} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} step={z / 2} stepY={z} label={`${q.name}: numerator and denominator near 0`}>
        <Plot f={q.f} color={cf} width={3} />
        <Plot f={q.g} color={cg} width={3} />
        <Seg x1={x} y1={0} x2={x} y2={q.f(x)} color={cf} width={1.2} dash="3 4" />
        <Label x={z * 0.95} y={q.f(z * 0.95)} dy={-8} anchor="end" color={cf}>
          top
        </Label>
        <Label x={z * 0.95} y={q.g(z * 0.95)} dy={16} anchor="end" color={cg}>
          bottom
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Both top and bottom pass through 0. Zoom in: each looks like its tangent line, so their ratio approaches the ratio of their slopes, f′/g′. That&apos;s L&apos;Hôpital&apos;s rule.
      </div>
    </Panel>
  );
}

/* ================= 4.9 Newton's method ================= */

export const NEWTONS: { name: string; f: (x: number) => number; df: (x: number) => number; x0: number; frame: [number, number, number, number] }[] = [
  { name: "x² − 2 (find √2)", f: (x) => x * x - 2, df: (x) => 2 * x, x0: 1, frame: [-0.5, 3, -3, 7] },
  { name: "cos x − x", f: (x) => Math.cos(x) - x, df: (x) => -Math.sin(x) - 1, x0: 1, frame: [-1, 2.5, -3, 2] },
  { name: "x³ − 2x + 2 (cycles from 0)", f: (x) => x ** 3 - 2 * x + 2, df: (x) => 3 * x * x - 2, x0: 0, frame: [-2.5, 2, -6, 8] },
  { name: "∛x (overshoots)", f: Math.cbrt, df: (x) => 1 / (3 * Math.cbrt(x * x)), x0: 1, frame: [-12, 12, -3, 3] },
];

export function Newton() {
  const cf = useColor("f");
  const ct = useColor("tangent");
  const cx = useColor("iter");
  const [i, setI] = useState(0);
  const [x0, setX0] = useState(NEWTONS[0].x0);
  const [steps, setSteps] = useState(1);
  const q = NEWTONS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const xs = newton(q.f, q.df, x0, steps);
  usePublish({ f: q.name, x0: n2(x0, 3), xs: xs.map((v) => n2(v, 6)).join(" → "), last: n2(xs[xs.length - 1], 8), fx: n2(q.f(xs[xs.length - 1]), 8) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "iterates", value: xs.map((v) => n2(v, 6)).join(" → "), color: cx },
            { label: `f(x${steps})`, value: n2(q.f(xs[xs.length - 1]), 8), color: cf },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {NEWTONS.map((n, j) => (
              <Btn
                key={n.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX0(n.x0);
                  setSteps(1);
                }}
              >
                {n.name}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => setSteps(Math.max(0, steps - 1))}>◀ back</Btn>
            <Btn onClick={() => setSteps(Math.min(8, steps + 1))}>step ▶</Btn>
          </div>
          <p className={`text-[0.8rem] ${dim}`}>Drag the starting point x₀ on the axis.</p>
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 6 ? 2 : 0.5} stepY={q.frame[3] > 4 ? 2 : 1} label={`Newton's method on ${q.name}`}>
        <Plot f={q.f} color={cf} width={3} />
        {xs.slice(0, -1).map((x, k) => (
          <g key={k}>
            <Seg x1={x} y1={0} x2={x} y2={q.f(x)} color={cx} width={1.2} dash="3 3" />
            <Seg x1={x} y1={q.f(x)} x2={xs[k + 1]} y2={0} color={ct} width={2} />
          </g>
        ))}
        {xs.map((x, k) => (
          <circle key={k} cx={frame.X(x)} cy={frame.Y(0)} r={k === xs.length - 1 ? 6 : 4} fill={cx} />
        ))}
        <Handle x={x0} y={0} color={cx} label="starting guess" onMove={(x) => setX0(Math.round(x * 20) / 20)} constrain={(x) => [x, 0]} r={7} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Follow the tangent from the current guess down to the x-axis: that&apos;s the next guess, xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ). Near a root the number of correct digits roughly doubles each step. Two of the presets show how it can fail.
      </div>
    </Panel>
  );
}

/* ================= 4.10 Antiderivatives: a family of curves ================= */

const frameAF = makeFrame(-3, 3, -6, 8, 560, 420);

export function AntiderivFamily() {
  const cf = useColor("family");
  const cp = useColor("pick");
  const [pt, setPt] = useState<[number, number]>([1, 3]);
  const F = (x: number) => x * x; // an antiderivative of f(x) = 2x
  const C = pt[1] - F(pt[0]);
  usePublish({ C: n2(C, 3), point: `(${n2(pt[0], 2)}, ${n2(pt[1], 2)})`, eq: `x² ${C < 0 ? "−" : "+"} ${n2(Math.abs(C), 3)}` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "f(x)", value: "2x" },
            { label: "all antiderivatives", value: "x² + C", color: cf },
            { label: `through (${n2(pt[0], 2)}, ${n2(pt[1], 2)})`, value: `F(x) = x² ${C < 0 ? "−" : "+"} ${n2(Math.abs(C), 3)}`, color: cp },
          ]}
        />
      }
      controls={<p className={`text-[0.8rem] ${dim}`}>Drag the point: it picks one curve from the family (an initial condition).</p>}
    >
      <Stage frame={frameAF} stepY={2} label={`Antiderivatives of 2x, and the one through (${n2(pt[0], 2)}, ${n2(pt[1], 2)})`}>
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((c) => (
          <Plot key={c} f={(x) => F(x) + c} color={cf} width={1.2} opacity={0.6} />
        ))}
        <Plot f={(x) => F(x) + C} color={cp} width={3.5} />
        <Handle x={pt[0]} y={pt[1]} color={cp} label="initial condition" onMove={(x, y) => setPt([Math.round(x * 10) / 10, Math.round(y * 10) / 10])} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Every curve here has slope 2x at each x: they&apos;re vertical shifts of each other, differing by a constant C. One known point fixes C and picks a single solution.
      </div>
    </Panel>
  );
}
