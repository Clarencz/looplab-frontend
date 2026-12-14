/**
 * Instruments for Algebra & Trigonometry, Chapter 8 (Periodic Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { piText } from "./ch7";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const PI = Math.PI;

/** Sliders in multiples of π/4 read better as π text. */
const piFmt = (v: number) => piText(v);

/* ================= 8.1 Sinusoids ================= */

const frameSN = makeFrame(-2 * PI, 2 * PI, -5, 5, 560, 400);

export function Sinusoid() {
  const cw = useColor("wave");
  const cA = useColor("amp");
  const cP = useColor("period");
  const cC = useColor("shift");
  const cD = useColor("mid");
  const [fn, setFn] = useState<"sin" | "cos">("sin");
  const [A, setA] = useState(2);
  const [B, setB] = useState(1);
  const [C, setC] = useState(0);
  const [D, setD] = useState(0);
  const base = fn === "sin" ? Math.sin : Math.cos;
  const f = (x: number) => A * base(B * (x - C)) + D;
  const period = (2 * PI) / B;
  const eq = `y = ${A === 1 ? "" : A === -1 ? "−" : n2(A)}${fn}(${B === 1 ? "" : n2(B)}${C === 0 ? "x" : `(x ${C > 0 ? "−" : "+"} ${piText(Math.abs(C))})`})${D === 0 ? "" : D > 0 ? ` + ${D}` : ` − ${-D}`}`;
  usePublish({ eq, amp: n2(Math.abs(A)), period: piText(period), shift: piText(C), mid: D, range: `[${n2(D - Math.abs(A))}, ${n2(D + Math.abs(A))}]` });
  // Start of one cycle: x = C (where the base curve starts its pattern)
  const x0 = C;

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: eq, color: cw },
            { label: "amplitude |A|", value: n2(Math.abs(A)), color: cA },
            { label: "period 2π/B", value: piText(period), color: cP },
            { label: "phase shift C", value: piText(C), color: cC },
            { label: "midline y = D", value: D, color: cD },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={fn === "sin"} onClick={() => setFn("sin")}>
              sine
            </Btn>
            <Btn active={fn === "cos"} onClick={() => setFn("cos")}>
              cosine
            </Btn>
          </div>
          <Slider label="A (amplitude, negative flips)" value={A} min={-4} max={4} step={0.5} onChange={(v) => setA(v === 0 ? (A > 0 ? -0.5 : 0.5) : v)} color={cA} />
          <Slider label="B (cycles per 2π)" value={B} min={0.5} max={4} step={0.5} onChange={setB} color={cP} />
          <Slider label="C (phase shift)" value={C} min={-PI} max={PI} step={PI / 4} onChange={setC} color={cC} format={piFmt} />
          <Slider label="D (midline)" value={D} min={-2} max={2} step={1} onChange={setD} color={cD} />
        </>
      }
    >
      <Stage frame={frameSN} step={PI / 2} label={`Graph of ${eq}`}>
        <Plot f={base} color="var(--lab-dim)" width={1.5} dash="4 5" />
        <Seg x1={-2 * PI} y1={D} x2={2 * PI} y2={D} color={cD} width={1.5} dash="7 5" />
        {/* one period, measured from the phase-shifted start */}
        <Seg x1={x0} y1={D + Math.abs(A) + 0.5} x2={Math.min(2 * PI, x0 + period)} y2={D + Math.abs(A) + 0.5} color={cP} width={3} />
        <Label x={x0 + Math.min(period, 2 * PI - x0) / 2} y={D + Math.abs(A) + 0.5} dy={-8} color={cP}>
          period {piText(period)}
        </Label>
        <Seg x1={x0 + period / 4} y1={D} x2={x0 + period / 4} y2={f(x0 + period / 4)} color={cA} width={2.5} />
        <Plot f={f} color={cw} width={3.5} />
        <circle cx={frameSN.X(x0)} cy={frameSN.Y(f(x0))} r={6} fill={cC} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        y = A·{fn}(B(x − C)) + D: <span style={{ color: cA }}>A</span> stretches the height, <span style={{ color: cP }}>B</span> squeezes the period to 2π/B,{" "}
        <span style={{ color: cC }}>C</span> slides it sideways and <span style={{ color: cD }}>D</span> lifts the midline. The dashed curve is plain {fn} x.
      </div>
    </Panel>
  );
}

