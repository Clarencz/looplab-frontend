/**
 * Instruments for Calculus Volume 1, Chapter 6 (Applications of Integration).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { simpson } from "./ca1-5";
import { deriv } from "./ca1-3";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const PI = Math.PI;

/** Polygonal length of y = f(x) on [a, b] with n chords. */
export function chordLength(f: (x: number) => number, a: number, b: number, n: number): number {
  let L = 0;
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
    L += Math.hypot(x1 - x0, f(x1) - f(x0));
  }
  return L;
}

/* ================= 6.1 Area between curves ================= */

const BETWEEN: { name: string; top: (t: number) => number; bot: (t: number) => number; a: number; b: number; inY: boolean; frame: [number, number, number, number] }[] = [
  { name: "y = x and y = x²", top: (x) => x, bot: (x) => x * x, a: 0, b: 1, inY: false, frame: [-0.3, 1.5, -0.3, 1.4] },
  { name: "y = 4 − x² and y = 0", top: (x) => 4 - x * x, bot: () => 0, a: -2, b: 2, inY: false, frame: [-3, 3, -1, 5] },
  { name: "sin x and cos x", top: Math.sin, bot: Math.cos, a: PI / 4, b: (5 * PI) / 4, inY: false, frame: [0, 4.5, -1.5, 1.5] },
  { name: "x = y² and x = y + 2 (in y)", top: (y) => y + 2, bot: (y) => y * y, a: -1, b: 2, inY: true, frame: [-1, 5, -2, 3] },
];

export function BetweenCurves() {
  const ct = useColor("top");
  const cb = useColor("bot");
  const cs = useColor("strip");
  const [i, setI] = useState(0);
  const [n, setN] = useState(8);
  const q = BETWEEN[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const A = simpson((t) => q.top(t) - q.bot(t), q.a, q.b);
  const w = (q.b - q.a) / n;
  usePublish({ name: q.name, A: n2(A, 5), n, var: q.inY ? "y" : "x" });
  const P = (u: number, v: number): [number, number] => (q.inY ? [v, u] : [u, v]); // (indep, dep) → (x, y)

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `area (integrating in ${q.inY ? "y" : "x"})`, value: n2(A, 5), color: cs },
            { label: "strip", value: q.inY ? "horizontal: (right − left)·Δy" : "vertical: (top − bottom)·Δx" },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {BETWEEN.map((b, j) => (
              <Btn key={b.name} active={j === i} onClick={() => setI(j)}>
                {b.name}
              </Btn>
            ))}
          </div>
          <Slider label="strips n" value={n} min={2} max={60} step={1} onChange={setN} color={cs} />
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 3 ? 1 : 0.5} stepY={q.frame[3] > 3 ? 1 : 0.5} label={`Region between ${q.name}`}>
        {Array.from({ length: n }, (_, k) => {
          const u = q.a + (k + 0.5) * w;
          const [lo, hi] = [q.bot(u), q.top(u)];
          const [x0, y0] = P(q.a + k * w, lo);
          const [x1, y1] = P(q.a + (k + 1) * w, hi);
          return (
            <rect
              key={k}
              x={frame.X(Math.min(x0, x1))}
              y={frame.Y(Math.max(y0, y1))}
              width={Math.abs(frame.X(x1) - frame.X(x0))}
              height={Math.abs(frame.Y(y0) - frame.Y(y1))}
              fill={cs}
              opacity={0.3}
              stroke={cs}
              strokeWidth={n > 30 ? 0 : 0.8}
            />
          );
        })}
        {q.inY ? (
          <>
            <path d={Array.from({ length: 121 }, (_, k) => { const y = -2 + k * (5 / 120); return `${k ? "L" : "M"}${frame.X(q.top(y))} ${frame.Y(y)}`; }).join("")} fill="none" stroke={ct} strokeWidth={3} />
            <path d={Array.from({ length: 121 }, (_, k) => { const y = -2 + k * (5 / 120); return `${k ? "L" : "M"}${frame.X(q.bot(y))} ${frame.Y(y)}`; }).join("")} fill="none" stroke={cb} strokeWidth={3} />
          </>
        ) : (
          <>
            <Plot f={q.top} color={ct} width={3} />
            <Plot f={q.bot} color={cb} width={3} />
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Each strip is (upper − lower) × width. Add them and take the limit: area = ∫ (top − bottom) dx, or ∫ (right − left) dy when the region is easier to slice sideways.
      </div>
    </Panel>
  );
}

