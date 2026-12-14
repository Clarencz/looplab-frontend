/**
 * Instruments for Calculus Volume 1, Chapter 3 (Derivatives).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/** Symmetric difference quotient: a numerical derivative. */
export const deriv = (f: (x: number) => number, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);

/* ================= 3.2 / 3.5 A function and its derivative ================= */

export const DFUNCS: { name: string; f: (x: number) => number; d: (x: number) => number; dd: (x: number) => number; dname: string; frame: [number, number]; y: [number, number]; note?: string }[] = [
  { name: "x²", f: (x) => x * x, d: (x) => 2 * x, dd: () => 2, dname: "2x", frame: [-3, 3], y: [-4, 9] },
  { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, d: (x) => 3 * x * x - 3, dd: (x) => 6 * x, dname: "3x² − 3", frame: [-2.5, 2.5], y: [-6, 6] },
  { name: "sin x", f: Math.sin, d: Math.cos, dd: (x) => -Math.sin(x), dname: "cos x", frame: [-6.5, 6.5], y: [-1.5, 1.5] },
  { name: "eˣ", f: Math.exp, d: Math.exp, dd: Math.exp, dname: "eˣ", frame: [-3, 2], y: [-1, 7] },
  { name: "|x| (corner)", f: Math.abs, d: (x) => (x === 0 ? NaN : Math.sign(x)), dd: () => 0, dname: "−1 or 1, undefined at 0", frame: [-3, 3], y: [-2, 3], note: "corner at 0: no derivative" },
  { name: "∛x (vertical tangent)", f: Math.cbrt, d: (x) => (x === 0 ? NaN : 1 / (3 * Math.cbrt(x * x))), dd: () => NaN, dname: "1/(3x^(2/3))", frame: [-3, 3], y: [-2, 3], note: "vertical tangent at 0: no derivative" },
];

export function DerivativeGraph() {
  const cf = useColor("f");
  const cd = useColor("df");
  const cdd = useColor("ddf");
  const [i, setI] = useState(1);
  const [x, setX] = useState(1);
  const [second, setSecond] = useState(false);
  const q = DFUNCS[i];
  const top = useMemo(() => makeFrame(q.frame[0], q.frame[1], q.y[0], q.y[1], 560, 260), [q]);
  const dvals = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let t = q.frame[0]; t <= q.frame[1]; t += (q.frame[1] - q.frame[0]) / 200) {
      const v = q.d(t);
      if (Number.isFinite(v) && Math.abs(v) < 20) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    const pad = Math.max(0.5, (hi - lo) * 0.15);
    return [Math.min(lo, -1) - pad, Math.max(hi, 1) + pad] as [number, number];
  }, [q]);
  const bottom = useMemo(() => makeFrame(q.frame[0], q.frame[1], dvals[0], dvals[1], 560, 220), [q, dvals]);
  const m = q.d(x);
  usePublish({ f: q.name, df: q.dname, x: n2(x, 2), fx: n2(q.f(x), 3), slope: Number.isFinite(m) ? n2(m, 3) : "undefined", note: q.note ?? "smooth everywhere" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "f(x)", value: q.name, color: cf },
            { label: "f′(x)", value: q.dname, color: cd },
            { label: `slope at x = ${n2(x, 2)}`, value: Number.isFinite(m) ? n2(m, 3) : "undefined", color: cd },
            ...(second ? [{ label: "f″(x) (concavity)", value: Number.isFinite(q.dd(x)) ? n2(q.dd(x), 3) : "undefined", color: cdd }] : []),
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {DFUNCS.map((d, j) => (
              <Btn key={d.name} active={j === i} onClick={() => setI(j)}>
                {d.name}
              </Btn>
            ))}
          </div>
          <Slider label="x" value={x} min={q.frame[0] + 0.1} max={q.frame[1] - 0.1} step={0.05} onChange={setX} format={(v) => v.toFixed(2)} />
          <Btn active={second} onClick={() => setSecond(!second)}>
            {second ? "hide" : "show"} f″
          </Btn>
        </>
      }
    >
      <Stage frame={top} step={q.frame[1] > 4 ? Math.PI / 2 : 1} stepY={q.y[1] > 4 ? 2 : 0.5} label={`Graph of ${q.name} with tangent at x = ${n2(x, 2)}`}>
        <Plot f={q.f} color={cf} width={3} />
        {Number.isFinite(m) && <Plot f={(t) => q.f(x) + m * (t - x)} color={cd} width={1.8} dash="6 5" />}
        <Handle x={x} y={q.f(x)} color={cf} label="point on f" onMove={(nx) => setX(Math.round(nx * 20) / 20)} constrain={(nx) => [nx, q.f(nx)]} />
      </Stage>
      <div className="border-t border-[color:var(--lab-line)]" />
      <Stage frame={bottom} step={q.frame[1] > 4 ? Math.PI / 2 : 1} stepY={Math.max(0.5, Math.round((dvals[1] - dvals[0]) / 5))} label={`Derivative ${q.dname}`}>
        <Plot f={(t) => (i === 4 && Math.abs(t) < 0.02 ? NaN : q.d(t))} color={cd} width={3} />
        {second && <Plot f={q.dd} color={cdd} width={2} dash="5 4" />}
        <Seg x1={x} y1={dvals[0]} x2={x} y2={dvals[1]} color="var(--lab-dim)" width={1} dash="3 4" />
        {Number.isFinite(m) && Math.abs(m) < 20 && <circle cx={bottom.X(x)} cy={bottom.Y(m)} r={6} fill={cd} />}
        <Label x={q.frame[0]} y={dvals[1]} dy={14} anchor="start" color={cd}>
          {"  "}f′
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The lower graph plots the slope of the upper one. Where f peaks or bottoms out, f′ crosses 0; where f rises, f′ is positive. {q.note ? `Here: ${q.note}.` : ""}
      </div>
    </Panel>
  );
}

