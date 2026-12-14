/**
 * Instruments for Algebra & Trigonometry, Chapter 2 (Equations and Inequalities).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const snap = (v: number, s = 1) => Math.round(v / s) * s;
const pt = (x: number, y: number) => `(${n2(x)}, ${n2(y)})`;

/* ---------- pure helpers (tested) ---------- */

/** "y = 2x − 3", "y = −x", "y = 4", "x = 2" for the line through two points. */
export function lineThrough(x1: number, y1: number, x2: number, y2: number): { m: number; b: number; text: string } {
  if (Math.abs(x2 - x1) < 1e-9) return { m: Infinity, b: NaN, text: `x = ${n2(x1)}` };
  const m = (y2 - y1) / (x2 - x1);
  const b = y1 - m * x1;
  return { m, b, text: `y = ${linear(m, b)}` };
}

/** "2x − 3", "−x", "4", "0.5x + 1". */
export function linear(m: number, b: number, v = "x"): string {
  const mm = Math.abs(m - Math.round(m)) < 1e-9 ? Math.round(m) : +m.toFixed(2);
  const bb = +b.toFixed(2);
  let s = mm === 0 ? "" : mm === 1 ? v : mm === -1 ? `−${v}` : `${n2(mm)}${v}`;
  if (bb !== 0 || !s) s += s ? ` ${bb < 0 ? "−" : "+"} ${n2(Math.abs(bb))}` : n2(bb);
  return s;
}

/** Real roots of ax² + bx + c (a ≠ 0), smallest first. */
export function quadRoots(a: number, b: number, c: number): number[] {
  const d = b * b - 4 * a * c;
  if (d < -1e-12) return [];
  if (Math.abs(d) <= 1e-12) return [-b / (2 * a)];
  const r = [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)];
  return r.sort((p, q) => p - q);
}

/** Interval-notation text for |x − c| op r. */
export function absSolution(c: number, r: number, op: "<" | "≤" | ">" | "≥"): string {
  const [lo, hi] = [n2(c - r), n2(c + r)];
  if (op === "<") return r <= 0 ? "∅ (no solution)" : `(${lo}, ${hi})`;
  if (op === "≤") return r < 0 ? "∅ (no solution)" : r === 0 ? `{${n2(c)}}` : `[${lo}, ${hi}]`;
  if (op === ">") return r < 0 ? "(−∞, ∞)" : `(−∞, ${lo}) ∪ (${hi}, ∞)`;
  return r <= 0 ? "(−∞, ∞)" : `(−∞, ${lo}] ∪ [${hi}, ∞)`;
}

/** Candidates from squaring √(x + a) = x − b, and which survive the check. */
export function radicalCandidates(a: number, b: number): { x: number; keep: boolean }[] {
  // (x − b)² = x + a  →  x² − (2b + 1)x + (b² − a) = 0
  return quadRoots(1, -(2 * b + 1), b * b - a).map((x) => ({ x, keep: x - b >= -1e-9 && x + a >= -1e-9 }));
}

/* ================= 2.1 Distance and midpoint ================= */

const frameCP = makeFrame(-6, 6, -5, 5, 560, 400);

