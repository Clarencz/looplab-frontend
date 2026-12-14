/**
 * Instruments for Algebra & Trigonometry, Chapter 6 (Exponential and Logarithm Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";
import { leastSquares } from "./ch4";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const money = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ---------- pure helpers (tested) ---------- */

/** A = P(1 + r/n)^(nt); n = Infinity means continuous, Pe^(rt). */
export const compound = (P: number, r: number, n: number, t: number) => (Number.isFinite(n) ? P * (1 + r / n) ** (n * t) : P * Math.exp(r * t));

/** log base b of x. */
export const logb = (b: number, x: number) => Math.log(x) / Math.log(b);

/** Fit y = a·bˣ by least squares on (x, ln y). */
export function fitExponential(pts: [number, number][]): { a: number; b: number; r: number } {
  const f = leastSquares(pts.map(([x, y]) => [x, Math.log(y)]));
  return { a: Math.exp(f.b), b: Math.exp(f.m), r: f.r };
}

/** Fit y = a + b·ln x by least squares on (ln x, y). */
export function fitLogarithmic(pts: [number, number][]): { a: number; b: number; r: number } {
  const f = leastSquares(pts.map(([x, y]) => [Math.log(x), y]));
  return { a: f.b, b: f.m, r: f.r };
}

/* ================= 6.1 Compound interest ================= */

const PERIODS: [string, number][] = [
  ["yearly", 1],
  ["quarterly", 4],
  ["monthly", 12],
  ["daily", 365],
  ["continuously", Infinity],
];

