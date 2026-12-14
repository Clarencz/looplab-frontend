/**
 * Instruments for Algebra & Trigonometry, Chapter 10 (Further Applications of Trigonometry).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { piText } from "./ch7";
import { cx as cxText } from "./ch2";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const PI = Math.PI;
const TAU = 2 * PI;
const deg = (r: number) => (r * 180) / PI;
const snap = (v: number, s = 1) => Math.round(v / s) * s;
type P = [number, number];

/* ---------- pure helpers (tested) ---------- */

export function triangle(A: P, B: P, C: P) {
  const d = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const a = d(B, C);
  const b = d(A, C);
  const c = d(A, B);
  const ang = (opp: number, s1: number, s2: number) => Math.acos(Math.max(-1, Math.min(1, (s1 * s1 + s2 * s2 - opp * opp) / (2 * s1 * s2))));
  const angA = ang(a, b, c);
  const angB = ang(b, a, c);
  const angC = PI - angA - angB;
  const s = (a + b + c) / 2;
  const heron = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
  return { a, b, c, A: angA, B: angB, C: angC, area: 0.5 * a * b * Math.sin(angC), heron };
}

/** Roots of r·e^(iθ): n values of r^(1/n)·e^(i(θ + 2πk)/n). */
export function complexRoots(re: number, im: number, n: number): [number, number][] {
  const r = Math.hypot(re, im) ** (1 / n);
  const th = Math.atan2(im, re);
  return Array.from({ length: n }, (_, k) => [r * Math.cos((th + TAU * k) / n), r * Math.sin((th + TAU * k) / n)] as [number, number]);
}

/* ================= 10.1 / 10.2 Oblique triangles ================= */

const frameOT = makeFrame(-1, 11, -1, 7.5, 560, 420);

function ObliqueTriangle({ law }: { law: "sines" | "cosines" }) {
  const ca = useColor("a");
  const cb = useColor("b");
  const cc = useColor("c");
  const cr = useColor("ratio");
  const [A, setA] = useState<P>([0, 0]);
  const [B, setB] = useState<P>([9, 0]);
  const [C, setC] = useState<P>([3, 6]);
  const t = triangle(A, B, C);
  const fmtD = (r: number) => `${n2(deg(r), 1)}°`;
  usePublish({
    a: n2(t.a, 3),
    b: n2(t.b, 3),
    c: n2(t.c, 3),
    A: n2(deg(t.A), 1),
    B: n2(deg(t.B), 1),
    C: n2(deg(t.C), 1),
    ratioA: n2(t.a / Math.sin(t.A), 3),
    ratioB: n2(t.b / Math.sin(t.B), 3),
    ratioC: n2(t.c / Math.sin(t.C), 3),
    area: n2(t.area, 3),
    heron: n2(t.heron, 3),
    cosC: n2(Math.sqrt(t.a ** 2 + t.b ** 2 - 2 * t.a * t.b * Math.cos(t.C)), 3),
  });
  const move = (set: (p: P) => void) => (x: number, y: number) => set([snap(x, 0.5), snap(y, 0.5)]);
  const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

  return (
    <Panel
      readout={
        law === "sines" ? (
          <Readout
            items={[
              { label: "a / sin A", value: n2(t.a / Math.sin(t.A), 3), color: ca },
              { label: "b / sin B", value: n2(t.b / Math.sin(t.B), 3), color: cb },
              { label: "c / sin C", value: n2(t.c / Math.sin(t.C), 3), color: cc },
              { label: "area = ½ab sin C", value: n2(t.area, 3), color: cr },
            ]}
          />
        ) : (
          <Readout
            items={[
              { label: "c (measured)", value: n2(t.c, 3), color: cc },
              { label: "√(a² + b² − 2ab cos C)", value: n2(Math.sqrt(t.a ** 2 + t.b ** 2 - 2 * t.a * t.b * Math.cos(t.C)), 3), color: cc },
              { label: "−2ab cos C (Pythagoras' correction)", value: n2(-2 * t.a * t.b * Math.cos(t.C), 2), color: cr },
              { label: "Heron's area", value: n2(t.heron, 3), color: cr },
            ]}
          />
        )
      }
      controls={
        <p className={`text-[0.8rem] ${dim}`}>
          Drag the three corners. Angles: A {fmtD(t.A)}, B {fmtD(t.B)}, C {fmtD(t.C)}.
        </p>
      }
    >
      <Stage frame={frameOT} label={`Triangle with sides ${n2(t.a, 2)}, ${n2(t.b, 2)}, ${n2(t.c, 2)}`}>
        <polygon points={[A, B, C].map(([x, y]) => `${frameOT.X(x)},${frameOT.Y(y)}`).join(" ")} fill={cr} opacity={0.08} />
        <Seg x1={B[0]} y1={B[1]} x2={C[0]} y2={C[1]} color={ca} width={3.5} />
        <Seg x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} color={cb} width={3.5} />
        <Seg x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} color={cc} width={3.5} />
        <Label x={mid(B, C)[0]} y={mid(B, C)[1]} dy={-8} color={ca}>
          a = {n2(t.a, 2)}
        </Label>
        <Label x={mid(A, C)[0]} y={mid(A, C)[1]} dy={-8} color={cb}>
          b = {n2(t.b, 2)}
        </Label>
        <Label x={mid(A, B)[0]} y={mid(A, B)[1]} dy={18} color={cc}>
          c = {n2(t.c, 2)}
        </Label>
        {(
          [
            [A, "A", t.A],
            [B, "B", t.B],
            [C, "C", t.C],
          ] as [P, string, number][]
        ).map(([p, name, a]) => (
          <Label key={name} x={p[0]} y={p[1]} dy={p === C ? -16 : 24} color="var(--lab-ink)">
            {name} {n2(deg(a), 1)}°
          </Label>
        ))}
        <Handle x={A[0]} y={A[1]} color={cc} label="corner A" onMove={move(setA)} />
        <Handle x={B[0]} y={B[1]} color={cc} label="corner B" onMove={move(setB)} />
        <Handle x={C[0]} y={C[1]} color={ca} label="corner C" onMove={move(setC)} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {law === "sines"
          ? "Each side divided by the sine of its opposite angle gives the same number, whatever shape you drag. That shared ratio is the Law of Sines."
          : "Drag C until angle C is 90°: the correction term vanishes and the Law of Cosines becomes Pythagoras. Obtuse C makes it positive, so c is longer."}
      </div>
    </Panel>
  );
}