export function DistanceMidpoint() {
  const cdx = useColor("dx");
  const cdy = useColor("dy");
  const cd = useColor("dist");
  const cm = useColor("mid");
  const [A, setA] = useState<[number, number]>([-3, -2]);
  const [B, setB] = useState<[number, number]>([3, 2]);
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const d = Math.hypot(dx, dy);
  const M: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const exact = Number.isInteger(d) ? String(d) : `√${dx * dx + dy * dy}`;
  usePublish({ A: pt(...A), B: pt(...B), dx, dy, dist: n2(d, 3), exact, M: pt(...M) });
  const move = (set: (p: [number, number]) => void) => (x: number, y: number) => set([snap(x), snap(y)]);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "Δx = x₂ − x₁", value: n2(dx), color: cdx },
            { label: "Δy = y₂ − y₁", value: n2(dy), color: cdy },
            { label: "distance", value: `${exact} ≈ ${n2(d, 3)}`, color: cd },
            { label: "midpoint", value: pt(...M), color: cm },
          ]}
        />
      }
      controls={<p className={`text-[0.8rem] ${dim}`}>Drag A and B. Points snap to whole numbers so you can check the arithmetic by hand.</p>}
    >
      <Stage frame={frameCP} label={`Points A ${pt(...A)} and B ${pt(...B)}, distance ${n2(d, 3)}, midpoint ${pt(...M)}`}>
        <Seg x1={A[0]} y1={A[1]} x2={B[0]} y2={A[1]} color={cdx} width={2.5} dash="6 4" />
        <Seg x1={B[0]} y1={A[1]} x2={B[0]} y2={B[1]} color={cdy} width={2.5} dash="6 4" />
        <Seg x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} color={cd} width={3} />
        {dx !== 0 && (
          <Label x={(A[0] + B[0]) / 2} y={A[1]} dy={dy >= 0 ? 16 : -8} color={cdx}>
            Δx = {n2(dx)}
          </Label>
        )}
        {dy !== 0 && (
          <Label x={B[0]} y={(A[1] + B[1]) / 2} dy={4} anchor={dx >= 0 ? "start" : "end"} color={cdy}>
            {dx >= 0 ? "  " : ""}Δy = {n2(dy)}
            {dx < 0 ? "  " : ""}
          </Label>
        )}
        <circle cx={frameCP.X(M[0])} cy={frameCP.Y(M[1])} r={6} fill={cm} />
        <Label x={M[0]} y={M[1]} dy={-12} color={cm}>
          M {pt(...M)}
        </Label>
        <Handle x={A[0]} y={A[1]} color={cd} label="point A" onMove={move(setA)} />
        <Handle x={B[0]} y={B[1]} color={cd} label="point B" onMove={move(setB)} />
        <Label x={A[0]} y={A[1]} dy={24} color={cd}>
          A {pt(...A)}
        </Label>
        <Label x={B[0]} y={B[1]} dy={-16} color={cd}>
          B {pt(...B)}
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        d = √(<span style={{ color: cdx }}>{n2(dx)}</span>² + <span style={{ color: cdy }}>{n2(dy)}</span>²) = √{dx * dx + dy * dy}
        {Number.isInteger(d) ? " = " : " ≈ "}
        <span style={{ color: cd }}>{Number.isInteger(d) ? d : n2(d, 3)}</span>
      </div>
    </Panel>
  );
}

/* ================= 2.2 Parallel and perpendicular lines ================= */

const frameLP = makeFrame(-6, 6, -5, 5, 560, 400);

