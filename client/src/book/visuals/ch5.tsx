/**
 * Instruments for Algebra & Trigonometry, Chapter 5 (Polynomial and Rational Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const snap = (v: number, s = 1) => Math.round(v / s) * s;
const pt = (x: number, y: number) => `(${n2(x)}, ${n2(y)})`;
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = (n: number) => String(n).split("").map((c) => SUP[c] ?? c).join("");

/* ---------- pure helpers (tested) ---------- */

/** Coefficients highest power first: [2, -3, 0, 5] is 2x³ − 3x² + 5. */
export const polyEval = (c: number[], x: number) => c.reduce((acc, a) => acc * x + a, 0);

export function polyText(c: number[], v = "x"): string {
  const n = c.length - 1;
  const terms: string[] = [];
  c.forEach((a, i) => {
    if (a === 0) return;
    const p = n - i;
    const abs = Math.abs(a);
    const coef = abs === 1 && p > 0 ? "" : n2(abs, 3).replace("−", "");
    const body = p === 0 ? coef : `${coef}${v}${p > 1 ? sup(p) : ""}`;
    terms.push(terms.length === 0 ? (a < 0 ? `−${body}` : body) : `${a < 0 ? "−" : "+"} ${body}`);
  });
  return terms.length ? terms.join(" ") : "0";
}

/** Synthetic division of c by (x − r): quotient coefficients and remainder. */
export function synth(c: number[], r: number): { row: number[]; quotient: number[]; remainder: number } {
  const row: number[] = [];
  c.forEach((a, i) => row.push(i === 0 ? a : a + r * row[i - 1]));
  return { row, quotient: row.slice(0, -1), remainder: row[row.length - 1] };
}

/** Candidates ±p/q for integer coefficients (p | constant, q | leading). */
export function rationalCandidates(c: number[]): number[] {
  const divisors = (n: number) => {
    const a = Math.abs(n);
    const out: number[] = [];
    for (let d = 1; d <= a; d++) if (a % d === 0) out.push(d);
    return out;
  };
  const ps = divisors(c[c.length - 1]);
  const qs = divisors(c[0]);
  const set = new Set<number>();
  for (const p of ps) for (const q of qs) for (const s of [1, -1]) set.add(+((s * p) / q).toFixed(10));
  return Array.from(set).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
}

/** Sign changes in a coefficient list (zeros skipped): Descartes' rule. */
export function signChanges(c: number[]): number {
  const s = c.filter((a) => a !== 0).map(Math.sign);
  return s.slice(1).filter((v, i) => v !== s[i]).length;
}

/** Coefficients of p(−x). */
export const negateX = (c: number[]) => c.map((a, i) => ((c.length - 1 - i) % 2 ? -a : a));

/* ================= 5.1 Vertex form, and an optimisation ================= */

const frameVF = makeFrame(-6, 6, -6, 8, 560, 420);
const frameFence = makeFrame(0, 31, 0, 240, 560, 420);