export function CompoundInterest() {
  const cs = useColor("simple");
  const cc = useColor("comp");
  const ce = useColor("cont");
  const [P, setP] = useState(1000);
  const [r, setR] = useState(0.06);
  const [ni, setNi] = useState(2);
  const [T, setT] = useState(20);
  const n = PERIODS[ni][1];
  const A = compound(P, r, n, T);
  const S = P * (1 + r * T);
  const C = compound(P, r, Infinity, T);
  const yMax = Math.max(compound(P, r, Infinity, 30), 100) * 1.08;
  const frame = useMemo(() => makeFrame(0, 30, 0, yMax, 560, 400), [yMax]);
  usePublish({ P, r: `${n2(r * 100)}%`, n: PERIODS[ni][0], T, A: money(A), simple: money(S), cont: money(C), gap: money(C - A) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `compounded ${PERIODS[ni][0]}, after ${T} yr`, value: money(A), color: cc },
            { label: "simple interest (no compounding)", value: money(S), color: cs },
            { label: "continuous: Pe^(rt)", value: money(C), color: ce },
          ]}
        />
      }
      controls={
        <>
          <Slider label="principal P" value={P} min={100} max={5000} step={100} onChange={setP} format={(v) => money(v)} />
          <Slider label="annual rate r" value={r} min={0.01} max={0.12} step={0.005} onChange={setR} format={(v) => `${(v * 100).toFixed(1)}%`} color={cc} />
          <Slider label="years t" value={T} min={1} max={30} step={1} onChange={setT} />
          <div className="flex flex-wrap gap-1.5">
            {PERIODS.map(([name], j) => (
              <Btn key={name} active={j === ni} onClick={() => setNi(j)}>
                {name}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frame} step={5} stepY={yMax > 40000 ? 10000 : yMax > 20000 ? 5000 : yMax > 8000 ? 2000 : yMax > 3000 ? 1000 : 500} label={`Growth of ${money(P)} at ${n2(r * 100)}% compounded ${PERIODS[ni][0]}`}>
        <Plot f={(t) => P * (1 + r * t)} color={cs} width={2} dash="6 5" />
        <Plot f={(t) => compound(P, r, Infinity, t)} color={ce} width={2} dash="2 4" />
        <Plot f={(t) => compound(P, r, n, t)} color={cc} width={3.5} />
        <Seg x1={T} y1={0} x2={T} y2={A} color="var(--lab-dim)" width={1} dash="3 4" />
        <circle cx={frame.X(T)} cy={frame.Y(A)} r={6.5} fill={cc} />
        <Label x={T} y={A} dy={-14} color={cc}>
          {money(A)}
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A = P(1 + r/n)^(nt). Compounding more often helps, but less and less: the curve can never pass the continuous limit, Pe^(rt).
      </div>
    </Panel>
  );
}

/* ================= 6.2 Graphs of exponential functions ================= */

const frameEG = makeFrame(-5, 5, -4, 10, 560, 440);

export function ExpGraph() {
  const cb = useColor("base");
  const cf = useColor("graph");
  const ca = useColor("asym");
  const [b, setB] = useState(2);
  const [a, setA] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const f = (x: number) => a * b ** (x - h) + k;
  const kind = b > 1 ? "growth" : b < 1 ? "decay" : "constant";
  const eq = `${a === 1 ? "" : a === -1 ? "−" : n2(a)}${n2(b)}^(x${h === 0 ? "" : h > 0 ? ` − ${h}` : ` + ${-h}`})${k === 0 ? "" : k > 0 ? ` + ${k}` : ` − ${-k}`}`;
  usePublish({ b, a, h, k, eq: `f(x) = ${eq}`, kind, yint: n2(f(0), 3), asym: `y = ${k}`, range: a > 0 ? `(${k}, ∞)` : `(−∞, ${k})` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "function", value: `f(x) = ${eq}`, color: cf },
            { label: "base b", value: `${n2(b)}: ${kind}`, color: cb },
            { label: "asymptote / range", value: `y = ${k} / ${a > 0 ? `(${k}, ∞)` : `(−∞, ${k})`}`, color: ca },
            { label: "y-intercept", value: n2(f(0), 3) },
          ]}
        />
      }
      controls={
        <>
          <Slider label="base b" value={b} min={0.25} max={4} step={0.25} onChange={(v) => setB(v === 1 ? (b > 1 ? 0.75 : 1.25) : v)} color={cb} />
          <Slider label="a (stretch / reflect)" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} color={cf} />
          <Slider label="h (shift right)" value={h} min={-3} max={3} step={1} onChange={setH} color={cf} />
          <Slider label="k (shift up)" value={k} min={-3} max={4} step={1} onChange={setK} color={ca} />
        </>
      }
    >
      <Stage frame={frameEG} label={`Graph of f(x) = ${eq}, asymptote y = ${k}`}>
        <Plot f={(x) => b ** x} color={cb} width={1.8} dash="5 5" />
        <Seg x1={-5} y1={k} x2={5} y2={k} color={ca} width={1.6} dash="6 5" />
        <Plot f={f} color={cf} width={3.5} />
        {[0, 1].map((t) => (
          <circle key={t} cx={frameEG.X(t + h)} cy={frameEG.Y(f(t + h))} r={5} fill={cf} />
        ))}
        <Label x={1 + h} y={f(1 + h)} dy={-12} anchor="start" color={cf}>
          {"  "}({n2(1 + h)}, {n2(f(1 + h))})
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The dashed curve is bˣ itself, through (0, 1) and (1, b). Every exponential graph is that curve moved: it never touches its{" "}
        <span style={{ color: ca }}>asymptote</span>.
      </div>
    </Panel>
  );
}

/* ================= 6.3 Logarithms as exponents: a log ruler ================= */

const BASES: [string, number][] = [
  ["10", 10],
  ["2", 2],
  ["e", Math.E],
];