export const LawOfSines = () => <ObliqueTriangle law="sines" />;
export const LawOfCosines = () => <ObliqueTriangle law="cosines" />;

/* ================= 10.3 Polar coordinates ================= */

const framePP = makeFrame(-5, 5, -5, 5, 500, 500);

export function PolarPoint() {
  const cr = useColor("r");
  const ct = useColor("theta");
  const cxy = useColor("xy");
  const [p, setP] = useState<P>([-2, 2]);
  const [negR, setNegR] = useState(false);
  const r0 = Math.hypot(p[0], p[1]);
  let th = Math.atan2(p[1], p[0]);
  if (th < 0) th += TAU;
  const [r, t] = negR ? [-r0, (th + PI) % TAU] : [r0, th];
  usePublish({ x: n2(p[0]), y: n2(p[1]), r: n2(r, 3), theta: piText(t), thetaDeg: n2(deg(t), 1) });
  const R = framePP.X(1) - framePP.X(0);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "rectangular (x, y)", value: `(${n2(p[0])}, ${n2(p[1])})`, color: cxy },
            { label: "polar (r, θ)", value: `(${n2(r, 3)}, ${piText(t)})`, color: cr },
            { label: "r = √(x² + y²)", value: n2(r0, 3), color: cr },
            { label: "θ in degrees", value: `${n2(deg(t), 1)}°`, color: ct },
          ]}
        />
      }
      controls={
        <Btn active={negR} onClick={() => setNegR(!negR)}>
          {negR ? "use positive r" : "describe it with negative r"}
        </Btn>
      }
    >
      <Stage frame={framePP} grid={false} label={`Point (${p[0]}, ${p[1]}) is r = ${n2(r, 2)}, θ = ${piText(t)}`}>
        {[1, 2, 3, 4].map((k) => (
          <circle key={k} cx={framePP.X(0)} cy={framePP.Y(0)} r={k * R} fill="none" style={{ stroke: "var(--lab-line)" }} />
        ))}
        {Array.from({ length: 12 }, (_, k) => (k * PI) / 6).map((a) => (
          <Seg key={a} x1={0} y1={0} x2={4.6 * Math.cos(a)} y2={4.6 * Math.sin(a)} color="var(--lab-line)" width={1} />
        ))}
        <path
          d={`M${framePP.X(0.7)} ${framePP.Y(0)} A ${0.7 * R} ${0.7 * R} 0 ${t > PI ? 1 : 0} 0 ${framePP.X(0.7 * Math.cos(t))} ${framePP.Y(0.7 * Math.sin(t))}`}
          fill="none"
          stroke={ct}
          strokeWidth={3}
        />
        {negR && <Seg x1={0} y1={0} x2={1.6 * Math.cos(t)} y2={1.6 * Math.sin(t)} color={ct} width={2} dash="4 4" arrow />}
        <Seg x1={0} y1={0} x2={p[0]} y2={p[1]} color={cr} width={3} />
        <Seg x1={p[0]} y1={0} x2={p[0]} y2={p[1]} color={cxy} width={1.3} dash="3 4" />
        <Seg x1={0} y1={0} x2={p[0]} y2={0} color={cxy} width={1.3} dash="3 4" />
        <Handle x={p[0]} y={p[1]} color={cr} label="point" onMove={(x, y) => setP([snap(x, 0.5), snap(y, 0.5)])} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        x = r cos θ, y = r sin θ. A negative r means: face along θ, then walk backwards. The same point has many polar names.
      </div>
    </Panel>
  );
}

