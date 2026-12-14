/**
 * Instruments for Algebra & Trigonometry, Chapter 9 (Trigonometric Identities and Equations).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { piText } from "./ch7";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const PI = Math.PI;
const rad = (d: number) => (d * PI) / 180;

/* ---------- pure helpers (tested) ---------- */

/** Do two functions agree at many points where both are defined? */
export function looksIdentical(f: (x: number) => number, g: (x: number) => number): boolean {
  let compared = 0;
  for (let i = 0; i < 400; i++) {
    const x = -6 + 0.0313 * i + 0.0007;
    const a = f(x);
    const b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a) > 1e6 || Math.abs(b) > 1e6) continue;
    compared++;
    if (Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(a))) return false;
  }
  return compared > 50;
}

/** Solutions of f(kx) = c in [0, 2π) for f = sin, cos or tan. */
export function solveTrig(fn: "sin" | "cos" | "tan", k: number, c: number): number[] {
  const base: number[] = [];
  if (fn === "sin") {
    if (Math.abs(c) > 1) return [];
    const a = Math.asin(c);
    base.push(a, PI - a);
  } else if (fn === "cos") {
    if (Math.abs(c) > 1) return [];
    const a = Math.acos(c);
    base.push(a, -a);
  } else base.push(Math.atan(c));
  const period = fn === "tan" ? PI : 2 * PI;
  const out: number[] = [];
  for (const b of base)
    for (let m = -2 * k - 2; m <= 2 * k + 2; m++) {
      const x = (b + m * period) / k;
      if (x >= -1e-9 && x < 2 * PI - 1e-9 && !out.some((y) => Math.abs(y - x) < 1e-9)) out.push(Math.max(0, x));
    }
  return out.sort((p, q) => p - q);
}

/* ================= 9.1 Is it an identity? ================= */

const PAIRS: { lhs: string; rhs: string; f: (x: number) => number; g: (x: number) => number }[] = [
  { lhs: "sin²x + cos²x", rhs: "1", f: (x) => Math.sin(x) ** 2 + Math.cos(x) ** 2, g: () => 1 },
  { lhs: "tan x · cos x", rhs: "sin x", f: (x) => Math.tan(x) * Math.cos(x), g: Math.sin },
  { lhs: "sec x − cos x", rhs: "sin x · tan x", f: (x) => 1 / Math.cos(x) - Math.cos(x), g: (x) => Math.sin(x) * Math.tan(x) },
  { lhs: "(1 − cos²x)/sin x", rhs: "sin x", f: (x) => (1 - Math.cos(x) ** 2) / Math.sin(x), g: Math.sin },
  { lhs: "sin(2x)", rhs: "2 sin x", f: (x) => Math.sin(2 * x), g: (x) => 2 * Math.sin(x) },
  { lhs: "1 + tan²x", rhs: "sec²x", f: (x) => 1 + Math.tan(x) ** 2, g: (x) => 1 / Math.cos(x) ** 2 },
];

const frameID = makeFrame(-2 * PI, 2 * PI, -3, 3, 560, 380);

export function IdentityCheck() {
  const cl = useColor("lhs");
  const cr = useColor("rhs");
  const cp = useColor("probe");
  const [i, setI] = useState(0);
  const [x, setX] = useState(1);
  const p = PAIRS[i];
  const same = looksIdentical(p.f, p.g);
  const [a, b] = [p.f(x), p.g(x)];
  const show = (v: number) => (Number.isFinite(v) && Math.abs(v) < 1e6 ? n2(v, 4) : "undefined");
  usePublish({ lhs: p.lhs, rhs: p.rhs, same: same ? "an identity" : "not an identity", x: n2(x, 2), a: show(a), b: show(b) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: p.lhs, value: show(a), color: cl },
            { label: p.rhs, value: show(b), color: cr },
            { label: "verdict", value: same ? "identity: equal wherever both are defined" : "not an identity", color: cp },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PAIRS.map((q, j) => (
              <Btn key={j} active={j === i} onClick={() => setI(j)}>
                {q.lhs} = {q.rhs}?
              </Btn>
            ))}
          </div>
          <Slider label="test x" value={x} min={-2 * PI} max={2 * PI} step={0.05} onChange={setX} color={cp} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frameID} step={PI / 2} label={`${p.lhs} against ${p.rhs}: ${same ? "identical" : "different"}`}>
        <Plot f={p.g} color={cr} width={6} opacity={0.45} />
        <Plot f={p.f} color={cl} width={2.5} />
        <Seg x1={x} y1={-3} x2={x} y2={3} color={cp} width={1.2} dash="3 4" />
        {Number.isFinite(a) && Math.abs(a) < 3 && <circle cx={frameID.X(x)} cy={frameID.Y(a)} r={6} fill={cl} />}
        {Number.isFinite(b) && Math.abs(b) < 3 && <circle cx={frameID.X(x)} cy={frameID.Y(b)} r={4} fill={cr} />}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        An identity is true for <em>every</em> x where both sides exist: the thin curve rides inside the thick one everywhere. A graph is evidence; algebra is proof.
      </div>
    </Panel>
  );
}