/* ================= 6.2 Disks and washers ================= */

const SOLIDS: { name: string; R: (x: number) => number; r?: (x: number) => number; a: number; b: number; frame: [number, number, number, number]; exact: number }[] = [
  { name: "y = √x on [0, 4] (disks)", R: Math.sqrt, a: 0, b: 4, frame: [-0.5, 4.5, -2.6, 2.6], exact: 8 * PI },
  { name: "between y = x and y = x² (washers)", R: (x) => x, r: (x) => x * x, a: 0, b: 1, frame: [-0.2, 1.3, -1.3, 1.3], exact: (2 * PI) / 15 },
  { name: "y = √(9 − x²): a sphere", R: (x) => Math.sqrt(Math.max(0, 9 - x * x)), a: -3, b: 3, frame: [-3.5, 3.5, -3.6, 3.6], exact: 36 * PI },
];

export function DiskWasher() {
  const cR = useColor("outer");
  const cr = useColor("inner");
  const cd = useColor("disk");
  const [i, setI] = useState(0);
  const q = SOLIDS[i];
  const [x, setX] = useState((q.a + q.b) / 2);
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const V = PI * simpson((t) => q.R(t) ** 2 - (q.r ? q.r(t) ** 2 : 0), q.a, q.b);
  const R = q.R(x);
  const r = q.r ? q.r(x) : 0;
  const pxR = Math.abs(frame.Y(R) - frame.Y(0));
  const pxr = Math.abs(frame.Y(r) - frame.Y(0));
  usePublish({ name: q.name, V: n2(V, 4), Vpi: n2(V / PI, 4), x: n2(x, 2), area: n2(PI * (R * R - r * r), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `cross-section at x = ${n2(x, 2)}`, value: `π(${n2(R, 3)}²${q.r ? ` − ${n2(r, 3)}²` : ""}) = ${n2(PI * (R * R - r * r), 4)}`, color: cd },
            { label: "volume", value: `${n2(V, 4)} = ${n2(V / PI, 4)}π`, color: cR },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SOLIDS.map((s, j) => (
              <Btn
                key={s.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX((s.a + s.b) / 2);
                }}
              >
                {s.name}
              </Btn>
            ))}
          </div>
          <Slider label="slice position x" value={x} min={q.a} max={q.b} step={0.01} onChange={setX} color={cd} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} label={`Solid of revolution of ${q.name}`}>
        {/* the silhouette of the solid: the curve and its mirror image */}
        <Plot f={q.R} from={q.a} to={q.b} color={cR} width={3} />
        <Plot f={(t) => -q.R(t)} from={q.a} to={q.b} color={cR} width={1.5} dash="4 4" />
        {q.r && <Plot f={q.r} from={q.a} to={q.b} color={cr} width={3} />}
        {q.r && <Plot f={(t) => -q.r!(t)} from={q.a} to={q.b} color={cr} width={1.5} dash="4 4" />}
        {/* the slice, drawn as an ellipse (a disk seen at an angle) */}
        <ellipse cx={frame.X(x)} cy={frame.Y(0)} rx={Math.max(3, pxR * 0.28)} ry={pxR} fill={cd} opacity={0.35} stroke={cd} strokeWidth={2} />
        {q.r && <ellipse cx={frame.X(x)} cy={frame.Y(0)} rx={Math.max(2, pxr * 0.28)} ry={pxr} style={{ fill: "var(--lab-paper)" }} stroke={cr} strokeWidth={2} />}
        <Seg x1={q.frame[0]} y1={0} x2={q.frame[1]} y2={0} color="var(--lab-dim)" width={1.2} dash="2 3" />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Spin the region about the x-axis. Each slice is a disk of area πR² (or a washer, π(R² − r²), when there&apos;s a hole). Stack them: V = ∫ π(R² − r²) dx.
      </div>
    </Panel>
  );
}