export function VertexForm() {
  const ccurve = useColor("curve");
  const cv = useColor("vertex");
  const cy = useColor("yint");
  const cbest = useColor("best");
  const [mode, setMode] = useState<"shape" | "fence">("shape");
  const [a, setA] = useState(1);
  const [h, setH] = useState(2);
  const [k, setK] = useState(-3);
  const [P, setP] = useState(40);
  const [w, setW] = useState(6);
  const b = -2 * a * h;
  const c = a * h * h + k;
  const kind = a > 0 ? "minimum" : "maximum";
  const area = (x: number) => x * (P / 2 - x);
  const wBest = P / 4;
  usePublish({
    mode,
    a,
    h,
    k,
    b: n2(b),
    c: n2(c),
    kind,
    standard: polyText([a, b, c]),
    P,
    w,
    len: n2(P / 2 - w),
    area: n2(area(w)),
    best: n2(area(wBest)),
    wBest: n2(wBest),
  });

  return (
    <Panel
      readout={
        mode === "shape" ? (
          <Readout
            items={[
              { label: "vertex form", value: `${a === 1 ? "" : a === -1 ? "−" : n2(a)}(x ${h >= 0 ? "−" : "+"} ${n2(Math.abs(h))})² ${k >= 0 ? "+" : "−"} ${n2(Math.abs(k))}`, color: ccurve },
              { label: "standard form", value: polyText([a, b, c]), color: ccurve },
              { label: `vertex = ${kind}`, value: pt(h, k), color: cv },
              { label: "y-intercept", value: n2(c), color: cy },
            ]}
          />
        ) : (
          <Readout
            items={[
              { label: "width × length", value: `${n2(w)} × ${n2(P / 2 - w)} m`, color: ccurve },
              { label: "area", value: `${n2(area(w))} m²`, color: ccurve },
              { label: "best possible", value: `${n2(area(wBest))} m² at w = ${n2(wBest)}`, color: cbest },
            ]}
          />
        )
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={mode === "shape"} onClick={() => setMode("shape")}>
              shape the parabola
            </Btn>
            <Btn active={mode === "fence"} onClick={() => setMode("fence")}>
              fence problem
            </Btn>
          </div>
          {mode === "shape" ? (
            <>
              <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} color={ccurve} />
              <Slider label="h (vertex x)" value={h} min={-4} max={4} step={1} onChange={setH} color={cv} />
              <Slider label="k (vertex y)" value={k} min={-5} max={6} step={1} onChange={setK} color={cv} />
            </>
          ) : (
            <Slider label="metres of fence" value={P} min={20} max={60} step={4} onChange={(v) => (setP(v), setW(Math.min(w, v / 2)))} color={ccurve} />
          )}
        </>
      }
    >
      {mode === "shape" ? (
        <Stage frame={frameVF} label={`Parabola y = ${polyText([a, b, c])}, vertex ${pt(h, k)}`}>
          <Seg x1={h} y1={-6} x2={h} y2={8} color={cv} dash="5 5" width={1.3} />
          <Plot f={(x) => a * (x - h) ** 2 + k} color={ccurve} width={3.5} />
          <circle cx={frameVF.X(h)} cy={frameVF.Y(k)} r={6.5} fill={cv} />
          <Label x={h} y={k} dy={a > 0 ? 22 : -14} color={cv}>
            {kind} {pt(h, k)}
          </Label>
          {Math.abs(c) <= 8 && <circle cx={frameVF.X(0)} cy={frameVF.Y(c)} r={5} fill={cy} />}
          <Label x={h} y={7.6} dy={4} anchor="start" color={cv} size={11}>
            {"  "}axis x = {n2(h)}
          </Label>
        </Stage>
      ) : (
        <Stage frame={frameFence} step={5} stepY={40} label={`Area against width for ${P} m of fence; best ${n2(area(wBest))} m²`}>
          <Plot f={(x) => (x <= P / 2 ? area(x) : NaN)} from={0} to={P / 2} color={ccurve} width={3.5} />
          <Seg x1={wBest} y1={0} x2={wBest} y2={area(wBest)} color={cbest} dash="5 5" width={1.3} />
          <circle cx={frameFence.X(wBest)} cy={frameFence.Y(area(wBest))} r={6} fill={cbest} />
          <Label x={wBest} y={area(wBest)} dy={-14} color={cbest}>
            best: {n2(wBest)} × {n2(wBest)}
          </Label>
          {/* the paddock itself, to scale, in the corner */}
          <rect
            x={frameFence.X(31) - 6 - (w / 30) * 130}
            y={frameFence.Y(240) + 6}
            width={(w / 30) * 130}
            height={((P / 2 - w) / 30) * 130}
            fill="none"
            stroke={ccurve}
            strokeWidth={2}
          />
          <Handle x={w} y={area(w)} color={ccurve} label="width" onMove={(nx) => setW(Math.max(0.5, Math.min(P / 2 - 0.5, snap(nx, 0.5))))} constrain={(nx) => [nx, area(Math.min(nx, P / 2))]} />
        </Stage>
      )}
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {mode === "shape"
          ? `Expand a(x − h)² + k and you get ax² + bx + c with b = −2ah: so the vertex is always at x = −b/2a.`
          : `A(w) = w(${P / 2} − w) is a downward parabola; its vertex, halfway between the zeros 0 and ${P / 2}, is the best width.`}
      </div>
    </Panel>
  );
}