/* ================= 10.4 Polar graphs ================= */

export const POLAR_CURVES: { name: string; r: (t: number) => number; sym: string; turns: number }[] = [
  { name: "r = 2 + 2 cos θ (cardioid)", r: (t) => 2 + 2 * Math.cos(t), sym: "polar axis", turns: 1 },
  { name: "r = 1 + 2 cos θ (inner loop)", r: (t) => 1 + 2 * Math.cos(t), sym: "polar axis", turns: 1 },
  { name: "r = 3 + cos θ (dimpled)", r: (t) => 3 + Math.cos(t), sym: "polar axis", turns: 1 },
  { name: "r = 4 sin 3θ (3-petal rose)", r: (t) => 4 * Math.sin(3 * t), sym: "line θ = π/2", turns: 0.5 },
  { name: "r = 3 cos 2θ (4-petal rose)", r: (t) => 3 * Math.cos(2 * t), sym: "polar axis, θ = π/2 and pole", turns: 1 },
  { name: "r = 4 sin θ (circle)", r: (t) => 4 * Math.sin(t), sym: "line θ = π/2", turns: 0.5 },
  { name: "r = θ/2 (spiral)", r: (t) => t / 2, sym: "none", turns: 1.4 },
];

export function PolarGraph() {
  const cc = useColor("curve");
  const cray = useColor("ray");
  const [i, setI] = useState(0);
  const q = POLAR_CURVES[i];
  const [frac, setFrac] = useState(1);
  const tMax = q.turns * TAU * frac;
  const pts: string[] = [];
  for (let k = 0; k <= 400; k++) {
    const t = (tMax * k) / 400;
    const r = q.r(t);
    pts.push(`${k ? "L" : "M"}${framePP.X(r * Math.cos(t)).toFixed(1)} ${framePP.Y(r * Math.sin(t)).toFixed(1)}`);
  }
  const r = q.r(tMax);
  usePublish({ curve: q.name, sym: q.sym, theta: piText(tMax), r: n2(r, 3) });
  const R = framePP.X(1) - framePP.X(0);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "curve", value: q.name, color: cc },
            { label: "θ so far", value: piText(tMax) },
            { label: "r at that θ", value: `${n2(r, 3)}${r < 0 ? " (drawn backwards)" : ""}`, color: cray },
            { label: "symmetric about", value: q.sym },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {POLAR_CURVES.map((c, j) => (
              <Btn key={c.name} active={j === i} onClick={() => setI(j)}>
                {c.name}
              </Btn>
            ))}
          </div>
          <Slider label="sweep θ" value={frac} min={0.01} max={1} step={0.01} onChange={setFrac} color={cray} format={(v) => `${Math.round(v * 100)}%`} />
        </>
      }
    >
      <Stage frame={framePP} grid={false} label={`Polar graph of ${q.name}`}>
        {[1, 2, 3, 4].map((k) => (
          <circle key={k} cx={framePP.X(0)} cy={framePP.Y(0)} r={k * R} fill="none" style={{ stroke: "var(--lab-line)" }} />
        ))}
        <Seg x1={0} y1={0} x2={4.8 * Math.cos(tMax)} y2={4.8 * Math.sin(tMax)} color={cray} width={1.2} dash="4 4" />
        <path d={pts.join("")} fill="none" stroke={cc} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={framePP.X(r * Math.cos(tMax))} cy={framePP.Y(r * Math.sin(tMax))} r={6} fill={cray} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Sweep θ and watch the point ride the ray. When r goes negative, the point appears on the opposite side of the pole: that is how the inner loop and the rose petals form.
      </div>
    </Panel>
  );
}