/* ================= 6.3 Cylindrical shells ================= */

const SHELLS: { name: string; f: (x: number) => number; a: number; b: number; frame: [number, number, number, number] }[] = [
  { name: "y = x(2 − x) on [0, 2]", f: (x) => x * (2 - x), a: 0, b: 2, frame: [-2.5, 2.5, -0.3, 1.6] },
  { name: "y = √x on [0, 4]", f: Math.sqrt, a: 0, b: 4, frame: [-4.5, 4.5, -0.3, 2.5] },
  { name: "y = x² on [0, 1]", f: (x) => x * x, a: 0, b: 1, frame: [-1.3, 1.3, -0.2, 1.3] },
];

export function Shells() {
  const cf = useColor("f");
  const cs = useColor("shell");
  const [i, setI] = useState(0);
  const q = SHELLS[i];
  const [x, setX] = useState((q.a + q.b) / 2);
  const frame = useMemo(() => makeFrame(...q.frame, 560, 360), [q]);
  const V = 2 * PI * simpson((t) => t * q.f(t), q.a, q.b);
  const h = q.f(x);
  const dx = (q.b - q.a) / 25;
  usePublish({ name: q.name, V: n2(V, 4), Vpi: n2(V / PI, 4), x: n2(x, 2), shell: n2(2 * PI * x * h * dx, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `shell at radius ${n2(x, 2)}`, value: `2π·${n2(x, 2)}·${n2(h, 3)}·Δx`, color: cs },
            { label: "volume (about the y-axis)", value: `${n2(V, 4)} = ${n2(V / PI, 4)}π`, color: cf },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SHELLS.map((s, j) => (
              <Btn
                key={s.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX((s.a + s.b) / 2);
                }}
              >
                {s.name}
              </Btn>
            ))}
          </div>
          <Slider label="shell radius x" value={x} min={q.a + dx} max={q.b} step={0.01} onChange={setX} color={cs} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} label={`Shells for ${q.name} rotated about the y-axis`}>
        <Plot f={q.f} from={q.a} to={q.b} color={cf} width={3} />
        <Plot f={(t) => q.f(-t)} from={-q.b} to={-q.a} color={cf} width={1.5} dash="4 4" />
        <Seg x1={0} y1={q.frame[2]} x2={0} y2={q.frame[3]} color="var(--lab-dim)" width={1.2} dash="2 3" />
        {[x, -x].map((s) => (
          <rect key={s} x={frame.X(s - dx / 2)} y={frame.Y(h)} width={frame.X(dx) - frame.X(0)} height={frame.Y(0) - frame.Y(h)} fill={cs} opacity={0.55} />
        ))}
        <ellipse cx={frame.X(0)} cy={frame.Y(h)} rx={frame.X(x) - frame.X(0)} ry={8} fill="none" stroke={cs} strokeWidth={1.5} />
        <ellipse cx={frame.X(0)} cy={frame.Y(0)} rx={frame.X(x) - frame.X(0)} ry={8} fill="none" stroke={cs} strokeWidth={1.5} strokeDasharray="4 3" />
        <Label x={x} y={h} dy={-10} color={cs}>
          height f(x)
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Spin a thin vertical strip about the y-axis and it sweeps out a cylindrical shell: circumference 2πx, height f(x), thickness dx. V = ∫ 2πx f(x) dx. Often easier than washers when rotating about the y-axis.
      </div>
    </Panel>
  );
}

