/**
 * Instruments for Calculus Volume 1, Chapter 5 (Integration).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2, type Frame } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/** Composite Simpson's rule (n even). */
export function simpson(f: (x: number) => number, a: number, b: number, n = 400): number {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Shaded region between f and the x-axis on [a, b], split by sign. */
function areaPaths(f: (x: number) => number, a: number, b: number, fr: Frame): { pos: string; neg: string } {
  const n = 200;
  let pos = "";
  let neg = "";
  const [lo, hi] = a < b ? [a, b] : [b, a];
  for (let i = 0; i < n; i++) {
    const x0 = lo + ((hi - lo) * i) / n;
    const x1 = lo + ((hi - lo) * (i + 1)) / n;
    const y = f((x0 + x1) / 2);
    if (!Number.isFinite(y)) continue;
    const r = `M${fr.X(x0).toFixed(1)} ${fr.Y(0).toFixed(1)}L${fr.X(x0).toFixed(1)} ${fr.Y(y).toFixed(1)}L${fr.X(x1).toFixed(1)} ${fr.Y(y).toFixed(1)}L${fr.X(x1).toFixed(1)} ${fr.Y(0).toFixed(1)}Z`;
    if (y >= 0) pos += r;
    else neg += r;
  }
  return { pos, neg };
}

/* ================= 5.2 Net signed area and average value ================= */

const NETS: { name: string; f: (x: number) => number; frame: [number, number, number, number]; a: number; b: number }[] = [
  { name: "sin x", f: Math.sin, frame: [-0.5, 7, -1.5, 1.5], a: 0, b: Math.PI },
  { name: "x² − 2", f: (x) => x * x - 2, frame: [-2.5, 2.5, -3, 5], a: -1, b: 2 },
  { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, frame: [-2.5, 2.5, -4, 4], a: -2, b: 2 },
  { name: "√(9 − x²)", f: (x) => Math.sqrt(Math.max(0, 9 - x * x)), frame: [-4, 4, -1, 4], a: -3, b: 3 },
];

export function NetArea() {
  const cf = useColor("f");
  const cp = useColor("pos");
  const cn = useColor("neg");
  const cav = useColor("avg");
  const [i, setI] = useState(0);
  const q = NETS[i];
  const [a, setA] = useState(q.a);
  const [b, setB] = useState(q.b);
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const I = simpson(q.f, a, b);
  const abs = simpson((x) => Math.abs(q.f(x)), Math.min(a, b), Math.max(a, b));
  const avg = b !== a ? I / (b - a) : NaN;
  const { pos, neg } = areaPaths(q.f, a, b, frame);
  usePublish({ f: q.name, a: n2(a, 2), b: n2(b, 2), I: n2(I, 4), abs: n2(abs, 4), avg: n2(avg, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `∫ from ${n2(a, 2)} to ${n2(b, 2)}`, value: n2(I, 4), color: cf },
            { label: "area above − area below", value: `(net) ${n2(I, 4)}` },
            { label: "total (unsigned) area", value: n2(abs, 4), color: cp },
            { label: "average value", value: n2(avg, 4), color: cav },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {NETS.map((n, j) => (
              <Btn
                key={n.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setA(n.a);
                  setB(n.b);
                }}
              >
                {n.name}
              </Btn>
            ))}
          </div>
          <p className={`text-[0.8rem] ${dim}`}>Drag a and b on the axis.</p>
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 5 ? Math.PI / 2 : 1} label={`Net area of ${q.name} from ${n2(a, 2)} to ${n2(b, 2)}`}>
        <path d={pos} fill={cp} opacity={0.35} />
        <path d={neg} fill={cn} opacity={0.35} />
        <Plot f={q.f} color={cf} width={3} />
        {Number.isFinite(avg) && <Seg x1={Math.min(a, b)} y1={avg} x2={Math.max(a, b)} y2={avg} color={cav} width={2} dash="6 4" />}
        <Handle x={a} y={0} color={cf} label="a" onMove={(x) => setA(Math.round(x * 20) / 20)} constrain={(x) => [x, 0]} r={6} />
        <Handle x={b} y={0} color={cf} label="b" onMove={(x) => setB(Math.round(x * 20) / 20)} constrain={(x) => [x, 0]} r={6} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Area above the axis counts positive, area below counts negative. The dashed line is the average value: a rectangle that high over [a, b] has the same net area.
      </div>
    </Panel>
  );
}