/* ================= 3.3 The product rule as a growing rectangle ================= */

export function ProductRule() {
  const cf = useColor("f");
  const cg = useColor("g");
  const cx = useColor("cross");
  const [x, setX] = useState(1.5);
  const [dx, setDx] = useState(0.3);
  const f = (t: number) => 1 + t; // width
  const g = (t: number) => 0.5 + 0.5 * t * t; // height
  const [F, G] = [f(x), g(x)];
  const [dF, dG] = [f(x + dx) - F, g(x + dx) - G];
  const S = 60;
  const ox = 40;
  const oy = 300;
  usePublish({ x: n2(x, 2), dx: n2(dx, 3), stripF: n2(dF * G, 4), stripG: n2(F * dG, 4), corner: n2(dF * dG, 5), total: n2((F + dF) * (G + dG) - F * G, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "Δf · g (right strip)", value: n2(dF * G, 4), color: cf },
            { label: "f · Δg (top strip)", value: n2(F * dG, 4), color: cg },
            { label: "Δf · Δg (corner)", value: n2(dF * dG, 5), color: cx },
            { label: "total change in f·g", value: n2((F + dF) * (G + dG) - F * G, 4) },
          ]}
        />
      }
      controls={
        <>
          <Slider label="x" value={x} min={0.2} max={2.5} step={0.05} onChange={setX} format={(v) => v.toFixed(2)} />
          <Slider label="Δx (shrink it)" value={dx} min={0.01} max={0.8} step={0.01} onChange={setDx} color={cx} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <div className="p-3" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 320" className="w-full" role="img" aria-label="Rectangle of area f times g growing by two strips and a corner">
          <rect x={ox} y={oy - G * S} width={F * S} height={G * S} fill="var(--lab-line)" opacity={0.6} />
          <rect x={ox + F * S} y={oy - G * S} width={dF * S} height={G * S} fill={cf} opacity={0.6} />
          <rect x={ox} y={oy - (G + dG) * S} width={F * S} height={dG * S} fill={cg} opacity={0.6} />
          <rect x={ox + F * S} y={oy - (G + dG) * S} width={dF * S} height={dG * S} fill={cx} opacity={0.9} />
          <text x={ox + (F * S) / 2} y={oy + 16} textAnchor="middle" fontSize={12} fill={cf} fontFamily="IBM Plex Mono, monospace">
            f = {n2(F, 2)}
          </text>
          <text x={ox - 6} y={oy - (G * S) / 2} textAnchor="end" fontSize={12} fill={cg} fontFamily="IBM Plex Mono, monospace">
            g = {n2(G, 2)}
          </text>
          <text x={ox + (F * S) / 2} y={oy - (G * S) / 2} textAnchor="middle" fontSize={13} style={{ fill: "var(--lab-ink)" }} fontFamily="IBM Plex Mono, monospace">
            f · g
          </text>
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Nudge x: the area f·g grows by a strip Δf·g, a strip f·Δg, and a tiny corner Δf·Δg. Divide by Δx and let it shrink: the corner vanishes, leaving (fg)′ = f′g + fg′.
      </div>
    </Panel>
  );
}