/* ================= 5.2 End behaviour: the leading term wins ================= */

export const POLYS: { c: number[] }[] = [{ c: [1, 0, -4, 0] }, { c: [-1, 0, 3, 0, 2] }, { c: [2, 0, -10, 0, 0, 0] }, { c: [1, 0, -5] }, { c: [-0.5, 2, 1, -3] }];

const ends = (lead: number, deg: number) => {
  const right = lead > 0 ? "∞" : "−∞";
  const left = deg % 2 === 0 ? right : lead > 0 ? "−∞" : "∞";
  return { left, right };
};

export function EndBehavior() {
  const cp = useColor("poly");
  const cl = useColor("lead");
  const [i, setI] = useState(0);
  const [W, setW] = useState(4);
  const c = POLYS[i].c;
  const deg = c.length - 1;
  const lead = c[0];
  const leadF = (x: number) => lead * x ** deg;
  const yMax = useMemo(() => {
    let m = 1;
    for (let t = -W; t <= W; t += W / 100) m = Math.max(m, Math.abs(polyEval(c, t)));
    return m * 1.1;
  }, [c, W]);
  const frame = useMemo(() => makeFrame(-W, W, -yMax, yMax, 560, 420), [W, yMax]);
  const e = ends(lead, deg);
  const ratio = polyEval(c, W) / leadF(W);
  usePublish({ p: polyText(c), deg, lead: n2(lead), left: e.left, right: e.right, W, ratio: n2(ratio, 3) });
  const stepFor = (r: number) => {
    const raw = r / 5;
    const p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw;
  };

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "p(x)", value: polyText(c), color: cp },
            { label: "leading term", value: polyText([lead, ...Array(deg).fill(0)]), color: cl },
            { label: "degree, leading coef.", value: `${deg}, ${n2(lead)}` },
            { label: "as x → −∞ / x → ∞", value: `p → ${e.left} / p → ${e.right}`, color: cl },
            { label: `p(${W}) ÷ leading(${W})`, value: n2(ratio, 3) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {POLYS.map((q, j) => (
              <Btn key={j} active={j === i} onClick={() => setI(j)}>
                {polyText(q.c)}
              </Btn>
            ))}
          </div>
          <Slider label="zoom out: window ±W" value={W} min={2} max={40} step={1} onChange={setW} color={cl} />
        </>
      }
    >
      <Stage frame={frame} step={stepFor(W)} stepY={stepFor(yMax)} label={`p(x) = ${polyText(c)} and its leading term, window ±${W}`}>
        <Plot f={leadF} color={cl} width={2.5} dash="7 5" />
        <Plot f={(x) => polyEval(c, x)} color={cp} width={3.5} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Zoom out. The wiggles shrink to nothing and p hugs its <span style={{ color: cl }}>leading term</span>: far from 0, the highest power outgrows all the others.
      </div>
    </Panel>
  );
}

/* ================= 5.3 Build a polynomial from its zeros ================= */

const frameMU = makeFrame(-5, 5, -5, 5, 560, 420);