/* ================= 10.5 Complex numbers in polar form ================= */

const frameCP = makeFrame(-4.5, 4.5, -4.5, 4.5, 500, 500);

export function ComplexPolar() {
  const cz = useColor("z");
  const cw = useColor("w");
  const cr = useColor("res");
  const [z, setZ] = useState<P>([1, 1]);
  const [w, setW] = useState<P>([1, 1.7]);
  const [mode, setMode] = useState<"×" | "÷" | "power" | "roots">("×");
  const [n, setN] = useState(3);
  const mod = (p: P) => Math.hypot(p[0], p[1]);
  const arg = (p: P) => Math.atan2(p[1], p[0]);
  const fromPolar = (r: number, t: number): P => [r * Math.cos(t), r * Math.sin(t)];
  const res: P | null =
    mode === "×" ? fromPolar(mod(z) * mod(w), arg(z) + arg(w)) : mode === "÷" ? fromPolar(mod(z) / mod(w), arg(z) - arg(w)) : mode === "power" ? fromPolar(mod(z) ** n, n * arg(z)) : null;
  const roots = mode === "roots" ? complexRoots(z[0], z[1], n) : [];
  const polar = (p: P) => `${n2(mod(p), 3)} cis ${piText(arg(p))}`;
  usePublish({ z: cxText(...z), zpolar: polar(z), w: cxText(...w), mode, n, res: res ? cxText(...res) : roots.map((r) => cxText(...r)).join(", "), respolar: res ? polar(res) : "" });
  const R = frameCP.X(1) - frameCP.X(0);
  const usesW = mode === "×" || mode === "÷";

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "z", value: `${cxText(...z)} = ${polar(z)}`, color: cz },
            ...(usesW ? [{ label: "w", value: `${cxText(...w)} = ${polar(w)}`, color: cw }] : []),
            ...(res ? [{ label: mode === "power" ? `z^${n}` : `z ${mode} w`, value: `${cxText(...res)} = ${polar(res)}`, color: cr }] : []),
            ...(mode === "roots" ? [{ label: `${n} roots of z`, value: roots.map((r) => cxText(...r)).join(";  "), color: cr }] : []),
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["×", "÷", "power", "roots"] as const).map((m) => (
              <Btn key={m} active={m === mode} onClick={() => setMode(m)}>
                {m === "power" ? "zⁿ" : m === "roots" ? "ⁿ√z" : `z ${m} w`}
              </Btn>
            ))}
          </div>
          {(mode === "power" || mode === "roots") && <Slider label="n" value={n} min={2} max={8} step={1} onChange={setN} color={cr} />}
        </>
      }
    >
      <Stage frame={frameCP} label={`Complex plane: z = ${cxText(...z)}`}>
        <circle cx={frameCP.X(0)} cy={frameCP.Y(0)} r={R} fill="none" style={{ stroke: "var(--lab-line)" }} strokeDasharray="4 4" />
        <Seg x1={0} y1={0} x2={z[0]} y2={z[1]} color={cz} width={3} arrow />
        {usesW && <Seg x1={0} y1={0} x2={w[0]} y2={w[1]} color={cw} width={3} arrow />}
        {res && Math.abs(res[0]) < 4.5 && Math.abs(res[1]) < 4.5 && <Seg x1={0} y1={0} x2={res[0]} y2={res[1]} color={cr} width={3.5} arrow />}
        {res && !(Math.abs(res[0]) < 4.5 && Math.abs(res[1]) < 4.5) && (
          <Label x={0} y={-4.1} color={cr}>
            result {cxText(...res)} is off the grid
          </Label>
        )}
        {roots.length > 0 && (
          <polygon points={roots.map(([x, y]) => `${frameCP.X(x)},${frameCP.Y(y)}`).join(" ")} fill={cr} opacity={0.12} stroke={cr} strokeWidth={1.5} />
        )}
        {roots.map(([x, y], k) => (
          <circle key={k} cx={frameCP.X(x)} cy={frameCP.Y(y)} r={6} fill={cr} />
        ))}
        <Handle x={z[0]} y={z[1]} color={cz} label="z" onMove={(x, y) => setZ([snap(x, 0.1), snap(y, 0.1)])} />
        {usesW && <Handle x={w[0]} y={w[1]} color={cw} label="w" onMove={(x, y) => setW([snap(x, 0.1), snap(y, 0.1)])} />}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {mode === "roots"
          ? "The n roots share one modulus and are spaced 2π/n apart: always a regular polygon."
          : "In polar form, multiplying multiplies the lengths and adds the angles; dividing divides the lengths and subtracts the angles."}
      </div>
    </Panel>
  );
}