/* ================= 3.4 Motion along a line ================= */

export const MOTIONS: { name: string; s: (t: number) => number; v: (t: number) => number; a: (t: number) => number; T: number }[] = [
  { name: "s = t³ − 6t² + 9t", s: (t) => t ** 3 - 6 * t * t + 9 * t, v: (t) => 3 * t * t - 12 * t + 9, a: (t) => 6 * t - 12, T: 4.5 },
  { name: "s = −4.9t² + 20t (thrown up)", s: (t) => -4.9 * t * t + 20 * t, v: (t) => -9.8 * t + 20, a: () => -9.8, T: 4 },
  { name: "s = 2 sin t (spring)", s: (t) => 2 * Math.sin(t), v: (t) => 2 * Math.cos(t), a: (t) => -2 * Math.sin(t), T: 2 * Math.PI },
];

export function Motion() {
  const cs = useColor("s");
  const cv = useColor("v");
  const ca = useColor("a");
  const [i, setI] = useState(0);
  const [t, setT] = useState(0.5);
  const q = MOTIONS[i];
  const [s, v, a] = [q.s(t), q.v(t), q.a(t)];
  const range = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let u = 0; u <= q.T; u += q.T / 200) for (const g of [q.s, q.v, q.a]) {
      lo = Math.min(lo, g(u));
      hi = Math.max(hi, g(u));
    }
    return [lo - 1, hi + 1] as [number, number];
  }, [q]);
  const frame = useMemo(() => makeFrame(0, q.T, range[0], range[1], 560, 320), [q, range]);
  const sMin = Math.min(...Array.from({ length: 101 }, (_, k) => q.s((q.T * k) / 100)));
  const sMax = Math.max(...Array.from({ length: 101 }, (_, k) => q.s((q.T * k) / 100)));
  const X = (val: number) => 30 + ((val - sMin) / (sMax - sMin || 1)) * 500;
  const state = Math.abs(v) < 1e-9 ? "at rest" : v * a > 0 ? "speeding up" : v * a < 0 ? "slowing down" : "constant speed";
  usePublish({ motion: q.name, t: n2(t, 2), s: n2(s, 3), v: n2(v, 3), a: n2(a, 3), dir: v > 0 ? "forward" : v < 0 ? "backward" : "stopped", state });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "position s(t)", value: n2(s, 3), color: cs },
            { label: "velocity v = s′", value: `${n2(v, 3)} (${v > 0 ? "forward" : v < 0 ? "backward" : "stopped"})`, color: cv },
            { label: "acceleration a = v′", value: n2(a, 3), color: ca },
            { label: "the particle is", value: state },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {MOTIONS.map((m, j) => (
              <Btn key={m.name} active={j === i} onClick={() => (setI(j), setT(0.5))}>
                {m.name}
              </Btn>
            ))}
          </div>
          <Slider label="time t" value={t} min={0} max={q.T} step={0.01} onChange={setT} format={(u) => u.toFixed(2)} />
        </>
      }
    >
      <div className="px-3 pt-3" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 50" className="w-full" role="img" aria-label={`Particle at position ${n2(s, 2)}`}>
          <line x1={30} x2={530} y1={25} y2={25} style={{ stroke: "var(--lab-dim)" }} />
          <circle cx={X(s)} cy={25} r={9} fill={cs} />
          {Math.abs(v) > 1e-9 && <line x1={X(s)} x2={X(s) + Math.sign(v) * Math.min(60, 8 + Math.abs(v) * 6)} y1={25} y2={25} stroke={cv} strokeWidth={3} markerEnd="" />}
        </svg>
      </div>
      <Stage frame={frame} step={q.T > 5 ? 1 : 0.5} stepY={Math.max(1, Math.round((range[1] - range[0]) / 6))} label={`Position, velocity and acceleration for ${q.name}`}>
        <Plot f={q.s} from={0} to={q.T} color={cs} width={3} />
        <Plot f={q.v} from={0} to={q.T} color={cv} width={2.2} dash="6 4" />
        <Plot f={q.a} from={0} to={q.T} color={ca} width={1.8} dash="2 4" />
        <Seg x1={t} y1={range[0]} x2={t} y2={range[1]} color="var(--lab-dim)" width={1} dash="3 4" />
        {[s, v, a].map((y, k) => (
          <circle key={k} cx={frame.X(t)} cy={frame.Y(y)} r={5} fill={[cs, cv, ca][k]} />
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Solid: position. Dashed: velocity, its slope. Dotted: acceleration, the slope of velocity. Speeding up means v and a have the same sign, not that a is positive.
      </div>
    </Panel>
  );
}

/* ================= 3.6 The chain rule: rates multiply ================= */

export function ChainRule() {
  const cx = useColor("x");
  const cu = useColor("u");
  const cy = useColor("y");
  const [x, setX] = useState(1);
  const [dx, setDx] = useState(0.1);
  const g = (t: number) => t * t; // u = x²
  const f = (u: number) => Math.sin(u); // y = sin u
  const u = g(x);
  const du = g(x + dx) - u;
  const dy = f(g(x + dx)) - f(u);
  const exact = Math.cos(u) * 2 * x;
  usePublish({ x: n2(x, 2), dx: n2(dx, 3), dudx: n2(du / dx, 4), dydu: n2(dy / du, 4), dydx: n2(dy / dx, 4), exact: n2(exact, 4) });
  const lines = [
    { name: "x", val: x, d: dx, color: cx, lo: -1, hi: 3 },
    { name: "u = x²", val: u, d: du, color: cu, lo: -1, hi: 9 },
    { name: "y = sin u", val: f(u), d: dy, color: cy, lo: -1.2, hi: 1.2 },
  ];

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "Δu/Δx (inner rate)", value: n2(du / dx, 4), color: cu },
            { label: "Δy/Δu (outer rate)", value: n2(dy / du, 4), color: cy },
            { label: "product = Δy/Δx", value: n2(dy / dx, 4) },
            { label: "chain rule: cos(x²)·2x", value: n2(exact, 4), color: cy },
          ]}
        />
      }
      controls={
        <>
          <Slider label="x" value={x} min={0.1} max={2.5} step={0.05} onChange={setX} color={cx} format={(v) => v.toFixed(2)} />
          <Slider label="nudge Δx" value={dx} min={0.001} max={0.5} step={0.001} onChange={setDx} color={cx} format={(v) => v.toFixed(3)} />
        </>
      }
    >
      <div className="space-y-1 p-4" style={{ background: "var(--lab-paper)" }}>
        {lines.map((l) => {
          const X = (v: number) => 30 + ((v - l.lo) / (l.hi - l.lo)) * 500;
          return (
            <svg key={l.name} viewBox="0 0 560 60" className="w-full" role="img" aria-label={`${l.name} moves by ${n2(l.d, 4)}`}>
              <text x={30} y={14} fontSize={12} fill={l.color} fontFamily="IBM Plex Mono, monospace">
                {l.name}: {n2(l.val, 3)} → nudged by {n2(l.d, 4)}
              </text>
              <line x1={30} x2={530} y1={38} y2={38} style={{ stroke: "var(--lab-dim)" }} />
              <rect x={Math.min(X(l.val), X(l.val + l.d))} y={30} width={Math.max(2, Math.abs(X(l.val + l.d) - X(l.val)))} height={16} fill={l.color} opacity={0.5} />
              <circle cx={X(l.val)} cy={38} r={6} fill={l.color} />
            </svg>
          );
        })}
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A nudge in x is stretched by the inner function (Δu ≈ g′(x)Δx), then stretched again by the outer one (Δy ≈ f′(u)Δu). Rates along a chain multiply: dy/dx = dy/du · du/dx.
      </div>
    </Panel>
  );
}