/* ================= 9.2 Angle sums ================= */

const frameAS = makeFrame(-1.5, 1.5, -1.3, 1.3, 520, 450);

export function AngleSum() {
  const ca = useColor("alpha");
  const cb = useColor("beta");
  const cs = useColor("sum");
  const cw = useColor("wrong");
  const [al, setAl] = useState(45);
  const [be, setBe] = useState(30);
  const [A, B] = [rad(al), rad(be)];
  const exact = Math.cos(A + B);
  const formula = Math.cos(A) * Math.cos(B) - Math.sin(A) * Math.sin(B);
  const naive = Math.cos(A) + Math.cos(B);
  const sinSum = Math.sin(A) * Math.cos(B) + Math.cos(A) * Math.sin(B);
  usePublish({ al, be, cosSum: n2(exact, 4), formula: n2(formula, 4), naive: n2(naive, 4), sinSum: n2(sinSum, 4) });
  const R = frameAS.X(1) - frameAS.X(0);
  const arc = (from: number, to: number, r: number) =>
    `M${frameAS.X(r * Math.cos(from))} ${frameAS.Y(r * Math.sin(from))} A ${r * R} ${r * R} 0 ${to - from > PI ? 1 : 0} 0 ${frameAS.X(r * Math.cos(to))} ${frameAS.Y(r * Math.sin(to))}`;

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `cos(${al}° + ${be}°)`, value: n2(exact, 4), color: cs },
            { label: "cos α cos β − sin α sin β", value: n2(formula, 4), color: cs },
            { label: "cos α + cos β (tempting, wrong)", value: n2(naive, 4), color: cw },
            { label: "sin α cos β + cos α sin β", value: `${n2(sinSum, 4)} = sin(α + β)` },
          ]}
        />
      }
      controls={
        <>
          <Slider label="α (degrees)" value={al} min={0} max={180} step={5} onChange={setAl} color={ca} />
          <Slider label="β (degrees)" value={be} min={0} max={180} step={5} onChange={setBe} color={cb} />
        </>
      }
    >
      <Stage frame={frameAS} grid={false} step={0.5} label={`Angles ${al} and ${be} degrees and their sum`}>
        <circle cx={frameAS.X(0)} cy={frameAS.Y(0)} r={R} fill="none" style={{ stroke: "var(--lab-line)" }} strokeWidth={1.5} />
        <path d={arc(0, A, 0.3)} fill="none" stroke={ca} strokeWidth={3} />
        <path d={arc(A, A + B, 0.42)} fill="none" stroke={cb} strokeWidth={3} />
        <Seg x1={0} y1={0} x2={Math.cos(A)} y2={Math.sin(A)} color={ca} width={2.5} />
        <Seg x1={0} y1={0} x2={Math.cos(A + B)} y2={Math.sin(A + B)} color={cs} width={3} />
        <Seg x1={Math.cos(A + B)} y1={0} x2={Math.cos(A + B)} y2={Math.sin(A + B)} color={cs} width={1.2} dash="3 4" />
        <circle cx={frameAS.X(Math.cos(A + B))} cy={frameAS.Y(0)} r={6} fill={cs} />
        <Label x={Math.cos(A + B)} y={0} dy={20} color={cs}>
          cos(α + β) = {n2(exact, 3)}
        </Label>
        <circle cx={frameAS.X(Math.cos(A + B))} cy={frameAS.Y(Math.sin(A + B))} r={6} fill={cs} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Turning by α and then by β lands at α + β, but its x-coordinate isn&apos;t cos α + cos β. The sum formula mixes both angles&apos; sines and cosines.
      </div>
    </Panel>
  );
}