/* ================= 5.3 The accumulation function: FTC ================= */

const ACC: { name: string; f: (x: number) => number; frame: [number, number, number, number] }[] = [
  { name: "f(t) = t", f: (t) => t, frame: [-1, 4, -1.5, 4.5] },
  { name: "f(t) = cos t", f: Math.cos, frame: [0, 7, -1.5, 1.5] },
  { name: "f(t) = 2 − t", f: (t) => 2 - t, frame: [0, 5, -3, 3] },
  { name: "f(t) = e^(−t²)", f: (t) => Math.exp(-t * t), frame: [-3, 3, -0.2, 1.2] },
];

export function Accumulation() {
  const cf = useColor("f");
  const cA = useColor("A");
  const [i, setI] = useState(1);
  const q = ACC[i];
  const a = q.frame[0] < 0 && i !== 3 ? 0 : q.frame[0];
  const [x, setX] = useState(2);
  const top = useMemo(() => makeFrame(...q.frame, 560, 240), [q]);
  const Avals = useMemo(() => {
    let lo = 0;
    let hi = 0;
    for (let t = q.frame[0]; t <= q.frame[1]; t += (q.frame[1] - q.frame[0]) / 100) {
      const v = simpson(q.f, a, t, 100);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    return [lo - 0.3, hi + 0.3] as [number, number];
  }, [q, a]);
  const bottom = useMemo(() => makeFrame(q.frame[0], q.frame[1], Avals[0], Avals[1], 560, 220), [q, Avals]);
  const A = (t: number) => simpson(q.f, a, t, 100);
  const { pos, neg } = areaPaths(q.f, a, x, top);
  usePublish({ f: q.name, a: n2(a, 2), x: n2(x, 2), A: n2(A(x), 4), fx: n2(q.f(x), 4), slope: n2((A(x + 1e-3) - A(x - 1e-3)) / 2e-3, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `A(x) = ∫ from ${n2(a, 2)} to x`, value: n2(A(x), 4), color: cA },
            { label: "slope of A at x", value: n2((A(x + 1e-3) - A(x - 1e-3)) / 2e-3, 4), color: cA },
            { label: "f(x)", value: n2(q.f(x), 4), color: cf },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {ACC.map((c, j) => (
              <Btn key={c.name} active={j === i} onClick={() => setI(j)}>
                {c.name}
              </Btn>
            ))}
          </div>
          <Slider label="upper limit x" value={x} min={q.frame[0]} max={q.frame[1]} step={0.02} onChange={setX} color={cA} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={top} step={q.frame[1] > 5 ? Math.PI / 2 : 1} stepY={q.frame[3] > 2 ? 1 : 0.5} label={`${q.name} with area accumulated up to x = ${n2(x, 2)}`}>
        <path d={pos} fill={cA} opacity={0.35} />
        <path d={neg} fill={cA} opacity={0.15} />
        <Plot f={q.f} color={cf} width={3} />
        <Seg x1={x} y1={q.frame[2]} x2={x} y2={q.frame[3]} color="var(--lab-dim)" width={1} dash="3 4" />
      </Stage>
      <div className="border-t border-[color:var(--lab-line)]" />
      <Stage frame={bottom} step={q.frame[1] > 5 ? Math.PI / 2 : 1} stepY={Math.max(0.5, Math.round((Avals[1] - Avals[0]) / 4))} label="The accumulation function A(x)">
        <Plot f={A} color={cA} width={3} />
        <Plot f={(t) => A(x) + q.f(x) * (t - x)} from={x - 0.8} to={x + 0.8} color={cf} width={1.6} dash="5 4" />
        <circle cx={bottom.X(x)} cy={bottom.Y(A(x))} r={6} fill={cA} />
        <Label x={q.frame[0]} y={Avals[1]} dy={14} anchor="start" color={cA}>
          {"  "}A(x)
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Top: the area accumulated under f from a to x. Bottom: that area as a function of x. Its tangent slope is always exactly f(x): the Fundamental Theorem, A′(x) = f(x).
      </div>
    </Panel>
  );
}

/* ================= 5.4 Net change: displacement vs distance ================= */

const VEL: { name: string; v: (t: number) => number; T: number }[] = [
  { name: "v = t² − 4t + 3", v: (t) => t * t - 4 * t + 3, T: 4 },
  { name: "v = 3 sin t", v: (t) => 3 * Math.sin(t), T: 2 * Math.PI },
  { name: "v = 5 − 2t", v: (t) => 5 - 2 * t, T: 4 },
];

export function NetChange() {
  const cv = useColor("v");
  const cp = useColor("pos");
  const cn = useColor("neg");
  const [i, setI] = useState(0);
  const [T, setT] = useState(VEL[0].T);
  const q = VEL[i];
  const yr = useMemo(() => {
    let lo = 0;
    let hi = 0;
    for (let t = 0; t <= q.T; t += q.T / 100) {
      lo = Math.min(lo, q.v(t));
      hi = Math.max(hi, q.v(t));
    }
    return [lo - 0.5, hi + 0.5] as [number, number];
  }, [q]);
  const frame = useMemo(() => makeFrame(0, q.T, yr[0], yr[1], 560, 360), [q, yr]);
  const disp = simpson(q.v, 0, T);
  const dist = simpson((t) => Math.abs(q.v(t)), 0, T, 2000);
  const { pos, neg } = areaPaths(q.v, 0, T, frame);
  usePublish({ v: q.name, T: n2(T, 2), disp: n2(disp, 4), dist: n2(dist, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `displacement ∫₀^${n2(T, 2)} v dt`, value: n2(disp, 4), color: cv },
            { label: "total distance ∫ |v| dt", value: n2(dist, 4), color: cp },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {VEL.map((v, j) => (
              <Btn
                key={v.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setT(v.T);
                }}
              >
                {v.name}
              </Btn>
            ))}
          </div>
          <Slider label="end time T" value={T} min={0.05} max={q.T} step={0.05} onChange={setT} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} step={q.T > 5 ? Math.PI / 2 : 0.5} label={`Velocity ${q.name} up to t = ${n2(T, 2)}`}>
        <path d={pos} fill={cp} opacity={0.35} />
        <path d={neg} fill={cn} opacity={0.35} />
        <Plot f={q.v} from={0} to={q.T} color={cv} width={3} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Integrating velocity gives net change in position: forward stretches (above the axis) minus backward ones (below). Integrating speed |v| counts every metre travelled.
      </div>
    </Panel>
  );
}

/* ================= 5.5 Substitution: same area, new variable ================= */

const SUBS: { name: string; g: (x: number) => number; dg: (x: number) => number; f: (u: number) => number; a: number; b: number; uname: string }[] = [
  { name: "2x·cos(x²)", g: (x) => x * x, dg: (x) => 2 * x, f: Math.cos, a: 0, b: 1.2, uname: "cos u, u = x²" },
  { name: "x·e^(x²)", g: (x) => x * x, dg: (x) => 2 * x, f: (u) => Math.exp(u) / 2, a: 0, b: 1, uname: "eᵘ/2, u = x²" },
  { name: "sin x · cos x", g: Math.sin, dg: Math.cos, f: (u) => u, a: 0, b: Math.PI / 2, uname: "u, u = sin x" },
];

export function Substitution() {
  const cx = useColor("x");
  const cu = useColor("u");
  const [i, setI] = useState(0);
  const q = SUBS[i];
  const [b, setB] = useState(q.b);
  const integrand = (x: number) => q.f(q.g(x)) * q.dg(x);
  const left = makeFrame(-0.1, Math.max(q.b, 1.6) + 0.1, -1.2, 2.5, 280, 260);
  const [ua, ub] = [q.g(q.a), q.g(b)];
  const right = makeFrame(Math.min(-0.1, ua - 0.1), Math.max(ub, 1.6) + 0.1, -1.2, 2.5, 280, 260);
  const Ix = simpson(integrand, q.a, b);
  const Iu = simpson(q.f, ua, ub);
  const L = areaPaths(integrand, q.a, b, left);
  const R = areaPaths(q.f, ua, ub, right);
  usePublish({ name: q.name, b: n2(b, 3), ua: n2(ua, 3), ub: n2(ub, 3), Ix: n2(Ix, 5), Iu: n2(Iu, 5) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `∫ ${q.name} dx over [${n2(q.a, 2)}, ${n2(b, 2)}]`, value: n2(Ix, 5), color: cx },
            { label: `∫ ${q.uname.split(",")[0]} du over [${n2(ua, 3)}, ${n2(ub, 3)}]`, value: n2(Iu, 5), color: cu },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SUBS.map((s, j) => (
              <Btn
                key={s.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setB(s.b);
                }}
              >
                {s.name}
              </Btn>
            ))}
          </div>
          <Slider label="upper limit b (in x)" value={b} min={q.a + 0.05} max={q.b} step={0.01} onChange={setB} color={cx} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <div className="grid grid-cols-2" style={{ background: "var(--lab-paper)" }}>
        <Stage frame={left} label={`Area under ${q.name} in x`}>
          <path d={L.pos} fill={cx} opacity={0.35} />
          <path d={L.neg} fill={cx} opacity={0.15} />
          <Plot f={integrand} color={cx} width={2.5} />
          <Label x={left.x0 + 0.1} y={2.3} anchor="start" color={cx}>
            in x
          </Label>
        </Stage>
        <Stage frame={right} label={`Area under ${q.uname} in u`}>
          <path d={R.pos} fill={cu} opacity={0.35} />
          <path d={R.neg} fill={cu} opacity={0.15} />
          <Plot f={q.f} color={cu} width={2.5} />
          <Label x={right.x0 + 0.1} y={2.3} anchor="start" color={cu}>
            in u
          </Label>
        </Stage>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Substituting u = g(x) changes the shape of the region (left) into a simpler one (right), with new limits g(a) and g(b). The two areas are always equal: the du = g′(x)dx factor accounts for the stretching.
      </div>
    </Panel>
  );
}