/* ================= 8.2 tan, sec, csc, cot ================= */

type TrigFn = "tan" | "sec" | "csc" | "cot";
const frameTG = makeFrame(-2 * PI, 2 * PI, -6, 6, 560, 420);

export const trigAsymptotes = (fn: TrigFn, B: number, lo: number, hi: number): number[] => {
  // tan, sec: where cos(Bx) = 0 → Bx = π/2 + kπ.  csc, cot: where sin(Bx) = 0 → Bx = kπ.
  const offset = fn === "tan" || fn === "sec" ? PI / 2 : 0;
  const out: number[] = [];
  for (let k = -20; k <= 20; k++) {
    const x = (offset + k * PI) / B;
    if (x > lo + 1e-9 && x < hi - 1e-9) out.push(x);
  }
  return out;
};

export function TrigGraphs() {
  const cf = useColor("graph");
  const cg = useColor("guide");
  const ca = useColor("asym");
  const [fn, setFn] = useState<TrigFn>("tan");
  const [A, setA] = useState(1);
  const [B, setB] = useState(1);
  const g = (x: number) => {
    const u = B * x;
    const v = fn === "tan" ? Math.tan(u) : fn === "sec" ? 1 / Math.cos(u) : fn === "csc" ? 1 / Math.sin(u) : 1 / Math.tan(u);
    return A * v;
  };
  const guide = fn === "sec" ? (x: number) => A * Math.cos(B * x) : fn === "csc" ? (x: number) => A * Math.sin(B * x) : null;
  const asy = trigAsymptotes(fn, B, -2 * PI, 2 * PI);
  const period = fn === "tan" || fn === "cot" ? PI / B : (2 * PI) / B;
  const range = fn === "tan" || fn === "cot" ? "(−∞, ∞)" : `(−∞, ${n2(-Math.abs(A))}] ∪ [${n2(Math.abs(A))}, ∞)`;
  usePublish({ fn, A, B, period: piText(period), range, asym: asy.filter((x) => x >= 0).slice(0, 2).map(piText).join(", ") });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "function", value: `y = ${A === 1 ? "" : n2(A)}${fn}(${B === 1 ? "" : n2(B)}x)`, color: cf },
            { label: "period", value: piText(period) },
            { label: "range", value: range },
            { label: "asymptotes near 0", value: asy.filter((x) => Math.abs(x) < PI + 1e-9).map(piText).join(", ") || "none in view", color: ca },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["tan", "sec", "csc", "cot"] as TrigFn[]).map((k) => (
              <Btn key={k} active={k === fn} onClick={() => setFn(k)}>
                {k} x
              </Btn>
            ))}
          </div>
          <Slider label="A (vertical stretch)" value={A} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (A > 0 ? -0.5 : 0.5) : v)} color={cf} />
          <Slider label="B (horizontal squeeze)" value={B} min={0.5} max={3} step={0.5} onChange={setB} color={cf} />
        </>
      }
    >
      <Stage frame={frameTG} step={PI / 2} label={`Graph of y = ${A} ${fn}(${B}x)`}>
        {asy.map((x) => (
          <Seg key={x} x1={x} y1={-6} x2={x} y2={6} color={ca} width={1.3} dash="5 5" />
        ))}
        {guide && <Plot f={guide} color={cg} width={1.8} dash="4 4" />}
        <Plot f={(x) => (asy.some((v) => Math.abs(x - v) < 0.02) ? NaN : g(x))} color={cf} width={3} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {fn === "sec" || fn === "csc"
          ? `${fn} is 1/${fn === "sec" ? "cos" : "sin"}: it touches the dashed guide at its peaks and troughs and blows up where the guide crosses 0.`
          : `${fn} = ${fn === "tan" ? "sin/cos" : "cos/sin"}: asymptotes where the denominator is 0, and a period of π/B, half that of sine.`}
      </div>
    </Panel>
  );
}