export function Multiplicity() {
  const cp = useColor("poly");
  const cz = useColor("zero");
  const cs = useColor("sign");
  const [zs, setZs] = useState([-3, 0.5, 3]);
  const [ms, setMs] = useState([1, 2, 1]);
  const [neg, setNeg] = useState(false);
  const [ivt, setIvt] = useState<[number, number]>([-4, -1]);
  const raw = (x: number) => (neg ? -1 : 1) * zs.reduce((acc, z, j) => acc * (x - z) ** ms[j], 1);
  const scale = useMemo(() => {
    let m = 1e-9;
    for (let t = -5; t <= 5; t += 0.02) m = Math.max(m, Math.abs(raw(t)));
    return 4 / m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zs, ms, neg]);
  const p = (x: number) => raw(x) * scale;
  const deg = ms.reduce((a, b) => a + b, 0);
  const behave = (m: number) => (m === 1 ? "crosses" : m === 2 ? "touches and turns" : "crosses, flattening");
  const e = ends(neg ? -1 : 1, deg);
  const signA = Math.sign(raw(ivt[0]));
  const signB = Math.sign(raw(ivt[1]));
  const factored = `${neg ? "−" : ""}${zs
    .map((z, j) => (ms[j] === 0 ? "" : `(x ${z >= 0 ? "−" : "+"} ${n2(Math.abs(z))})${ms[j] > 1 ? sup(ms[j]) : ""}`))
    .join("")}`;
  usePublish({ factored, deg, turns: Math.max(0, deg - 1), left: e.left, right: e.right, ivt: signA * signB < 0 ? "yes" : "no" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "p(x)", value: factored || "1", color: cp },
            { label: "degree / most turning points", value: `${deg} / ${Math.max(0, deg - 1)}` },
            ...zs.map((z, j) => ({ label: `at x = ${n2(z)} (×${ms[j]})`, value: ms[j] ? behave(ms[j]) : "off", color: cz })),
            { label: `signs at ${n2(ivt[0])} and ${n2(ivt[1])}`, value: `${signA < 0 ? "−" : signA > 0 ? "+" : "0"} , ${signB < 0 ? "−" : signB > 0 ? "+" : "0"}${signA * signB < 0 ? " → a zero between" : ""}`, color: cs },
          ]}
        />
      }
      controls={
        <>
          {zs.map((z, j) => (
            <div key={j} className="flex flex-wrap items-center gap-1.5">
              <span className="w-16 font-mono text-[0.75rem]" style={{ color: cz }}>
                zero {j + 1}
              </span>
              {[0, 1, 2, 3].map((m) => (
                <Btn key={m} active={ms[j] === m} onClick={() => setMs(ms.map((v, k) => (k === j ? m : v)))}>
                  {m === 0 ? "off" : `×${m}`}
                </Btn>
              ))}
            </div>
          ))}
          <Btn active={neg} onClick={() => setNeg(!neg)}>
            negative leading coefficient
          </Btn>
        </>
      }
    >
      <Stage frame={frameMU} label={`p(x) = ${factored}, degree ${deg}`}>
        <rect x={frameMU.X(Math.min(...ivt))} y={frameMU.Y(5)} width={Math.abs(frameMU.X(ivt[1]) - frameMU.X(ivt[0]))} height={frameMU.Y(-5) - frameMU.Y(5)} fill={cs} opacity={0.08} />
        <Plot f={p} color={cp} width={3.5} />
        {zs.map((z, j) =>
          ms[j] ? <Handle key={j} x={z} y={0} color={cz} label={`zero ${j + 1}`} onMove={(nx) => setZs(zs.map((v, k) => (k === j ? snap(nx, 0.5) : v)))} constrain={(nx) => [nx, 0]} r={7} /> : null,
        )}
        {ivt.map((x, j) => (
          <Handle key={`i${j}`} x={x} y={-4.5} color={cs} label={`interval end ${j + 1}`} r={6} onMove={(nx) => setIvt(ivt.map((v, k) => (k === j ? snap(nx, 0.25) : v)) as [number, number])} constrain={(nx) => [nx, -4.5]} />
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Drag the zeros along the axis and set each multiplicity. The shaded strip tests the Intermediate Value Theorem: opposite signs at its edges force a zero inside. (Height is rescaled to fit.)
      </div>
    </Panel>
  );
}

/* ================= 5.4 Synthetic division, one step at a time ================= */

export const DIVIDENDS: number[][] = [
  [1, 0, -7, -6],
  [2, -3, 4, 5],
  [1, 0, 0, 0, -16],
  [2, 0, 1, -4],
  [1, -4, 1, 6],
];

export function SyntheticDivision() {
  const cc = useColor("c");
  const cq = useColor("q");
  const cr = useColor("rem");
  const [i, setI] = useState(0);
  const [r, setR] = useState(3);
  const [step, setStep] = useState(99);
  const c = DIVIDENDS[i];
  const { row, quotient, remainder } = synth(c, r);
  const shown = Math.min(step, c.length);
  const done = shown >= c.length;
  usePublish({ p: polyText(c), r, q: polyText(quotient), rem: n2(remainder), pr: n2(polyEval(c, r)) });

  const cell = "w-14 py-1.5 text-center tabular-nums";
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "quotient", value: done ? polyText(quotient) : "…", color: cq },
            { label: "remainder", value: done ? n2(remainder) : "…", color: cr },
            { label: `p(${n2(r)})`, value: n2(polyEval(c, r)), color: cr },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {DIVIDENDS.map((d, j) => (
              <Btn key={j} active={j === i} onClick={() => (setI(j), setStep(1))}>
                {polyText(d)}
              </Btn>
            ))}
          </div>
          <Slider label="divide by x − c, with c =" value={r} min={-4} max={4} step={1} onChange={(v) => (setR(v), setStep(1))} color={cc} />
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => setStep(Math.max(1, shown - 1))}>◀ step</Btn>
            <Btn onClick={() => setStep(shown + 1)}>step ▶</Btn>
            <Btn onClick={() => setStep(99)}>finish</Btn>
          </div>
        </>
      }
    >
      <div className="overflow-x-auto p-4 font-mono text-[1rem]" style={{ background: "var(--lab-paper)" }}>
        <div className={`mb-3 text-[0.8rem] ${dim}`}>
          ({polyText(c)}) ÷ (x {r >= 0 ? "−" : "+"} {Math.abs(r)})
        </div>
        <table className="border-collapse">
          <tbody>
            <tr>
              <td className={`${cell} border-r-2 font-bold`} style={{ color: cc, borderColor: cc }}>
                {n2(r)}
              </td>
              {c.map((a, j) => (
                <td key={j} className={cell}>
                  {n2(a)}
                </td>
              ))}
            </tr>
            <tr>
              <td className={`${cell} border-r-2`} style={{ borderColor: cc }} />
              {c.map((_, j) => (
                <td key={j} className={cell} style={{ color: cc }}>
                  {j > 0 && j < shown ? n2(r * row[j - 1]) : ""}
                </td>
              ))}
            </tr>
            <tr className="border-t-2" style={{ borderColor: "var(--lab-dim)" }}>
              <td className={`${cell} border-r-2`} style={{ borderColor: cc }} />
              {row.map((v, j) => (
                <td key={j} className={`${cell} font-bold`} style={{ color: j === c.length - 1 ? cr : cq, opacity: j < shown ? 1 : 0.15 }}>
                  {j < shown ? n2(v) : "·"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        {!done && shown > 0 && (
          <div className={`mt-3 text-[0.8rem] ${dim}`}>
            {shown === 1
              ? "Bring down the leading coefficient."
              : `Multiply ${n2(row[shown - 2])} by ${n2(r)} to get ${n2(r * row[shown - 2])}, write it under ${n2(c[shown - 1])}, and add: ${n2(row[shown - 1])}.`}{" "}
            Press step ▶.
          </div>
        )}
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The bottom row is the quotient's coefficients (one degree lower) followed by the <span style={{ color: cr }}>remainder</span>, which always equals p(c).
      </div>
    </Panel>
  );
}

/* ================= 5.5 Hunting rational zeros ================= */

export const HUNTS: number[][] = [
  [2, -3, -11, 6],
  [1, -4, 1, 6],
  [1, -1, 4, -4],
  [3, -4, -5, 2],
];

export function ZeroHunt() {
  const cp = useColor("poly");
  const chit = useColor("hit");
  const cmiss = useColor("miss");
  const [i, setI] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const c = HUNTS[i];
  const cands = rationalCandidates(c);
  const hits = tried.filter((x) => Math.abs(polyEval(c, x)) < 1e-9);
  const pos = signChanges(c);
  const negc = signChanges(negateX(c));
  const frame = useMemo(() => makeFrame(-6.5, 6.5, -30, 30, 560, 400), []);
  usePublish({ p: polyText(c), cands: cands.length, tried: tried.length, found: hits.map((h) => n2(h, 3)).join(", ") || "none yet", pos, neg: negc });
  const frac = (v: number) => {
    for (let q = 1; q <= 12; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-9) return q === 1 ? n2(v) : `${v < 0 ? "−" : ""}${Math.abs(Math.round(v * q))}/${q}`;
    return n2(v, 3);
  };

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "p(x)", value: polyText(c), color: cp },
            { label: "candidates ±p/q", value: cands.length },
            { label: "zeros found", value: hits.map(frac).join(", ") || "none yet", color: chit },
            { label: "Descartes: positive / negative zeros", value: `${pos}${pos >= 2 ? `, ${pos - 2}` : ""}${pos >= 4 ? ", …" : ""} / ${negc}${negc >= 2 ? `, ${negc - 2}` : ""}` },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {HUNTS.map((h, j) => (
              <Btn key={j} active={j === i} onClick={() => (setI(j), setTried([]))}>
                {polyText(h)}
              </Btn>
            ))}
          </div>
          <div className={`text-[0.75rem] ${dim}`}>Test a candidate (p divides {Math.abs(c[c.length - 1])}, q divides {Math.abs(c[0])}):</div>
          <div className="flex flex-wrap gap-1">
            {cands.map((x) => {
              const t = tried.includes(x);
              const hit = t && Math.abs(polyEval(c, x)) < 1e-9;
              return (
                <button
                  key={x}
                  type="button"
                  onClick={() => setTried(t ? tried : [...tried, x])}
                  className="kit-btn border px-2 py-1 font-mono text-[0.78rem]"
                  style={{ borderColor: t ? (hit ? chit : cmiss) : undefined, color: t ? (hit ? chit : cmiss) : undefined }}
                >
                  {frac(x)}
                  {t ? (hit ? " ✓" : ` → ${n2(polyEval(c, x), 2)}`) : ""}
                </button>
              );
            })}
          </div>
        </>
      }
    >
      <Stage frame={frame} stepY={10} label={`p(x) = ${polyText(c)}; zeros found ${hits.map(frac).join(", ") || "none"}`}>
        <Plot f={(x) => polyEval(c, x)} color={cp} width={3} />
        {tried.map((x) => {
          const y = polyEval(c, x);
          const hit = Math.abs(y) < 1e-9;
          const yc = Math.max(-29, Math.min(29, y));
          return (
            <g key={x}>
              {!hit && <Seg x1={x} y1={0} x2={x} y2={yc} color={cmiss} width={1.2} dash="3 3" />}
              <circle cx={frame.X(x)} cy={frame.Y(yc)} r={hit ? 7 : 4.5} fill={hit ? chit : cmiss} />
            </g>
          );
        })}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A miss shows p(c) as a dashed stalk; a hit lands on the axis. Each hit c means (x − c) is a factor: divide it out and the rest is easier.
      </div>
    </Panel>
  );
}