/* ================= 3.7 Slopes of inverse functions are reciprocals ================= */

const frameIS = makeFrame(-1, 9, -1, 9, 480, 480);

export function InverseSlope() {
  const cf = useColor("f");
  const ci = useColor("inv");
  const cm = useColor("mirror");
  const [a, setA] = useState(1);
  const f = (x: number) => x ** 3 / 8 + x / 2 + 1; // increasing, invertible
  const df = (x: number) => (3 * x * x) / 8 + 0.5;
  // inverse by bisection
  const finv = (y: number) => {
    let lo = -10;
    let hi = 10;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (f(mid) < y) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const b = f(a);
  const m = df(a);
  usePublish({ a: n2(a, 2), b: n2(b, 3), m: n2(m, 4), minv: n2(1 / m, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `f′(${n2(a, 2)})`, value: n2(m, 4), color: cf },
            { label: `(f⁻¹)′(${n2(b, 3)})`, value: n2(1 / m, 4), color: ci },
            { label: "product", value: n2(m * (1 / m), 4), color: cm },
          ]}
        />
      }
      controls={<Slider label="a" value={a} min={-1} max={3} step={0.05} onChange={setA} color={cf} format={(v) => v.toFixed(2)} />}
    >
      <Stage frame={frameIS} label={`f and its inverse with tangents at (${n2(a, 2)}, ${n2(b, 2)}) and (${n2(b, 2)}, ${n2(a, 2)})`}>
        <Plot f={(x) => x} color={cm} width={1.2} dash="5 5" />
        <Plot f={f} color={cf} width={3} />
        <Plot f={finv} from={f(-1)} to={9} color={ci} width={3} />
        <Plot f={(x) => b + m * (x - a)} color={cf} width={1.6} dash="6 4" />
        <Plot f={(x) => a + (x - b) / m} color={ci} width={1.6} dash="6 4" />
        <circle cx={frameIS.X(a)} cy={frameIS.Y(b)} r={6} fill={cf} />
        <circle cx={frameIS.X(b)} cy={frameIS.Y(a)} r={6} fill={ci} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Mirroring in y = x swaps rise and run, so a tangent with slope m becomes one with slope 1/m: (f⁻¹)′(f(a)) = 1/f′(a).
      </div>
    </Panel>
  );
}