/* ================= 10.6 / 10.7 Parametric curves ================= */

export const PARAM_CURVES: { name: string; x: (t: number) => number; y: (t: number) => number; t0: number; t1: number; rect: string; frame: [number, number, number, number] }[] = [
  { name: "line", x: (t) => 1 + 2 * t, y: (t) => 2 - t, t0: -2, t1: 3, rect: "y = 2 − (x − 1)/2", frame: [-5, 9, -3, 6] },
  { name: "circle", x: (t) => 3 * Math.cos(t), y: (t) => 3 * Math.sin(t), t0: 0, t1: TAU, rect: "x² + y² = 9", frame: [-5, 5, -4, 4] },
  { name: "ellipse", x: (t) => 4 * Math.cos(t), y: (t) => 2 * Math.sin(t), t0: 0, t1: TAU, rect: "x²/16 + y²/4 = 1", frame: [-5, 5, -4, 4] },
  { name: "parabola", x: (t) => t, y: (t) => t * t - 2, t0: -2.5, t1: 2.5, rect: "y = x² − 2", frame: [-4, 4, -3, 5] },
  { name: "projectile", x: (t) => 20 * t, y: (t) => 15 * t - 4.9 * t * t, t0: 0, t1: 15 / 4.9, rect: "y = 0.75x − 0.01225x²", frame: [-3, 66, -2, 14] },
  { name: "Lissajous", x: (t) => 3 * Math.sin(2 * t), y: (t) => 3 * Math.sin(3 * t), t0: 0, t1: TAU, rect: "(no simple rectangular form)", frame: [-4, 4, -4, 4] },
  { name: "cycloid", x: (t) => t - Math.sin(t), y: (t) => 1 - Math.cos(t), t0: 0, t1: 4 * PI, rect: "(no simple rectangular form)", frame: [-0.5, 13, -1.5, 3] },
];

export function Parametric() {
  const cc = useColor("curve");
  const cp = useColor("point");
  const cxx = useColor("x");
  const cy = useColor("y");
  const [i, setI] = useState(1);
  const [frac, setFrac] = useState(0.3);
  const q = PARAM_CURVES[i];
  const frame = makeFrame(...q.frame, 560, 420);
  const t = q.t0 + (q.t1 - q.t0) * frac;
  const [x, y] = [q.x(t), q.y(t)];
  const dt = (q.t1 - q.t0) / 200;
  const [dx, dy] = [q.x(t + dt) - x, q.y(t + dt) - y];
  const len = Math.hypot(dx, dy) || 1;
  const sc = (q.frame[1] - q.frame[0]) / 14;
  const pts: string[] = [];
  for (let k = 0; k <= 300; k++) {
    const u = q.t0 + ((q.t1 - q.t0) * k) / 300;
    pts.push(`${k ? "L" : "M"}${frame.X(q.x(u)).toFixed(1)} ${frame.Y(q.y(u)).toFixed(1)}`);
  }
  usePublish({ curve: q.name, t: n2(t, 3), x: n2(x, 3), y: n2(y, 3), rect: q.rect });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "t", value: n2(t, 3) },
            { label: "x(t)", value: n2(x, 3), color: cxx },
            { label: "y(t)", value: n2(y, 3), color: cy },
            { label: "rectangular form", value: q.rect, color: cc },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PARAM_CURVES.map((c, j) => (
              <Btn key={c.name} active={j === i} onClick={() => setI(j)}>
                {c.name}
              </Btn>
            ))}
          </div>
          <Slider label="parameter t" value={frac} min={0} max={1} step={0.005} onChange={setFrac} color={cp} format={() => n2(t, 2)} />
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] - q.frame[0] > 30 ? 10 : 1} stepY={q.frame[3] - q.frame[2] > 12 ? 2 : 1} label={`Parametric ${q.name}; at t = ${n2(t, 2)} the point is (${n2(x, 2)}, ${n2(y, 2)})`}>
        <path d={pts.join("")} fill="none" stroke={cc} strokeWidth={3} />
        <Seg x1={x} y1={0} x2={x} y2={y} color={cy} width={1.3} dash="3 4" />
        <Seg x1={0} y1={y} x2={x} y2={y} color={cxx} width={1.3} dash="3 4" />
        <Seg x1={x} y1={y} x2={x + (dx / len) * sc} y2={y + (dy / len) * sc} color={cp} width={2.5} arrow />
        <circle cx={frame.X(x)} cy={frame.Y(y)} r={7} fill={cp} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        x and y each depend on t, like a position at time t. The arrow shows the direction of travel, something a rectangular equation can&apos;t show.
      </div>
    </Panel>
  );
}