export function LogRuler() {
  const cx = useColor("exp");
  const cy = useColor("val");
  const [bi, setBi] = useState(0);
  const [x, setX] = useState(2);
  const [name, b] = BASES[bi];
  const y = b ** x;
  const lo = bi === 0 ? -3 : -4;
  const hi = bi === 0 ? 6 : bi === 1 ? 12 : 8;
  const X = (e: number) => 30 + ((e - lo) / (hi - lo)) * 500;
  const fmt = (v: number) => (v >= 1e5 || v < 1e-3 ? v.toExponential(2) : String(+v.toPrecision(5)));
  const logName = name === "10" ? "log" : name === "e" ? "ln" : `log₂`;
  usePublish({ base: name, x: n2(x, 2), y: fmt(y), logform: `${logName}(${fmt(y)}) = ${n2(x, 2)}`, expform: `${name}^${n2(x, 2)} = ${fmt(y)}` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "exponential form", value: `${name}^${n2(x, 2)} = ${fmt(y)}`, color: cy },
            { label: "logarithmic form", value: `${logName}(${fmt(y)}) = ${n2(x, 2)}`, color: cx },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {BASES.map(([nm], j) => (
              <Btn
                key={nm}
                active={j === bi}
                onClick={() => {
                  setBi(j);
                  setX(2);
                }}
              >
                base {nm}
              </Btn>
            ))}
          </div>
          <Slider label="exponent (the logarithm)" value={x} min={lo} max={hi} step={0.05} onChange={setX} color={cx} format={(v) => v.toFixed(2)} />
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: hi - lo + 1 }, (_, j) => lo + j)
              .filter((e) => e >= -2 && e <= (bi === 1 ? 10 : 6))
              .map((e) => (
                <Btn key={e} active={Math.abs(x - e) < 1e-9} onClick={() => setX(e)}>
                  {name}
                  {e < 0 ? `⁻${"⁰¹²³⁴⁵⁶⁷⁸⁹"[-e]}` : "⁰¹²³⁴⁵⁶⁷⁸⁹"[e] ?? `^${e}`}
                </Btn>
              ))}
          </div>
        </>
      }
    >
      <div className="p-3" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 150" className="w-full" role="img" aria-label={`${name} to the ${n2(x, 2)} equals ${fmt(y)}`}>
          <text x={20} y={22} fontSize={11} style={{ fill: "var(--lab-dim)" }} fontFamily="IBM Plex Mono, monospace">
            exponent (log): evenly spaced
          </text>
          <line x1={30} x2={530} y1={44} y2={44} style={{ stroke: "var(--lab-dim)" }} />
          <text x={20} y={136} fontSize={11} style={{ fill: "var(--lab-dim)" }} fontFamily="IBM Plex Mono, monospace">
            value: each step multiplies by {name}
          </text>
          <line x1={30} x2={530} y1={104} y2={104} style={{ stroke: "var(--lab-dim)" }} />
          {Array.from({ length: hi - lo + 1 }, (_, j) => lo + j).map((e) => (
            <g key={e}>
              <line x1={X(e)} x2={X(e)} y1={38} y2={110} style={{ stroke: "var(--lab-line)" }} />
              <text x={X(e)} y={62} textAnchor="middle" fontSize={11} fill={cx} fontFamily="IBM Plex Mono, monospace">
                {String(e).replace("-", "−")}
              </text>
              {(bi !== 1 || e % 2 === 0) && (
                <text x={X(e)} y={96} textAnchor="middle" fontSize={10} fill={cy} fontFamily="IBM Plex Mono, monospace">
                  {fmt(b ** e).replace(/\.?0+e/, "e")}
                </text>
              )}
            </g>
          ))}
          <line x1={X(x)} x2={X(x)} y1={30} y2={116} stroke={cx} strokeWidth={2.5} />
          <circle cx={X(x)} cy={44} r={6} fill={cx} />
          <circle cx={X(x)} cy={104} r={6} fill={cy} />
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A logarithm is an exponent: {logName}(y) answers &quot;{name} to what power gives y?&quot;. Equal steps on top are equal <em>multiplications</em> below.
      </div>
    </Panel>
  );
}

/* ================= 6.4 Log graphs: the exponential mirrored ================= */

const frameLG = makeFrame(-4, 8, -4, 6, 560, 470);