export function LinePair() {
  const c1 = useColor("one");
  const c2 = useColor("two");
  const cr = useColor("rel");
  const [P, setP] = useState<[number, number]>([-4, -3]);
  const [Q, setQ] = useState<[number, number]>([2, 1]);
  const [R, setR] = useState<[number, number]>([-2, 3]);
  const [S, setS] = useState<[number, number]>([1, 1]);
  const l1 = lineThrough(...P, ...Q);
  const l2 = lineThrough(...R, ...S);
  const vert = (m: number) => !Number.isFinite(m);
  const parallel = (vert(l1.m) && vert(l2.m)) || (!vert(l1.m) && !vert(l2.m) && Math.abs(l1.m - l2.m) < 1e-9);
  const perp =
    (vert(l1.m) && Math.abs(l2.m) < 1e-9) || (vert(l2.m) && Math.abs(l1.m) < 1e-9) || (!vert(l1.m) && !vert(l2.m) && Math.abs(l1.m * l2.m + 1) < 1e-9);
  const same = parallel && !vert(l1.m) && Math.abs(l1.b - l2.b) < 1e-9;
  const rel = same ? "same line" : parallel ? "parallel" : perp ? "perpendicular" : "neither";
  const slope = (m: number) => (vert(m) ? "undefined" : n2(m, 3));
  const product = !vert(l1.m) && !vert(l2.m) ? n2(l1.m * l2.m, 3) : "—";
  usePublish({ m1: slope(l1.m), m2: slope(l2.m), product, rel, eq1: l1.text, eq2: l2.text });

  const draw = (l: { m: number; b: number }, p: [number, number], color: string) =>
    vert(l.m) ? <Seg x1={p[0]} y1={-5} x2={p[0]} y2={5} color={color} width={3} /> : <Plot f={(x) => l.m * x + l.b} color={color} width={3} />;
  // Move S so the second line is parallel / perpendicular to the first, keeping R.
  const make = (kind: "par" | "perp") => {
    const [dx, dy] = [Q[0] - P[0], Q[1] - P[1]];
    let [ux, uy] = kind === "par" ? [dx, dy] : [-dy, dx];
    const k = Math.max(Math.abs(ux), Math.abs(uy));
    const scale = k > 4 ? 0.5 : 1;
    [ux, uy] = [ux * scale, uy * scale];
    let [sx, sy] = [R[0] + ux, R[1] + uy];
    if (Math.abs(sx) > 6 || Math.abs(sy) > 5) [sx, sy] = [R[0] - ux, R[1] - uy];
    setS([sx, sy]);
  };
  const move = (set: (p: [number, number]) => void) => (x: number, y: number) => set([snap(x, 0.5), snap(y, 0.5)]);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "line 1", value: l1.text, color: c1 },
            { label: "line 2", value: l2.text, color: c2 },
            { label: "slopes m₁, m₂", value: `${slope(l1.m)}, ${slope(l2.m)}` },
            { label: "m₁ × m₂", value: product },
            { label: "relation", value: rel, color: cr },
          ]}
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          <Btn onClick={() => make("par")}>make line 2 parallel</Btn>
          <Btn onClick={() => make("perp")}>make line 2 perpendicular</Btn>
        </div>
      }
    >
      <Stage frame={frameLP} label={`Line 1 ${l1.text}, line 2 ${l2.text}: ${rel}`}>
        {draw(l1, P, c1)}
        {draw(l2, R, c2)}
        <Handle x={P[0]} y={P[1]} color={c1} label="line 1, first point" onMove={move(setP)} />
        <Handle x={Q[0]} y={Q[1]} color={c1} label="line 1, second point" onMove={move(setQ)} />
        <Handle x={R[0]} y={R[1]} color={c2} label="line 2, first point" onMove={move(setR)} />
        <Handle x={S[0]} y={S[1]} color={c2} label="line 2, second point" onMove={move(setS)} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        <span style={{ color: cr }}>{rel}</span>
        {rel === "perpendicular" && !vert(l1.m) && !vert(l2.m) ? `: ${slope(l1.m)} × ${slope(l2.m)} = −1` : ""}
        {rel === "parallel" ? ": equal slopes, different intercepts" : ""}
      </div>
    </Panel>
  );
}

/* ================= 2.3 Two plans: where do the costs cross? ================= */

const frameBE = makeFrame(0, 40, 0, 60, 560, 380);