/* ================= 10.8 Vectors ================= */

const frameVC = makeFrame(-6, 6, -5, 5, 560, 470);

export function Vectors() {
  const cu = useColor("u");
  const cv = useColor("v");
  const cs = useColor("sum");
  const cd = useColor("dot");
  const [u, setU] = useState<P>([3, 1]);
  const [v, setV] = useState<P>([1, 3]);
  const [k, setK] = useState(1);
  const sum: P = [u[0] + k * v[0], u[1] + k * v[1]];
  const mag = (p: P) => Math.hypot(p[0], p[1]);
  const dir = (p: P) => ((deg(Math.atan2(p[1], p[0])) + 360) % 360);
  const dot = u[0] * v[0] + u[1] * v[1];
  const angle = deg(Math.acos(Math.max(-1, Math.min(1, dot / (mag(u) * mag(v) || 1)))));
  const vec = (p: P) => `⟨${n2(p[0])}, ${n2(p[1])}⟩`;
  usePublish({ u: vec(u), v: vec(v), k, sum: vec(sum), magU: n2(mag(u), 3), dirU: n2(dir(u), 1), dot: n2(dot), angle: n2(angle, 1), unit: `⟨${n2(u[0] / mag(u), 3)}, ${n2(u[1] / mag(u), 3)}⟩` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "u", value: `${vec(u)}, |u| = ${n2(mag(u), 3)}, ${n2(dir(u), 1)}°`, color: cu },
            { label: "v", value: `${vec(v)}, |v| = ${n2(mag(v), 3)}`, color: cv },
            { label: k === 1 ? "u + v" : `u + ${n2(k)}v`, value: vec(sum), color: cs },
            { label: "u · v and angle", value: `${n2(dot)},  ${n2(angle, 1)}°${Math.abs(dot) < 1e-9 ? " (orthogonal)" : ""}`, color: cd },
          ]}
        />
      }
      controls={<Slider label="scalar k on v" value={k} min={-2} max={2} step={0.5} onChange={setK} color={cv} />}
    >
      <Stage frame={frameVC} label={`Vectors u ${vec(u)} and v ${vec(v)}`}>
        <Seg x1={u[0]} y1={u[1]} x2={sum[0]} y2={sum[1]} color={cv} width={1.5} dash="5 4" arrow />
        <Seg x1={0} y1={0} x2={sum[0]} y2={sum[1]} color={cs} width={3.5} arrow />
        <Seg x1={0} y1={0} x2={u[0]} y2={u[1]} color={cu} width={3} arrow />
        <Seg x1={0} y1={0} x2={k * v[0]} y2={k * v[1]} color={cv} width={3} arrow />
        <Label x={sum[0]} y={sum[1]} dy={-10} color={cs}>
          {k === 1 ? "u + v" : `u + ${n2(k)}v`}
        </Label>
        <Handle x={u[0]} y={u[1]} color={cu} label="u" onMove={(x, y) => setU([snap(x, 0.5), snap(y, 0.5)])} />
        <Handle x={v[0]} y={v[1]} color={cv} label="v" onMove={(x, y) => setV([snap(x, 0.5), snap(y, 0.5)])} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Add vectors tip to tail. The dot product u·v = u₁v₁ + u₂v₂ = |u||v| cos θ is zero exactly when they&apos;re perpendicular. The handle sets v; k scales it.
      </div>
    </Panel>
  );
}