export function LogGraph() {
  const cl = useColor("log");
  const ce = useColor("exp");
  const ca = useColor("asym");
  const [b, setB] = useState(2);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [mirror, setMirror] = useState(true);
  const f = (x: number) => (x - h <= 0 ? NaN : logb(b, x - h) + k);
  const eq = `log${b === 10 ? "" : `_${n2(b)}`}(x${h === 0 ? "" : h > 0 ? ` − ${h}` : ` + ${-h}`})${k === 0 ? "" : k > 0 ? ` + ${k}` : ` − ${-k}`}`;
  usePublish({ b, h, k, eq: `f(x) = ${eq}`, domain: `(${h}, ∞)`, asym: `x = ${h}`, xint: n2(h + b ** -k, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "function", value: `f(x) = ${eq}`, color: cl },
            { label: "domain", value: `(${h}, ∞)`, color: ca },
            { label: "vertical asymptote", value: `x = ${h}`, color: ca },
            { label: "x-intercept", value: n2(h + b ** -k, 3) },
          ]}
        />
      }
      controls={
        <>
          <Slider label="base b" value={b} min={1.5} max={10} step={0.5} onChange={setB} color={cl} />
          <Slider label="h (shift right)" value={h} min={-3} max={3} step={1} onChange={setH} color={ca} />
          <Slider label="k (shift up)" value={k} min={-3} max={3} step={1} onChange={setK} color={cl} />
          <Btn active={mirror} onClick={() => setMirror(!mirror)}>
            {mirror ? "hide" : "show"} bˣ and y = x
          </Btn>
        </>
      }
    >
      <Stage frame={frameLG} label={`Graph of f(x) = ${eq}`}>
        <rect x={frameLG.X(Math.max(-4, h))} y={frameLG.Y(6)} width={frameLG.X(8) - frameLG.X(Math.max(-4, h))} height={frameLG.Y(-4) - frameLG.Y(6)} fill={ca} opacity={0.06} />
        {mirror && (
          <>
            <Plot f={(x) => x} color="var(--lab-dim)" width={1.2} dash="4 5" />
            <Plot f={(x) => b ** x} color={ce} width={2} dash="6 5" />
          </>
        )}
        <Seg x1={h} y1={-4} x2={h} y2={6} color={ca} width={1.6} dash="6 5" />
        <Plot f={f} from={h + 1e-4} color={cl} width={3.5} />
        <circle cx={frameLG.X(h + b ** -k)} cy={frameLG.Y(0)} r={5.5} fill={cl} />
        <circle cx={frameLG.X(h + b)} cy={frameLG.Y(1 + k)} r={5} fill={cl} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        log_b x is the inverse of bˣ, so its graph is bˣ mirrored in y = x: the horizontal asymptote becomes a vertical one, and only x &gt; {h} is allowed (shaded).
      </div>
    </Panel>
  );
}

/* ================= 6.5 A slide rule: multiplying by adding logs ================= */