export function PlanCompare() {
  const ca = useColor("a");
  const cb = useColor("b");
  const cx = useColor("cross");
  const [feeA, setFeeA] = useState(2.5);
  const [rateA, setRateA] = useState(1.2);
  const [feeB, setFeeB] = useState(10);
  const [rateB, setRateB] = useState(0.7);
  const [km, setKm] = useState(8);
  const A = (x: number) => feeA + rateA * x;
  const B = (x: number) => feeB + rateB * x;
  const cross = Math.abs(rateA - rateB) < 1e-9 ? NaN : (feeB - feeA) / (rateA - rateB);
  const crossShown = Number.isFinite(cross) && cross > 0;
  const cheaper = Math.abs(A(km) - B(km)) < 0.005 ? "tie" : A(km) < B(km) ? "A" : "B";
  usePublish({ feeA, rateA, feeB, rateB, km, costA: A(km).toFixed(2), costB: B(km).toFixed(2), cross: crossShown ? n2(cross, 2) : "never", cheaper });
  const money = (v: number) => `$${v.toFixed(2)}`;

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `plan A at ${n2(km)} km`, value: money(A(km)), color: ca },
            { label: `plan B at ${n2(km)} km`, value: money(B(km)), color: cb },
            { label: "costs equal at", value: crossShown ? `${n2(cross)} km` : "never (for x > 0)", color: cx },
            { label: "cheaper here", value: cheaper === "tie" ? "tie" : `plan ${cheaper}` },
          ]}
        />
      }
      controls={
        <>
          <Slider label="plan A: fixed fee ($)" value={feeA} min={0} max={20} step={0.5} onChange={setFeeA} color={ca} />
          <Slider label="plan A: per km ($)" value={rateA} min={0.1} max={2} step={0.05} onChange={setRateA} color={ca} />
          <Slider label="plan B: fixed fee ($)" value={feeB} min={0} max={20} step={0.5} onChange={setFeeB} color={cb} />
          <Slider label="plan B: per km ($)" value={rateB} min={0.1} max={2} step={0.05} onChange={setRateB} color={cb} />
        </>
      }
    >
      <Stage frame={frameBE} step={5} stepY={10} label={`Cost of plan A and plan B against distance; equal at ${crossShown ? n2(cross) : "no"} km`}>
        <Plot f={A} color={ca} width={3} />
        <Plot f={B} color={cb} width={3} />
        {crossShown && cross <= 40 && B(cross) <= 60 && (
          <>
            <Seg x1={cross} y1={0} x2={cross} y2={B(cross)} color={cx} dash="5 5" width={1.5} />
            <circle cx={frameBE.X(cross)} cy={frameBE.Y(B(cross))} r={6} fill={cx} />
            <Label x={cross} y={B(cross)} dy={-14} color={cx}>
              {n2(cross)} km, {money(B(cross))}
            </Label>
          </>
        )}
        <Handle x={km} y={0} color="var(--lab-ink)" label="distance travelled" onMove={(x) => setKm(snap(x, 0.5))} constrain={(x) => [x, 0]} />
        <Seg x1={km} y1={0} x2={km} y2={Math.min(60, Math.max(A(km), B(km)))} color="var(--lab-dim)" width={1} dash="3 4" />
        <Label x={39} y={Math.min(57, A(39))} anchor="end" dy={-8} color={ca}>
          A
        </Label>
        <Label x={39} y={Math.min(57, B(39))} anchor="end" dy={-8} color={cb}>
          B
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        <span style={{ color: ca }}>{feeA} + {rateA}x</span> = <span style={{ color: cb }}>{feeB} + {rateB}x</span>
        {crossShown ? (
          <>
            {" "}
            → x = ({feeB} − {feeA}) ÷ ({rateA} − {rateB}) = <span style={{ color: cx }}>{n2(cross)}</span>
          </>
        ) : (
          " has no positive solution"
        )}
        <span className="ml-1">(x in km; drag the dot on the axis)</span>
      </div>
    </Panel>
  );
}

/* ================= 2.4 The complex plane ================= */

const frameCx = makeFrame(-6, 6, -5, 5, 560, 400);
type CxOp = "+" | "−" | "×" | "× i";

export const cx = (re: number, im: number) => {
  const r = +re.toFixed(3);
  const i = +im.toFixed(3);
  if (i === 0) return n2(r, 3);
  const ip = Math.abs(i) === 1 ? "i" : `${n2(Math.abs(i), 3)}i`;
  if (r === 0) return i < 0 ? `−${ip}` : ip;
  return `${n2(r, 3)} ${i < 0 ? "−" : "+"} ${ip}`;
};