/* ================= 6.4 Arc length by chords ================= */

const ARCS: { name: string; f: (x: number) => number; a: number; b: number; frame: [number, number, number, number] }[] = [
  { name: "y = (2/3)x^(3/2) on [0, 3]", f: (x) => (2 / 3) * x ** 1.5, a: 0, b: 3, frame: [-0.3, 3.5, -0.3, 4] },
  { name: "y = sin x on [0, π]", f: Math.sin, a: 0, b: PI, frame: [-0.3, 3.5, -0.3, 1.5] },
  { name: "y = cosh x on [−1, 1]", f: Math.cosh, a: -1, b: 1, frame: [-1.5, 1.5, 0.5, 1.8] },
];

export function ArcLength() {
  const cf = useColor("f");
  const cc = useColor("chord");
  const [i, setI] = useState(0);
  const [n, setN] = useState(3);
  const q = ARCS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 380), [q]);
  const L = chordLength(q.f, q.a, q.b, n);
  // One-sided difference where the symmetric one would step outside the domain (e.g. x^(3/2) at 0).
  const slope = (x: number) => {
    const d = deriv(q.f, x);
    return Number.isFinite(d) ? d : (q.f(x + 1e-5) - q.f(x)) / 1e-5;
  };
  const exact = simpson((x) => Math.sqrt(1 + slope(x) ** 2), q.a, q.b, 1000);
  usePublish({ name: q.name, n, L: n2(L, 5), exact: n2(exact, 5) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `${n} chords`, value: n2(L, 5), color: cc },
            { label: "arc length ∫√(1 + f′²) dx", value: n2(exact, 5), color: cf },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {ARCS.map((a, j) => (
              <Btn key={a.name} active={j === i} onClick={() => setI(j)}>
                {a.name}
              </Btn>
            ))}
          </div>
          <Slider label="chords n" value={n} min={1} max={50} step={1} onChange={setN} color={cc} />
        </>
      }
    >
      <Stage frame={frame} step={0.5} stepY={q.frame[3] > 2 ? 1 : 0.5} label={`Arc length of ${q.name} with ${n} chords`}>
        <Plot f={q.f} from={q.a} to={q.b} color={cf} width={5} opacity={0.5} />
        {Array.from({ length: n }, (_, k) => {
          const [x0, x1] = [q.a + ((q.b - q.a) * k) / n, q.a + ((q.b - q.a) * (k + 1)) / n];
          return (
            <g key={k}>
              <Seg x1={x0} y1={q.f(x0)} x2={x1} y2={q.f(x1)} color={cc} width={2} />
              <circle cx={frame.X(x1)} cy={frame.Y(q.f(x1))} r={3} fill={cc} />
            </g>
          );
        })}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Each chord has length √(Δx² + Δy²) = √(1 + (Δy/Δx)²)·Δx. As the chords shrink, Δy/Δx becomes f′(x), giving L = ∫ √(1 + f′(x)²) dx.
      </div>
    </Panel>
  );
}

/* ================= 6.5 Work done by a variable force ================= */