export function SlideRule() {
  const ca = useColor("a");
  const cb = useColor("b");
  const cp = useColor("prod");
  const [a, setA] = useState(2);
  const [bv, setBv] = useState(3);
  const L = 440;
  const X0 = 50;
  const pos = (v: number) => X0 + Math.log10(v) * L;
  const product = a * bv;
  const wraps = product >= 10;
  const shown = wraps ? product / 10 : product;
  const ticks = [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  usePublish({ a, b: bv, prod: n2(product, 3), loga: n2(Math.log10(a), 4), logb: n2(Math.log10(bv), 4), logp: n2(Math.log10(product), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "log a + log b", value: `${n2(Math.log10(a), 4)} + ${n2(Math.log10(bv), 4)} = ${n2(Math.log10(a) + Math.log10(bv), 4)}` },
            { label: "log(a × b)", value: n2(Math.log10(product), 4), color: cp },
            { label: "a × b", value: n2(product, 3), color: cp },
          ]}
        />
      }
      controls={
        <>
          <Slider label="a (slide the top rule)" value={a} min={1} max={10} step={0.1} onChange={setA} color={ca} />
          <Slider label="b (read under the top rule)" value={bv} min={1} max={10} step={0.1} onChange={setBv} color={cb} />
        </>
      }
    >
      <div className="p-3" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 170" className="w-full" role="img" aria-label={`Slide rule: ${a} times ${bv} is ${n2(product, 3)}`}>
          {/* fixed bottom rule */}
          <rect x={X0} y={95} width={L} height={40} fill="none" style={{ stroke: "var(--lab-line)" }} />
          {ticks.map((t) => (
            <g key={`d${t}`}>
              <line x1={pos(t)} x2={pos(t)} y1={95} y2={108} style={{ stroke: "var(--lab-dim)" }} />
              <text x={pos(t)} y={124} textAnchor="middle" fontSize={11} style={{ fill: "var(--lab-dim)" }} fontFamily="IBM Plex Mono, monospace">
                {t}
              </text>
            </g>
          ))}
          {/* sliding top rule, its 1 placed at a on the bottom rule */}
          <g transform={`translate(${pos(a) - X0} 0)`}>
            <rect x={X0} y={45} width={L} height={40} fill="none" stroke={cb} />
            {ticks.map((t) => (
              <g key={`c${t}`}>
                <line x1={pos(t)} x2={pos(t)} y1={72} y2={85} stroke={cb} />
                <text x={pos(t)} y={66} textAnchor="middle" fontSize={11} fill={cb} fontFamily="IBM Plex Mono, monospace">
                  {t}
                </text>
              </g>
            ))}
          </g>
          {/* lengths */}
          <line x1={X0} x2={pos(a)} y1={150} y2={150} stroke={ca} strokeWidth={5} />
          <line x1={pos(a)} x2={pos(a) + Math.log10(bv) * L} y1={158} y2={158} stroke={cb} strokeWidth={5} />
          <line x1={pos(a) + Math.log10(bv) * L} x2={pos(a) + Math.log10(bv) * L} y1={30} y2={160} stroke={cp} strokeWidth={2} />
          <text x={Math.min(530, pos(a) + Math.log10(bv) * L)} y={24} textAnchor="middle" fontSize={12} fill={cp} fontWeight={700} fontFamily="IBM Plex Mono, monospace">
            {wraps ? `${n2(shown, 2)} ×10` : n2(product, 2)}
          </text>
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Distances are logs. Put the top rule&apos;s 1 at <span style={{ color: ca }}>a</span>, go along it to <span style={{ color: cb }}>b</span>, and read a × b below: adding lengths
        multiplies numbers. {wraps ? "Past 10, the reading is the product ÷ 10." : ""}
      </div>
    </Panel>
  );
}

/* ================= 6.6 Solving bˣ = c where the curve meets the line ================= */

const frameIS = makeFrame(-3, 6, -1, 40, 560, 420);

export function ExpSolve() {
  const cc = useColor("curve");
  const cl = useColor("level");
  const cx = useColor("sol");
  const [b, setB] = useState(2);
  const [c, setC] = useState(20);
  const x = logb(b, c);
  usePublish({ b, c, x: n2(x, 4), ln: `ln(${c})/ln(${b})` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: `${n2(b)}ˣ = ${c}`, color: cc },
            { label: "x = ln c / ln b", value: `ln ${c} / ln ${n2(b)}`, color: cx },
            { label: "x ≈", value: n2(x, 4), color: cx },
          ]}
        />
      }
      controls={
        <>
          <Slider label="base b" value={b} min={1.5} max={5} step={0.5} onChange={setB} color={cc} />
          <Slider label="target c" value={c} min={1} max={38} step={1} onChange={setC} color={cl} />
        </>
      }
    >
      <Stage frame={frameIS} stepY={5} label={`${b} to the x equals ${c} at x ≈ ${n2(x, 3)}`}>
        <Plot f={(t) => b ** t} color={cc} width={3.5} />
        <Seg x1={-3} y1={c} x2={6} y2={c} color={cl} width={2} dash="7 5" />
        {x <= 6 && (
          <>
            <Seg x1={x} y1={0} x2={x} y2={c} color={cx} width={1.4} dash="3 4" />
            <circle cx={frameIS.X(x)} cy={frameIS.Y(c)} r={7} fill={cx} />
            <Label x={x} y={0} dy={16} color={cx}>
              x ≈ {n2(x, 3)}
            </Label>
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Take ln of both sides: x·ln b = ln c. The log brings the exponent down to where ordinary algebra can reach it.
      </div>
    </Panel>
  );
}

/* ================= 6.7 Growth, decay, cooling, logistic ================= */