export function ComplexPlane() {
  const cz = useColor("z");
  const cw = useColor("w");
  const cr = useColor("res");
  const [z, setZ] = useState<[number, number]>([2, 1]);
  const [w, setW] = useState<[number, number]>([1, 2]);
  const [op, setOp] = useState<CxOp>("+");
  const [turns, setTurns] = useState(1);
  const iPow = (k: number): [number, number] => [[1, 0], [0, 1], [-1, 0], [0, -1]][((k % 4) + 4) % 4] as [number, number];
  const mul = (a: [number, number], b: [number, number]): [number, number] => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const res: [number, number] =
    op === "+" ? [z[0] + w[0], z[1] + w[1]] : op === "−" ? [z[0] - w[0], z[1] - w[1]] : op === "×" ? mul(z, w) : mul(z, iPow(turns));
  const onScreen = Math.abs(res[0]) <= 6 && Math.abs(res[1]) <= 5;
  usePublish({ z: cx(...z), w: cx(...w), op, n: turns, ipow: cx(...iPow(turns)), res: cx(...res) });
  const move = (set: (p: [number, number]) => void) => (x: number, y: number) => set([snap(x, 0.5), snap(y, 0.5)]);
  const usesW = op !== "× i";

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "z", value: cx(...z), color: cz },
            ...(usesW ? [{ label: "w", value: cx(...w), color: cw }] : [{ label: `i${turns === 1 ? "" : supN(turns)}`, value: cx(...iPow(turns)), color: cw }]),
            { label: op === "× i" ? `z × i${turns === 1 ? "" : supN(turns)}` : `z ${op} w`, value: cx(...res), color: cr },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["+", "−", "×", "× i"] as CxOp[]).map((o) => (
              <Btn key={o} active={o === op} onClick={() => setOp(o)}>
                {o === "× i" ? "powers of i" : `z ${o} w`}
              </Btn>
            ))}
          </div>
          {op === "× i" && <Slider label="power n in iⁿ" value={turns} min={0} max={8} step={1} onChange={setTurns} color={cw} />}
        </>
      }
    >
      <Stage frame={frameCx} label={`Complex plane: z = ${cx(...z)}, result ${cx(...res)}`}>
        <Label x={5.7} y={0} dy={-8} anchor="end" color="var(--lab-dim)" size={11}>
          real
        </Label>
        <Label x={0} y={4.7} anchor="start" color="var(--lab-dim)" size={11}>
          {"  "}imaginary
        </Label>
        {op === "+" && (
          <>
            <Seg x1={z[0]} y1={z[1]} x2={res[0]} y2={res[1]} color={cw} dash="5 5" width={1.5} />
            <Seg x1={w[0]} y1={w[1]} x2={res[0]} y2={res[1]} color={cz} dash="5 5" width={1.5} />
          </>
        )}
        {op === "× i" &&
          [0, 1, 2, 3].map((k) => {
            const p = mul(z, iPow(k));
            return <circle key={k} cx={frameCx.X(p[0])} cy={frameCx.Y(p[1])} r={4} fill="var(--lab-dim)" opacity={0.6} />;
          })}
        <Seg x1={0} y1={0} x2={z[0]} y2={z[1]} color={cz} width={3} arrow />
        {usesW && <Seg x1={0} y1={0} x2={w[0]} y2={w[1]} color={cw} width={3} arrow />}
        {onScreen ? (
          <>
            <Seg x1={0} y1={0} x2={res[0]} y2={res[1]} color={cr} width={3.5} arrow />
            <Label x={res[0]} y={res[1]} dy={res[1] >= 0 ? -12 : 20} color={cr}>
              {cx(...res)}
            </Label>
          </>
        ) : (
          <Label x={0} y={-4.4} color={cr}>
            result {cx(...res)} is off the grid
          </Label>
        )}
        <Handle x={z[0]} y={z[1]} color={cz} label="z" onMove={move(setZ)} />
        {usesW && <Handle x={w[0]} y={w[1]} color={cw} label="w" onMove={move(setW)} />}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {op === "× i"
          ? `Each × i turns z a quarter-turn anticlockwise; i⁴ = 1, so the powers repeat every 4. i${supN(turns)} = i${supN(turns % 4)} = ${cx(...iPow(turns))}.`
          : op === "×"
            ? `(${cx(...z)})(${cx(...w)}): FOIL, then i² = −1.`
            : "Real parts combine with real parts, imaginary with imaginary: like adding arrows."}
      </div>
    </Panel>
  );
}