/* ================= 3.8 Implicit curves and their tangents ================= */

export const IMPLICIT: { name: string; p: (t: number) => [number, number]; t: [number, number]; slope: (x: number, y: number) => number; frame: [number, number, number, number] }[] = [
  { name: "x² + y² = 25", p: (t) => [5 * Math.cos(t), 5 * Math.sin(t)], t: [0, 2 * Math.PI], slope: (x, y) => -x / y, frame: [-7, 7, -6, 6] },
  { name: "x²/16 + y²/4 = 1", p: (t) => [4 * Math.cos(t), 2 * Math.sin(t)], t: [0, 2 * Math.PI], slope: (x, y) => -(x / 16) / (y / 4), frame: [-6, 6, -4, 4] },
  {
    name: "x³ + y³ = 6xy (folium)",
    p: (t) => [(6 * t) / (1 + t ** 3), (6 * t * t) / (1 + t ** 3)],
    t: [-0.45, 8],
    slope: (x, y) => (2 * y - x * x) / (y * y - 2 * x),
    frame: [-3, 5, -3, 5],
  },
];

export function ImplicitTangent() {
  const cc = useColor("curve");
  const ct = useColor("tangent");
  const [i, setI] = useState(0);
  const [t, setT] = useState(0.9);
  const q = IMPLICIT[i];
  const frame = useMemo(() => makeFrame(...q.frame, 520, 460), [q]);
  const [x, y] = q.p(t);
  const m = q.slope(x, y);
  const pts: string[] = [];
  for (let k = 0; k <= 400; k++) {
    const u = q.t[0] + ((q.t[1] - q.t[0]) * k) / 400;
    const [px, py] = q.p(u);
    pts.push(`${k ? "L" : "M"}${frame.X(px).toFixed(1)} ${frame.Y(py).toFixed(1)}`);
  }
  usePublish({ curve: q.name, x: n2(x, 3), y: n2(y, 3), m: Number.isFinite(m) && Math.abs(m) < 1e6 ? n2(m, 4) : "vertical" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "curve", value: q.name, color: cc },
            { label: "point", value: `(${n2(x, 3)}, ${n2(y, 3)})` },
            { label: "dy/dx there", value: Number.isFinite(m) && Math.abs(m) < 1e6 ? n2(m, 4) : "undefined (vertical tangent)", color: ct },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {IMPLICIT.map((c, j) => (
              <Btn key={c.name} active={j === i} onClick={() => (setI(j), setT(j === 2 ? 1.6 : 0.9))}>
                {c.name}
              </Btn>
            ))}
          </div>
          <Slider label="move along the curve" value={t} min={q.t[0]} max={q.t[1]} step={(q.t[1] - q.t[0]) / 400} onChange={setT} format={() => ""} />
        </>
      }
    >
      <Stage frame={frame} label={`${q.name} with tangent at (${n2(x, 2)}, ${n2(y, 2)})`}>
        <path d={pts.join("")} fill="none" stroke={cc} strokeWidth={3} />
        {Number.isFinite(m) && Math.abs(m) < 1e6 ? <Plot f={(u) => y + m * (u - x)} color={ct} width={2} dash="6 4" /> : <Seg x1={x} y1={q.frame[2]} x2={x} y2={q.frame[3]} color={ct} width={2} dash="6 4" />}
        <circle cx={frame.X(x)} cy={frame.Y(y)} r={7} fill={ct} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        These curves aren&apos;t graphs of a single function, but near most points they are, so each point has a tangent. Differentiate both sides treating y as a function of x, then solve for dy/dx.
      </div>
    </Panel>
  );
}