/* ================= 5.6 / 5.7 Functions defined as areas ================= */

function AreaFunction({ kind }: { kind: "ln" | "arctan" }) {
  const cf = useColor("f");
  const cA = useColor("A");
  const [x, setX] = useState(kind === "ln" ? 2 : 1);
  const f = kind === "ln" ? (t: number) => 1 / t : (t: number) => 1 / (1 + t * t);
  const a = kind === "ln" ? 1 : 0;
  const frame = useMemo(() => (kind === "ln" ? makeFrame(0, 8, -0.3, 2.3, 560, 360) : makeFrame(-1, 12, -0.2, 1.8, 560, 360)), [kind]);
  const A = simpson(f, a, x);
  const exact = kind === "ln" ? Math.log(x) : Math.atan(x);
  const { pos, neg } = areaPaths(f, a, x, frame);
  usePublish({ x: n2(x, 3), A: n2(A, 5), exact: n2(exact, 5) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `area under ${kind === "ln" ? "1/t from 1" : "1/(1 + t²) from 0"} to ${n2(x, 2)}`, value: n2(A, 5), color: cA },
            { label: kind === "ln" ? "ln x" : "arctan x", value: n2(exact, 5), color: cf },
            ...(kind === "arctan" ? [{ label: "π/2 (the limit as x → ∞)", value: n2(Math.PI / 2, 5) }] : []),
          ]}
        />
      }
      controls={
        <>
          <Slider label="x" value={x} min={kind === "ln" ? 0.1 : 0} max={kind === "ln" ? 8 : 12} step={0.01} onChange={setX} color={cA} format={(v) => v.toFixed(2)} />
          {kind === "ln" && (
            <div className="flex flex-wrap gap-1.5">
              {[0.5, 1, Math.E, 2, 4, 8].map((v) => (
                <Btn key={v} active={Math.abs(x - v) < 1e-6} onClick={() => setX(v)}>
                  {v === Math.E ? "e" : v}
                </Btn>
              ))}
            </div>
          )}
        </>
      }
    >
      <Stage frame={frame} label={`Area under ${kind === "ln" ? "1/t" : "1/(1 + t²)"} up to ${n2(x, 2)}`}>
        <path d={pos} fill={cA} opacity={0.35} />
        <path d={neg} fill={cA} opacity={0.2} />
        <Plot f={f} from={kind === "ln" ? 0.12 : undefined} color={cf} width={3} />
        {kind === "arctan" && <Seg x1={-1} y1={Math.PI / 2} x2={12} y2={Math.PI / 2} color={cA} width={1.2} dash="5 4" />}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {kind === "ln"
          ? "ln x is the area under 1/t from 1 to x (negative if x < 1). Area 1 is reached exactly at x = e. Try 2, 4 and 8: the areas go up in equal steps, because ln(ab) = ln a + ln b."
          : "arctan x is the area under 1/(1 + t²) from 0 to x. The curve's tail is thin enough that the total area, all the way to infinity, is finite: π/2."}
      </div>
    </Panel>
  );
}

export const LnArea = () => <AreaFunction kind="ln" />;
export const ArctanArea = () => <AreaFunction kind="arctan" />;