const SUPD: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const supN = (n: number) => String(n).split("").map((c) => SUPD[c] ?? c).join("");

/* ================= 2.5 Quadratic: roots, vertex, discriminant ================= */

const frameQ = makeFrame(-6, 6, -6, 6, 560, 420);

export function QuadRoots() {
  const ccurve = useColor("curve");
  const croot = useColor("root");
  const cdisc = useColor("disc");
  const cv = useColor("vertex");
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const aa = a === 0 ? 0.5 : a;
  const disc = b * b - 4 * aa * c;
  const roots = quadRoots(aa, b, c);
  const h = -b / (2 * aa);
  const k = aa * h * h + b * h + c;
  const rootText = roots.length ? roots.map((r) => n2(r, 3)).join(", ") : "no real roots";
  usePublish({ a: aa, b, c, disc: n2(disc), count: roots.length, roots: rootText, h: n2(h, 3), k: n2(k, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "b² − 4ac", value: n2(disc, 3), color: cdisc },
            { label: "real roots", value: rootText, color: croot },
            { label: "vertex (h, k)", value: pt(h, k), color: cv },
          ]}
        />
      }
      controls={
        <>
          <Slider label="a" value={aa} min={-2} max={2} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} color={ccurve} />
          <Slider label="b" value={b} min={-6} max={6} step={1} onChange={setB} color={ccurve} />
          <Slider label="c" value={c} min={-6} max={6} step={1} onChange={setC} color={ccurve} />
        </>
      }
    >
      <Stage frame={frameQ} label={`Graph of y = ${aa}x² + ${b}x + ${c}; roots ${rootText}`}>
        <Plot f={(x) => aa * x * x + b * x + c} color={ccurve} width={3} />
        {Math.abs(h) <= 6 && Math.abs(k) <= 6 && (
          <>
            <Seg x1={h} y1={-6} x2={h} y2={6} color={cv} dash="4 5" width={1.2} />
            <circle cx={frameQ.X(h)} cy={frameQ.Y(k)} r={5} fill={cv} />
          </>
        )}
        {roots
          .filter((r) => Math.abs(r) <= 6)
          .map((r) => (
            <g key={r}>
              <circle cx={frameQ.X(r)} cy={frameQ.Y(0)} r={7} fill={croot} />
              <Label x={r} y={0} dy={24} color={croot}>
                {n2(r, 2)}
              </Label>
            </g>
          ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        x = (−b ± √<span style={{ color: cdisc }}>{n2(disc)}</span>) ÷ {n2(2 * aa)}
        {"  ·  "}
        completed square: y = {aa === 1 ? "" : aa === -1 ? "−" : n2(aa)}(x {h <= 0 ? "+" : "−"} {n2(Math.abs(h), 3)})² {k < 0 ? "−" : "+"} {n2(Math.abs(k), 3)}
      </div>
    </Panel>
  );
}

/* ================= 2.6 Squaring both sides can invent a root ================= */

const frameEx = makeFrame(-4, 9, -5, 7, 560, 400);

export function ExtraneousRoot() {
  const croot = useColor("rootside");
  const cline = useColor("line");
  const cfake = useColor("fake");
  const cok = useColor("ok");
  const [a, setA] = useState(3);
  const [b, setB] = useState(3);
  const cands = radicalCandidates(a, b);
  const kept = cands.filter((c) => c.keep).map((c) => n2(c.x, 3));
  const fake = cands.filter((c) => !c.keep).map((c) => n2(c.x, 3));
  usePublish({ a, b, cands: cands.map((c) => n2(c.x, 3)).join(", ") || "none", kept: kept.join(", ") || "none", fake: fake.join(", ") || "none" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "after squaring", value: cands.map((c) => n2(c.x, 3)).join(", ") || "none" },
            { label: "real solutions", value: kept.join(", ") || "none", color: cok },
            { label: "extraneous", value: fake.join(", ") || "none", color: cfake },
          ]}
        />
      }
      controls={
        <>
          <Slider label="a in √(x + a)" value={a} min={0} max={6} step={1} onChange={setA} color={croot} />
          <Slider label="b in x − b" value={b} min={-2} max={5} step={1} onChange={setB} color={cline} />
        </>
      }
    >
      <Stage frame={frameEx} label={`√(x + ${a}) = x − ${b}: solutions ${kept.join(", ") || "none"}, extraneous ${fake.join(", ") || "none"}`}>
        <Plot f={(x) => (x + a >= 0 ? Math.sqrt(x + a) : NaN)} from={-a} color={croot} width={3} />
        <Plot f={(x) => (x + a >= 0 ? -Math.sqrt(x + a) : NaN)} from={-a} color={cfake} width={2} dash="6 5" />
        <Plot f={(x) => x - b} color={cline} width={3} />
        {cands.map((c) => {
          const y = c.x - b;
          return (
            <g key={c.x}>
              <circle cx={frameEx.X(c.x)} cy={frameEx.Y(y)} r={7} fill={c.keep ? cok : "none"} stroke={c.keep ? cok : cfake} strokeWidth={3} />
              <Label x={c.keep ? c.x - 0.35 : c.x + 0.35} y={y} dy={c.keep ? -12 : 22} anchor={c.keep ? "end" : "start"} color={c.keep ? cok : cfake}>
                x = {n2(c.x, 2)} {c.keep ? "✓" : "✗ extraneous"}
              </Label>
            </g>
          );
        })}
        <Label x={8.6} y={Math.sqrt(8.6 + a)} dy={20} anchor="end" color={croot}>
          y = √(x + {a})
        </Label>
        <Label x={8.6} y={-Math.sqrt(8.6 + a)} dy={18} anchor="end" color={cfake}>
          y = −√(x + {a})
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Squaring gives (x − {n2(b)})² = x + {a}, which is also what <span style={{ color: cfake }}>−√(x + {a})</span> = x − {n2(b)} squares to. Its
        crossings are the extraneous ones.
      </div>
    </Panel>
  );
}