/* ================= 5.6 Rational functions and their asymptotes ================= */

export const RATIONALS5: { name: string; f: (x: number) => number; va: number[]; ha: number | null; holes: [number, number][]; window: [number, number] }[] = [
  { name: "1/(x − 2)", f: (x) => 1 / (x - 2), va: [2], ha: 0, holes: [], window: [-4, 8] },
  { name: "(2x − 6)/(x + 1)", f: (x) => (2 * x - 6) / (x + 1), va: [-1], ha: 2, holes: [], window: [-7, 6] },
  { name: "(x + 3)/(x² − 9)", f: (x) => (Math.abs(x + 3) < 1e-9 ? NaN : (x + 3) / (x * x - 9)), va: [3], ha: 0, holes: [[-3, -1 / 6]], window: [-7, 7] },
  { name: "(3x² + 1)/(2x² − x)", f: (x) => (3 * x * x + 1) / (2 * x * x - x), va: [0, 0.5], ha: 1.5, holes: [], window: [-5, 5] },
  { name: "(x² − 1)/(x − 3)", f: (x) => (x * x - 1) / (x - 3), va: [3], ha: null, holes: [], window: [-6, 10] },
];

export function Asymptotes() {
  const cf = useColor("graph");
  const cva = useColor("va");
  const cha = useColor("ha");
  const cdot = useColor("probe");
  const [i, setI] = useState(0);
  const q = RATIONALS5[i];
  const [x, setX] = useState(2.5);
  const frame = useMemo(() => makeFrame(q.window[0], q.window[1], -8, 8, 560, 420), [q]);
  const y = q.f(x);
  const near = q.va.length ? q.va.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)) : NaN;
  const side = x > near ? "⁺" : "⁻";
  const arrow = Number.isFinite(near) && Math.abs(x - near) < 1 && Math.abs(x - near) > 1e-9 ? `as x → ${n2(near)}${side}, f(x) → ${y > 0 ? "∞" : "−∞"}` : "move x close to a vertical asymptote";
  usePublish({ f: q.name, x, y: Number.isFinite(y) ? n2(y, 3) : "undefined", va: q.va.map((v) => n2(v)).join(", "), ha: q.ha === null ? "none" : n2(q.ha), arrow });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `f(${n2(x, 2)})`, value: Number.isFinite(y) ? n2(y, 3) : "undefined", color: cdot },
            { label: "vertical asymptote(s)", value: q.va.map((v) => `x = ${n2(v)}`).join(", "), color: cva },
            { label: "horizontal asymptote", value: q.ha === null ? "none (slant)" : `y = ${n2(q.ha)}`, color: cha },
            { label: "arrow notation", value: arrow, color: cdot },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {RATIONALS5.map((r, j) => (
              <Btn
                key={r.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX(r.va[0] + 0.5);
                }}
              >
                {r.name}
              </Btn>
            ))}
          </div>
          <Slider label="x" value={x} min={q.window[0]} max={q.window[1]} step={0.01} onChange={setX} color={cdot} format={(v) => v.toFixed(2)} />
        </>
      }
    >
      <Stage frame={frame} step={q.window[1] - q.window[0] > 12 ? 2 : 1} stepY={2} label={`Graph of ${q.name}`}>
        {q.va.map((v) => (
          <Seg key={v} x1={v} y1={-8} x2={v} y2={8} color={cva} dash="6 5" width={1.6} />
        ))}
        {q.ha !== null && <Seg x1={q.window[0]} y1={q.ha} x2={q.window[1]} y2={q.ha} color={cha} dash="6 5" width={1.6} />}
        <Plot f={(t) => (q.va.some((v) => Math.abs(t - v) < 0.03) ? NaN : q.f(t))} color={cf} width={3} />
        {q.holes.map(([hx, hy]) => (
          <circle key={hx} cx={frame.X(hx)} cy={frame.Y(hy)} r={6} stroke={cf} strokeWidth={2.5} style={{ fill: "var(--lab-paper)" }} />
        ))}
        {Number.isFinite(y) && Math.abs(y) <= 8 && <circle cx={frame.X(x)} cy={frame.Y(y)} r={7} fill={cdot} />}
        {Number.isFinite(y) && Math.abs(y) > 8 && (
          <Label x={x} y={y > 0 ? 7.3 : -7.3} color={cdot}>
            {y > 0 ? "↑" : "↓"} {n2(y, 1)}
          </Label>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A zero of the denominator gives a <span style={{ color: cva }}>vertical asymptote</span>, unless it cancels with the numerator, which leaves a hole. Far out, the ratio of leading terms gives the{" "}
        <span style={{ color: cha }}>horizontal asymptote</span>.
      </div>
    </Panel>
  );
}