/* ================= 3.9 Why e: the base whose slope equals its height ================= */

const frameE = makeFrame(-2, 2.5, -0.5, 8, 560, 400);

export function ESlope() {
  const cf = useColor("f");
  const cd = useColor("df");
  const [b, setB] = useState(2);
  const [x, setX] = useState(1);
  const f = (t: number) => b ** t;
  const ratio = Math.log(b);
  usePublish({ b: n2(b, 3), ratio: n2(ratio, 4), fx: n2(f(x), 4), slope: n2(ratio * f(x), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `height ${n2(b, 2)}ˣ at x = ${n2(x, 2)}`, value: n2(f(x), 4), color: cf },
            { label: "slope there", value: n2(ratio * f(x), 4), color: cd },
            { label: "slope ÷ height (always)", value: `${n2(ratio, 4)} = ln ${n2(b, 3)}`, color: cd },
          ]}
        />
      }
      controls={
        <>
          <Slider label="base b" value={b} min={1.2} max={4} step={0.01} onChange={setB} color={cf} format={(v) => v.toFixed(3)} />
          <Btn active={Math.abs(b - Math.E) < 0.005} onClick={() => setB(Math.E)}>
            set b = e
          </Btn>
          <Slider label="x" value={x} min={-1.5} max={2} step={0.05} onChange={setX} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frameE} label={`${n2(b, 3)} to the x, with its derivative`}>
        <Plot f={f} color={cf} width={3} />
        <Plot f={(t) => ratio * f(t)} color={cd} width={2.2} dash="6 4" />
        <Plot f={(t) => f(x) + ratio * f(x) * (t - x)} color={cd} width={1.4} />
        <circle cx={frameE.X(x)} cy={frameE.Y(f(x))} r={6} fill={cf} />
        <Label x={2.4} y={Math.min(7.6, f(2.4))} dy={-6} anchor="end" color={cf}>
          {n2(b, 2)}ˣ
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        For every base, the slope of bˣ is a fixed multiple of its height: (bˣ)′ = (ln b)·bˣ. Only at b = e is that multiple exactly 1, and the dashed derivative lies right on top of the curve.
      </div>
    </Panel>
  );
}