/* ================= 8.3 Inverse trig: restricted and mirrored ================= */

type InvFn = "sin" | "cos" | "tan";
const frameIT = makeFrame(-3.4, 3.4, -3.4, 3.4, 520, 520);

export function InverseTrig() {
  const cf = useColor("f");
  const ci = useColor("inv");
  const cm = useColor("mirror");
  const [fn, setFn] = useState<InvFn>("sin");
  const [v, setV] = useState(0.5);
  const spec = {
    sin: { f: Math.sin, g: Math.asin, lo: -PI / 2, hi: PI / 2, vlo: -1, vhi: 1 },
    cos: { f: Math.cos, g: Math.acos, lo: 0, hi: PI, vlo: -1, vhi: 1 },
    tan: { f: Math.tan, g: Math.atan, lo: -PI / 2 + 0.01, hi: PI / 2 - 0.01, vlo: -3, vhi: 3 },
  }[fn];
  const vv = Math.max(spec.vlo, Math.min(spec.vhi, v));
  const ang = spec.g(vv);
  usePublish({ fn, v: n2(vv, 3), ang: piText(ang), angDec: n2(ang, 4), deg: n2((ang * 180) / PI, 2), restrict: `[${piText(spec.lo)}, ${piText(spec.hi)}]` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `restricted ${fn}`, value: fn === "tan" ? "(−π/2, π/2)" : `[${piText(spec.lo)}, ${piText(spec.hi)}]`, color: cf },
            { label: `${fn}⁻¹(${n2(vv, 3)})`, value: `${piText(ang)}${piText(ang).includes("π") ? ` ≈ ${n2(ang, 4)}` : ""}`, color: ci },
            { label: "in degrees", value: `${n2((ang * 180) / PI, 2)}°`, color: ci },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["sin", "cos", "tan"] as InvFn[]).map((k) => (
              <Btn key={k} active={k === fn} onClick={() => setFn(k)}>
                {k}⁻¹
              </Btn>
            ))}
          </div>
          <Slider label="value v" value={vv} min={spec.vlo} max={spec.vhi} step={0.05} onChange={setV} color={ci} />
          <div className="flex flex-wrap gap-1.5">
            {(fn === "tan" ? [-Math.sqrt(3), -1, 0, 1, Math.sqrt(3)] : [-1, -Math.SQRT2 / 2, -0.5, 0, 0.5, Math.SQRT2 / 2, Math.sqrt(3) / 2, 1]).map((x) => (
              <Btn key={x} active={Math.abs(vv - x) < 1e-6} onClick={() => setV(x)}>
                {n2(x, 3)}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameIT} step={PI / 2} label={`${fn} restricted to its principal branch and its inverse`}>
        <Plot f={(x) => x} color={cm} width={1.2} dash="5 5" />
        <Plot f={spec.f} color="var(--lab-dim)" width={1.3} dash="3 5" />
        <Plot f={spec.f} from={spec.lo} to={spec.hi} color={cf} width={3.5} />
        <Plot f={(x) => (x < spec.vlo - 1e-9 || x > spec.vhi + 1e-9 ? NaN : spec.g(x))} from={Math.max(-3.4, spec.vlo)} to={Math.min(3.4, spec.vhi)} color={ci} width={3.5} />
        <Seg x1={vv} y1={0} x2={vv} y2={ang} color={ci} width={1.4} dash="3 4" />
        <circle cx={frameIT.X(vv)} cy={frameIT.Y(ang)} r={7} fill={ci} />
        <circle cx={frameIT.X(ang)} cy={frameIT.Y(vv)} r={6} fill={cf} />
        <Label x={vv} y={ang} dy={ang >= 0 ? -14 : 22} color={ci}>
          ({n2(vv, 2)}, {piText(ang)})
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {fn} isn&apos;t one-to-one, so we keep only the solid branch, which takes every value once. Mirroring that branch in y = x gives {fn}⁻¹, whose outputs always lie in{" "}
        {fn === "tan" ? "(−π/2, π/2)" : `[${piText(spec.lo)}, ${piText(spec.hi)}]`}.
      </div>
    </Panel>
  );
}