/* ================= 5.8 Variation ================= */

const frameVar = makeFrame(0, 6, 0, 40, 560, 400);

export function Variation() {
  const cy = useColor("y");
  const ck = useColor("k");
  const cd = useColor("double");
  const [kind, setKind] = useState<"direct" | "inverse">("direct");
  const [n, setN] = useState(1);
  const [k, setK] = useState(4);
  const [x, setX] = useState(1.5);
  const f = (t: number) => (kind === "direct" ? k * t ** n : t <= 0 ? NaN : k / t ** n);
  const y = f(x);
  const y2 = f(2 * x);
  const factor = kind === "direct" ? 2 ** n : 1 / 2 ** n;
  const eq = kind === "direct" ? `y = ${k}x${n > 1 ? sup(n) : ""}` : `y = ${k}/x${n > 1 ? sup(n) : ""}`;
  usePublish({ kind, n, k, x, y: n2(y, 3), y2: n2(y2, 3), factor: kind === "direct" ? String(2 ** n) : `1/${2 ** n}`, eq });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "model", value: eq, color: cy },
            { label: `y at x = ${n2(x)}`, value: n2(y, 3), color: cy },
            { label: `y at x = ${n2(2 * x)} (doubled)`, value: n2(y2, 3), color: cd },
            { label: "doubling x multiplies y by", value: kind === "direct" ? 2 ** n : `1/${2 ** n}`, color: cd },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={kind === "direct"} onClick={() => setKind("direct")}>
              direct: y = kxⁿ
            </Btn>
            <Btn active={kind === "inverse"} onClick={() => setKind("inverse")}>
              inverse: y = k/xⁿ
            </Btn>
          </div>
          <Slider label="power n" value={n} min={1} max={3} step={1} onChange={setN} color={cy} />
          <Slider label="constant of variation k" value={k} min={1} max={10} step={1} onChange={setK} color={ck} />
        </>
      }
    >
      <Stage frame={frameVar} stepY={5} label={`${eq}: doubling x multiplies y by ${n2(factor, 3)}`}>
        <Plot f={f} from={0.01} color={cy} width={3.5} />
        {[
          [x, y, cy],
          [2 * x, y2, cd],
        ].map(([px, py, col], j) =>
          (px as number) <= 6 && (py as number) <= 40 ? (
            <g key={j}>
              <Seg x1={px as number} y1={0} x2={px as number} y2={py as number} color={col as string} dash="3 4" width={1.3} />
              <circle cx={frameVar.X(px as number)} cy={frameVar.Y(py as number)} r={6} fill={col as string} />
            </g>
          ) : null,
        )}
        <Handle x={x} y={Math.min(40, y)} color={cy} label="x" onMove={(nx) => setX(Math.max(0.25, Math.min(3, snap(nx, 0.25))))} constrain={(nx) => [nx, Math.min(40, f(Math.max(0.25, nx)))]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Direct: y grows with x, and y/xⁿ = k stays fixed. Inverse: y shrinks as x grows, and y·xⁿ = k stays fixed.
      </div>
    </Panel>
  );
}