export function WorkSpring() {
  const cf = useColor("force");
  const cw = useColor("work");
  const [k, setK] = useState(50);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0.2);
  const frame = useMemo(() => makeFrame(-0.02, 0.42, -2, k * 0.42 * 1.1, 560, 360), [k]);
  const W = (k / 2) * (b * b - a * a);
  usePublish({ k, a: n2(a, 3), b: n2(b, 3), W: n2(W, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "force F(x) = kx", value: `${k}x N`, color: cf },
            { label: `work stretching from ${n2(a, 2)} to ${n2(b, 2)} m`, value: `${n2(W, 4)} J`, color: cw },
          ]}
        />
      }
      controls={
        <>
          <Slider label="spring constant k (N/m)" value={k} min={10} max={200} step={10} onChange={setK} color={cf} />
          <Slider label="start stretch a (m)" value={a} min={0} max={0.4} step={0.01} onChange={(v) => setA(Math.min(v, b))} format={(v) => v.toFixed(2)} />
          <Slider label="end stretch b (m)" value={b} min={0} max={0.4} step={0.01} onChange={(v) => setB(Math.max(v, a))} color={cw} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} step={0.05} stepY={Math.max(2, Math.round((k * 0.42) / 5))} label={`Force on a spring with k = ${k}, work from ${a} to ${b}`}>
        <polygon points={[`${frame.X(a)},${frame.Y(0)}`, `${frame.X(a)},${frame.Y(k * a)}`, `${frame.X(b)},${frame.Y(k * b)}`, `${frame.X(b)},${frame.Y(0)}`].join(" ")} fill={cw} opacity={0.35} />
        <Plot f={(x) => k * x} from={0} to={0.42} color={cf} width={3} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Work = force × distance, but the force grows as the spring stretches. Over a tiny stretch dx the force is nearly constant, so W = ∫ F(x) dx: the shaded area. The same idea handles pumping liquids and lifting cables.
      </div>
    </Panel>
  );
}

/* ================= 6.6 Center of mass: a balance beam ================= */

export function Balance() {
  const cm = useColor("mass");
  const cc = useColor("com");
  const [ms, setMs] = useState<[number, number][]>([
    [1, 2],
    [4, 3],
    [6, 5],
  ]);
  const M = ms.reduce((s, [, m]) => s + m, 0);
  const Mx = ms.reduce((s, [x, m]) => s + x * m, 0);
  const xbar = Mx / M;
  const frame = makeFrame(-0.5, 8.5, -2, 4, 560, 280);
  usePublish({ M, Mx: n2(Mx, 3), xbar: n2(xbar, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "total mass M", value: `${M} kg`, color: cm },
            { label: "moment Σ mᵢxᵢ", value: n2(Mx, 3), color: cm },
            { label: "centre of mass x̄ = moment / M", value: n2(xbar, 3), color: cc },
          ]}
        />
      }
      controls={
        <>
          {ms.map(([, m], j) => (
            <Slider key={j} label={`mass ${j + 1} (kg)`} value={m} min={1} max={10} step={1} onChange={(v) => setMs(ms.map((p, k) => (k === j ? [p[0], v] : p)))} color={cm} />
          ))}
          <p className={`text-[0.8rem] ${dim}`}>Drag the masses along the beam.</p>
        </>
      }
    >
      <Stage frame={frame} grid={false} label={`Masses on a beam balancing at ${n2(xbar, 2)}`}>
        <Seg x1={0} y1={0} x2={8} y2={0} color="var(--lab-ink)" width={4} />
        <polygon points={`${frame.X(xbar)},${frame.Y(0) + 4} ${frame.X(xbar) - 14},${frame.Y(0) + 30} ${frame.X(xbar) + 14},${frame.Y(0) + 30}`} fill={cc} />
        <Label x={xbar} y={-1.6} color={cc}>
          x̄ = {n2(xbar, 2)}
        </Label>
        {ms.map(([x, m], j) => (
          <g key={j}>
            <rect x={frame.X(x) - 6 - m * 1.5} y={frame.Y(0) - 8 - m * 6} width={12 + m * 3} height={m * 6 + 4} fill={cm} opacity={0.7} />
            <Label x={x} y={0} dy={-14 - m * 6} color={cm}>
              {m} kg
            </Label>
            <Handle x={x} y={0} color={cm} label={`mass ${j + 1}`} r={5} onMove={(nx) => setMs(ms.map((p, k) => (k === j ? [Math.round(nx * 4) / 4, p[1]] : p)))} constrain={(nx) => [Math.max(0, Math.min(8, nx)), 0]} />
          </g>
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The beam balances where the total moment about that point is zero: x̄ = Σmᵢxᵢ / Σmᵢ. For a continuous rod or plate, the sums become integrals of density.
      </div>
    </Panel>
  );
}