/* ================= 9.3 Double and half angles ================= */

const frameDA = makeFrame(-PI, 2 * PI, -2.2, 2.2, 560, 380);

export function DoubleAngle() {
  const cd = useColor("double");
  const cw = useColor("wrong");
  const ch = useColor("half");
  const [mode, setMode] = useState<"double" | "half">("double");
  const [th, setTh] = useState(120);
  const t = rad(th);
  const half = Math.sin(t / 2);
  const formula = Math.sqrt((1 - Math.cos(t)) / 2);
  const sign = t / 2 >= 0 && t / 2 <= PI ? "+" : "−";
  usePublish({ mode, th, sin2: n2(Math.sin(2 * t), 4), prod: n2(2 * Math.sin(t) * Math.cos(t), 4), half: n2(half, 4), formula: n2(formula, 4), sign });

  return (
    <Panel
      readout={
        mode === "double" ? (
          <Readout
            items={[
              { label: `sin(2 · ${th}°)`, value: n2(Math.sin(2 * t), 4), color: cd },
              { label: "2 sin θ cos θ", value: n2(2 * Math.sin(t) * Math.cos(t), 4), color: cd },
              { label: "2 sin θ (not equal)", value: n2(2 * Math.sin(t), 4), color: cw },
            ]}
          />
        ) : (
          <Readout
            items={[
              { label: `sin(${th}°/2)`, value: n2(half, 4), color: ch },
              { label: "√((1 − cos θ)/2)", value: n2(formula, 4), color: ch },
              { label: "sign from θ/2's quadrant", value: sign },
            ]}
          />
        )
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={mode === "double"} onClick={() => setMode("double")}>
              double angle
            </Btn>
            <Btn active={mode === "half"} onClick={() => setMode("half")}>
              half angle
            </Btn>
          </div>
          <Slider label="θ (degrees)" value={th} min={-180} max={360} step={15} onChange={setTh} />
        </>
      }
    >
      <Stage frame={frameDA} step={PI / 2} label={mode === "double" ? "sin 2x, 2 sin x cos x and 2 sin x" : "sin(x/2) and the half-angle formula"}>
        {mode === "double" ? (
          <>
            <Plot f={(x) => 2 * Math.sin(x)} color={cw} width={2} dash="6 5" />
            <Plot f={(x) => 2 * Math.sin(x) * Math.cos(x)} color={cd} width={6} opacity={0.4} />
            <Plot f={(x) => Math.sin(2 * x)} color={cd} width={2.5} />
            <circle cx={frameDA.X(t)} cy={frameDA.Y(Math.sin(2 * t))} r={6} fill={cd} />
          </>
        ) : (
          <>
            <Plot f={(x) => Math.sqrt((1 - Math.cos(x)) / 2)} color={ch} width={6} opacity={0.35} />
            <Plot f={(x) => Math.sin(x / 2)} color={ch} width={2.5} />
            <circle cx={frameDA.X(t)} cy={frameDA.Y(half)} r={6} fill={ch} />
          </>
        )}
        <Seg x1={t} y1={-2.2} x2={t} y2={2.2} color="var(--lab-dim)" width={1} dash="3 4" />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {mode === "double"
          ? "sin 2θ = 2 sin θ cos θ exactly: the thin curve rides the thick one. Doubling the angle is not doubling the sine (dashed)."
          : "The formula gives |sin(θ/2)| (thick curve); where θ/2 is past π, the true value is its negative: the ± must be chosen by quadrant."}
      </div>
    </Panel>
  );
}

/* ================= 9.4 Beats: a sum that is a product ================= */

const frameBT = makeFrame(0, 4 * PI, -2.3, 2.3, 560, 360);