type ModelKind = "growth" | "decay" | "cooling" | "logistic";
const frameGM = makeFrame(0, 20, 0, 120, 560, 400);

export function GrowthModels() {
  const cm = useColor("model");
  const ca = useColor("asym");
  const cd = useColor("dbl");
  const [kind, setKind] = useState<ModelKind>("growth");
  const [k, setK] = useState(0.15);
  const [A0, setA0] = useState(10);
  const [Ts, setTs] = useState(20);
  const [C, setC] = useState(100);
  const f = (t: number) =>
    kind === "growth"
      ? A0 * Math.exp(k * t)
      : kind === "decay"
        ? 100 * Math.exp(-k * t)
        : kind === "cooling"
          ? Ts + (95 - Ts) * Math.exp(-k * t)
          : C / (1 + ((C - A0) / A0) * Math.exp(-k * t));
  const tHalf = Math.log(2) / k;
  const label =
    kind === "growth"
      ? `A(t) = ${A0}e^(${n2(k)}t)`
      : kind === "decay"
        ? `A(t) = 100e^(−${n2(k)}t)`
        : kind === "cooling"
          ? `T(t) = ${Ts} + ${95 - Ts}e^(−${n2(k)}t)`
          : `P(t) = ${C} / (1 + ${n2((C - A0) / A0)}e^(−${n2(k)}t))`;
  usePublish({ kind, k, eq: label, f10: n2(f(10), 2), half: n2(tHalf, 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "model", value: label, color: cm },
            { label: "value at t = 10", value: n2(f(10), 2), color: cm },
            ...(kind === "growth" ? [{ label: "doubling time ln2/k", value: n2(tHalf, 2), color: cd }] : []),
            ...(kind === "decay" ? [{ label: "half-life ln2/k", value: n2(tHalf, 2), color: cd }] : []),
            ...(kind === "cooling" ? [{ label: "approaches room temp.", value: `${Ts}°`, color: ca }] : []),
            ...(kind === "logistic" ? [{ label: "carrying capacity", value: C, color: ca }] : []),
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {(["growth", "decay", "cooling", "logistic"] as ModelKind[]).map((m) => (
              <Btn key={m} active={m === kind} onClick={() => setKind(m)}>
                {m}
              </Btn>
            ))}
          </div>
          <Slider label="rate k" value={k} min={0.05} max={0.6} step={0.01} onChange={setK} color={cm} />
          {(kind === "growth" || kind === "logistic") && <Slider label="starting amount" value={A0} min={1} max={30} step={1} onChange={setA0} color={cm} />}
          {kind === "cooling" && <Slider label="room temperature" value={Ts} min={0} max={40} step={1} onChange={setTs} color={ca} />}
          {kind === "logistic" && <Slider label="carrying capacity" value={C} min={40} max={115} step={5} onChange={setC} color={ca} />}
        </>
      }
    >
      <Stage frame={frameGM} step={2} stepY={20} label={`${kind} model ${label}`}>
        {kind === "cooling" && <Seg x1={0} y1={Ts} x2={20} y2={Ts} color={ca} dash="6 5" width={1.6} />}
        {kind === "logistic" && <Seg x1={0} y1={C} x2={20} y2={C} color={ca} dash="6 5" width={1.6} />}
        {kind === "logistic" && <Plot f={(t) => A0 * Math.exp(k * t)} color="var(--lab-dim)" width={1.5} dash="3 4" />}
        <Plot f={f} color={cm} width={3.5} />
        {(kind === "growth" || kind === "decay") && tHalf < 20 && (
          <>
            <Seg x1={tHalf} y1={0} x2={tHalf} y2={f(tHalf)} color={cd} dash="3 4" width={1.3} />
            <circle cx={frameGM.X(tHalf)} cy={frameGM.Y(f(tHalf))} r={5.5} fill={cd} />
            <Label x={tHalf} y={f(tHalf)} dy={-12} color={cd}>
              {kind === "growth" ? "doubled" : "halved"}
            </Label>
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {kind === "logistic"
          ? "Logistic growth starts exponential (dotted) and then levels off at the carrying capacity: resources run out."
          : kind === "cooling"
            ? "Newton's law of cooling: the gap to room temperature decays exponentially, so the temperature levels off."
            : "Exponential change: equal times multiply by equal factors, so the doubling time (or half-life) never changes."}
      </div>
    </Panel>
  );
}

/* ================= 6.8 Fitting exponential and log models ================= */

export const EXP_DATA: { name: string; kind: "exp" | "log"; pts: [number, number][]; frame: [number, number, number, number] }[] = [
  {
    name: "bacteria count (thousands)",
    kind: "exp",
    pts: [
      [0, 2.1],
      [1, 3.0],
      [2, 4.4],
      [3, 6.1],
      [4, 9.2],
      [5, 13.0],
      [6, 19.5],
      [7, 27.8],
    ],
    frame: [-0.5, 8, -2, 32],
  },
  {
    name: "practice hours → typing speed",
    kind: "log",
    pts: [
      [1, 22],
      [2, 30],
      [4, 37],
      [8, 46],
      [12, 50],
      [16, 52],
      [24, 57],
      [32, 61],
    ],
    frame: [0, 34, 0, 70],
  },
];

export function ExpFit() {
  const cp = useColor("pts");
  const cf = useColor("fit");
  const [di, setDi] = useState(0);
  const [straighten, setStraighten] = useState(false);
  const d = EXP_DATA[di];
  const fit = d.kind === "exp" ? fitExponential(d.pts) : fitLogarithmic(d.pts);
  const model = (x: number) => (d.kind === "exp" ? fit.a * fit.b ** x : fit.a + fit.b * Math.log(x));
  // Straightened view: plot (x, ln y) or (ln x, y), where the model is a line.
  const tx = (x: number) => (straighten && d.kind === "log" ? Math.log(x) : x);
  const ty = (y: number) => (straighten && d.kind === "exp" ? Math.log(y) : y);
  const frame = useMemo(() => {
    if (!straighten) return makeFrame(...d.frame, 560, 400);
    return d.kind === "exp" ? makeFrame(d.frame[0], d.frame[1], 0, 4, 560, 400) : makeFrame(-0.3, 4, d.frame[2], d.frame[3], 560, 400);
  }, [d, straighten]);
  const eq = d.kind === "exp" ? `y = ${n2(fit.a, 3)} · ${n2(fit.b, 3)}ˣ` : `y = ${n2(fit.a, 2)} + ${n2(fit.b, 2)} ln x`;
  usePublish({ data: d.name, eq, r: n2(fit.r, 4), view: straighten ? "straightened" : "original" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "fitted model", value: eq, color: cf },
            { label: straighten ? "r of the straight line" : "r (on the straightened data)", value: n2(fit.r, 4) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {EXP_DATA.map((q, j) => (
              <Btn key={q.name} active={j === di} onClick={() => setDi(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Btn active={straighten} onClick={() => setStraighten(!straighten)}>
            {straighten ? "show original axes" : d.kind === "exp" ? "take ln of y" : "take ln of x"}
          </Btn>
        </>
      }
    >
      <Stage
        frame={frame}
        step={straighten && d.kind === "log" ? 0.5 : d.kind === "exp" ? 1 : 4}
        stepY={straighten && d.kind === "exp" ? 0.5 : d.kind === "exp" ? 5 : 10}
        label={`${d.name}: ${eq}`}
      >
        <Plot f={(x) => (straighten ? (d.kind === "exp" ? Math.log(fit.a) + x * Math.log(fit.b) : fit.a + fit.b * x) : model(x))} from={straighten ? undefined : d.kind === "log" ? 0.3 : undefined} color={cf} width={3} />
        {d.pts.map(([x, y]) => (
          <circle key={x} cx={frame.X(tx(x))} cy={frame.Y(ty(y))} r={6} fill={cp} />
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {straighten
          ? `On these axes the model is a straight line, so ordinary least squares from 4.3 fits it.`
          : `Curved data. Press the button: the right logarithm straightens it.`}
      </div>
    </Panel>
  );
}