/* ================= 2.7 Inequalities on the number line ================= */

type Op = "<" | "≤" | ">" | "≥";
const flipOp: Record<Op, Op> = { "<": ">", "≤": "≥", ">": "<", "≥": "≤" };

export function InequalityLine() {
  const cs = useColor("sol");
  const cc = useColor("centre");
  const cflip = useColor("flip");
  const [mode, setMode] = useState<"linear" | "abs">("linear");
  const [op, setOp] = useState<Op>("<");
  const [aCo, setACo] = useState(-2);
  const [k, setK] = useState(6);
  const [c, setC] = useState(1);
  const [r, setR] = useState(3);

  // Linear: aCo·x op k  →  x op' k/aCo (flip when dividing by a negative)
  const a = aCo === 0 ? 1 : aCo;
  const flipped = a < 0;
  const linOp = flipped ? flipOp[op] : op;
  const bound = k / a;
  const linText = (linOp === "<" ? `(−∞, ${n2(bound, 3)})` : linOp === "≤" ? `(−∞, ${n2(bound, 3)}]` : linOp === ">" ? `(${n2(bound, 3)}, ∞)` : `[${n2(bound, 3)}, ∞)`);
  const absText = absSolution(c, r, op);
  const text = mode === "linear" ? linText : absText;
  usePublish({ mode, op, a, k, bound: n2(bound, 3), flipped: flipped ? "yes" : "no", c, r, interval: text });

  // Number line from −8 to 8.
  const X = (v: number) => 30 + ((Math.max(-8.6, Math.min(8.6, v)) + 8) / 16) * 500;
  const closed = op === "≤" || op === "≥";
  const bands: [number, number][] =
    mode === "linear"
      ? linOp === "<" || linOp === "≤"
        ? [[-9, bound]]
        : [[bound, 9]]
      : op === "<" || op === "≤"
        ? r > 0 || (r === 0 && closed)
          ? [[c - r, c + r]]
          : []
        : r < 0
          ? [[-9, 9]]
          : [
              [-9, c - r],
              [c + r, 9],
            ];
  const dots = mode === "linear" ? [bound] : r > 0 ? [c - r, c + r] : r === 0 && op !== "<" ? [c] : [];

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "solution set", value: text, color: cs },
            ...(mode === "linear"
              ? [{ label: "divided by a negative?", value: flipped ? `yes: ${op} became ${linOp}` : "no: sign stays", color: cflip }]
              : [{ label: "distance from centre", value: `${op} ${n2(r)}`, color: cc }]),
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={mode === "linear"} onClick={() => setMode("linear")}>
              ax {op} k
            </Btn>
            <Btn active={mode === "abs"} onClick={() => setMode("abs")}>
              |x − c| {op} r
            </Btn>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["<", "≤", ">", "≥"] as Op[]).map((o) => (
              <Btn key={o} active={o === op} onClick={() => setOp(o)}>
                {o}
              </Btn>
            ))}
          </div>
          {mode === "linear" ? (
            <>
              <Slider label="a" value={a} min={-4} max={4} step={1} onChange={(v) => setACo(v === 0 ? (aCo > 0 ? -1 : 1) : v)} color={cflip} />
              <Slider label="k" value={k} min={-8} max={8} step={1} onChange={setK} color={cs} />
            </>
          ) : (
            <>
              <Slider label="centre c" value={c} min={-4} max={4} step={0.5} onChange={setC} color={cc} />
              <Slider label="r" value={r} min={-1} max={5} step={0.5} onChange={setR} color={cs} />
            </>
          )}
        </>
      }
    >
      <div className="p-3" style={{ background: "var(--lab-paper)" }}>
        <div className="mb-2 font-mono text-[1rem]">
          {mode === "linear" ? (
            <>
              <span style={{ color: cflip }}>{n2(a)}</span>x {op} {n2(k)}
              <span className={dim}>{"  →  "}</span>x{" "}
              <span style={{ color: flipped ? cflip : undefined }} className={flipped ? "font-bold" : ""}>
                {linOp}
              </span>{" "}
              {n2(k)} ÷ {n2(a)} = {n2(bound, 3)}
            </>
          ) : (
            <>
              |x − <span style={{ color: cc }}>{n2(c)}</span>| {op} {n2(r)}
              <span className={dim}>{"  ·  "}x is {op === "<" || op === "≤" ? "within" : "farther than"} {n2(r)} of {n2(c)}</span>
            </>
          )}
        </div>
        <svg viewBox="0 0 560 70" className="w-full" role="img" aria-label={`Solution set ${text} on the number line`}>
          <line x1={20} x2={540} y1={30} y2={30} style={{ stroke: "var(--lab-dim)" }} strokeWidth={1.5} />
          {Array.from({ length: 17 }, (_, j) => j - 8).map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1={25} y2={35} style={{ stroke: "var(--lab-dim)" }} />
              <text x={X(t)} y={54} textAnchor="middle" fontSize={11} style={{ fill: "var(--lab-dim)" }} fontFamily="IBM Plex Mono, monospace">
                {String(t).replace("-", "−")}
              </text>
            </g>
          ))}
          {bands.map(([lo, hi], j) => (
            <line key={j} x1={X(lo)} x2={X(hi)} y1={30} y2={30} stroke={cs} strokeWidth={7} strokeLinecap="butt" opacity={0.85} />
          ))}
          {mode === "abs" && <circle cx={X(c)} cy={30} r={3} fill={cc} />}
          {dots
            .filter((d) => Math.abs(d) <= 8.6)
            .map((d, j) => (
              <circle key={j} cx={X(d)} cy={30} r={7} stroke={cs} strokeWidth={3} style={{ fill: closed ? cs : "var(--lab-paper)" }} />
            ))}
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {closed ? "Filled dot, square bracket: the endpoint is included." : "Open dot, round bracket: the endpoint is excluded."}
      </div>
    </Panel>
  );
}