export function Beats() {
  const cs = useColor("sum");
  const ce = useColor("env");
  const [a, setA] = useState(10);
  const [b, setB] = useState(8);
  const f = (x: number) => Math.cos(a * x) + Math.cos(b * x);
  const env = (x: number) => 2 * Math.cos(((a - b) * x) / 2);
  usePublish({ a, b, avg: n2((a + b) / 2), diff: n2((a - b) / 2), beat: Math.abs(a - b) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "sum", value: `cos(${a}x) + cos(${b}x)`, color: cs },
            { label: "as a product", value: `2 cos(${n2((a + b) / 2)}x) · cos(${n2((a - b) / 2)}x)`, color: ce },
            { label: "beats per 2π", value: Math.abs(a - b), color: ce },
          ]}
        />
      }
      controls={
        <>
          <Slider label="first frequency a" value={a} min={1} max={16} step={1} onChange={setA} color={cs} />
          <Slider label="second frequency b" value={b} min={1} max={16} step={1} onChange={setB} color={cs} />
        </>
      }
    >
      <Stage frame={frameBT} step={PI / 2} stepY={1} label={`cos ${a}x plus cos ${b}x, with envelope`}>
        <Plot f={env} color={ce} width={2} dash="6 5" />
        <Plot f={(x) => -env(x)} color={ce} width={2} dash="6 5" />
        <Plot f={f} color={cs} width={2} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Two close notes swell and fade together. Sum-to-product explains it: the sum is a fast wave at the average frequency inside a slow <span style={{ color: ce }}>envelope</span> at half the
        difference.
      </div>
    </Panel>
  );
}

/* ================= 9.5 Solving trig equations on [0, 2π) ================= */

const frameTS = makeFrame(-0.2, 2 * PI + 0.2, -2.5, 2.5, 560, 380);

export function TrigSolve() {
  const cf = useColor("curve");
  const cl = useColor("level");
  const cs = useColor("sol");
  const [fn, setFn] = useState<"sin" | "cos" | "tan">("sin");
  const [k, setK] = useState(1);
  const [c, setC] = useState(0.5);
  const sols = solveTrig(fn, k, c);
  const base = fn === "sin" ? Math.sin : fn === "cos" ? Math.cos : Math.tan;
  usePublish({ fn, k, c: n2(c, 3), count: sols.length, sols: sols.map(piText).join(", ") || "none" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: `${fn}(${k === 1 ? "" : k}x) = ${n2(c, 3)}`, color: cf },
            { label: "solutions in [0, 2π)", value: sols.map(piText).join(", ") || "none", color: cs },
            { label: "how many", value: sols.length },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["sin", "cos", "tan"] as const).map((q) => (
              <Btn key={q} active={q === fn} onClick={() => setFn(q)}>
                {q}
              </Btn>
            ))}
          </div>
          <Slider label="multiple angle k" value={k} min={1} max={4} step={1} onChange={setK} color={cf} />
          <Slider label="level c" value={c} min={-2} max={2} step={0.05} onChange={setC} color={cl} />
          <div className="flex flex-wrap gap-1.5">
            {[-1, -Math.sqrt(3) / 2, -0.5, 0, 0.5, Math.SQRT2 / 2, Math.sqrt(3) / 2, 1].map((v) => (
              <Btn key={v} active={Math.abs(c - v) < 1e-6} onClick={() => setC(v)}>
                {n2(v, 3)}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameTS} step={PI / 2} label={`${fn}(${k}x) = ${n2(c, 2)}: ${sols.length} solutions in [0, 2π)`}>
        <rect x={frameTS.X(0)} y={frameTS.Y(2.5)} width={frameTS.X(2 * PI) - frameTS.X(0)} height={frameTS.Y(-2.5) - frameTS.Y(2.5)} fill={cs} opacity={0.04} />
        <Plot f={(x) => base(k * x)} from={0} to={2 * PI} color={cf} width={3} />
        <Seg x1={-0.2} y1={c} x2={2 * PI + 0.2} y2={c} color={cl} width={2} dash="7 5" />
        {sols.map((x) => (
          <g key={x}>
            <Seg x1={x} y1={0} x2={x} y2={c} color={cs} width={1.2} dash="3 4" />
            <circle cx={frameTS.X(x)} cy={frameTS.Y(c)} r={6} fill={cs} />
          </g>
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Each crossing of the level line is a solution. The inverse function gives just one of them; symmetry and the period give the rest. A multiple angle k packs k times as many cycles into [0, 2π).
      </div>
    </Panel>
  );
}
