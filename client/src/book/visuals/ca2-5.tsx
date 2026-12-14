/**
 * Instruments for Calculus Volume 2, Chapter 5 (Sequences and Series).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const footStyle = { background: "var(--lab-paper)" };

/** Partial sums S₁ … S_N of a(1), a(2), …. */
export function partialSums(a: (n: number) => number, N: number, start = 1): number[] {
  const out: number[] = [];
  let s = 0;
  for (let n = start; n < start + N; n++) {
    s += a(n);
    out.push(s);
  }
  return out;
}

export const factorial = (n: number) => {
  let f = 1;
  for (let k = 2; k <= n; k++) f *= k;
  return f;
};

/* ================= 5.1 Sequences and their limits ================= */

export const SEQS: { name: string; a: (n: number) => number; L: number | null; frame: [number, number, number, number] }[] = [
  { name: "n/(n + 1)", a: (n) => n / (n + 1), L: 1, frame: [0, 40, 0, 1.3] },
  { name: "(−1)ⁿ/n", a: (n) => (-1) ** n / n, L: 0, frame: [0, 40, -1.1, 0.7] },
  { name: "(1 + 1/n)ⁿ", a: (n) => (1 + 1 / n) ** n, L: Math.E, frame: [0, 40, 1.8, 3] },
  { name: "n^(1/n)", a: (n) => n ** (1 / n), L: 1, frame: [0, 40, 0.9, 1.5] },
  { name: "(−1)ⁿ", a: (n) => (-1) ** n, L: null, frame: [0, 40, -1.5, 1.5] },
  { name: "ln n", a: (n) => Math.log(n), L: null, frame: [0, 40, -0.3, 4] },
];

/** First N after which every term (checked up to `upTo`) lies within ε of L. */
export function settleIndex(a: (n: number) => number, L: number, eps: number, upTo = 5000): number {
  let last = 0;
  for (let n = 1; n <= upTo; n++) if (Math.abs(a(n) - L) >= eps) last = n;
  return last + 1;
}

export function SeqLimit() {
  const ca = useColor("a");
  const cL = useColor("L");
  const cb = useColor("band");
  const [i, setI] = useState(0);
  const [eps, setEps] = useState(0.05);
  const q = SEQS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 340), [q]);
  const N = q.L !== null ? settleIndex(q.a, q.L, eps) : NaN;
  usePublish({ seq: q.name, L: q.L === null ? "none" : n2(q.L, 4), eps: n2(eps, 3), N: Number.isFinite(N) ? N : "never", a10: n2(q.a(10), 4), a1000: n2(q.a(1000), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "aₙ", value: q.name, color: ca },
            { label: "a₁₀ / a₁₀₀₀", value: `${n2(q.a(10), 4)} / ${n2(q.a(1000), 4)}` },
            { label: "limit", value: q.L === null ? "none: diverges" : n2(q.L, 5), color: cL },
            { label: `inside the ε-band from n =`, value: Number.isFinite(N) ? String(N) : "never", color: cb },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SEQS.map((s, k) => (
              <Btn key={s.name} active={k === i} onClick={() => setI(k)}>
                {s.name}
              </Btn>
            ))}
          </div>
          <Slider label="ε (band half-width)" value={eps} min={0.005} max={0.3} step={0.005} onChange={setEps} color={cb} format={(v) => v.toFixed(3)} />
        </>
      }
    >
      <Stage frame={frame} step={5} stepY={(q.frame[3] - q.frame[2]) / 6 > 0.4 ? 0.5 : 0.1} label={`Terms of ${q.name}`}>
        {q.L !== null && (
          <>
            <rect x={frame.X(0)} y={frame.Y(q.L + eps)} width={frame.X(40) - frame.X(0)} height={frame.Y(q.L - eps) - frame.Y(q.L + eps)} fill={cb} opacity={0.15} />
            <Seg x1={0} y1={q.L} x2={40} y2={q.L} color={cL} dash="6 4" width={1.5} />
          </>
        )}
        {Number.isFinite(N) && N <= 40 && <Seg x1={N} y1={q.frame[2]} x2={N} y2={q.frame[3]} color={cb} dash="3 4" width={1.2} />}
        {Array.from({ length: 39 }, (_, k) => k + 1).map((n) => {
          const v = q.a(n);
          const inside = q.L !== null && Math.abs(v - q.L) < eps;
          return <circle key={n} cx={frame.X(n)} cy={frame.Y(v)} r={3.5} fill={inside ? cb : ca} />;
        })}
      </Stage>
      <div className={foot} style={footStyle}>
        A sequence converges to L if, for every band around L however thin, the terms eventually enter it and never leave. Shrink ε: N grows, but it always exists. For (−1)ⁿ and ln n no band works.
      </div>
    </Panel>
  );
}

/* ================= 5.2 Partial sums: geometric, telescoping, harmonic ================= */

export function PartialSums() {
  const ct = useColor("term");
  const cs = useColor("sum");
  const cS = useColor("limit");
  const [kind, setKind] = useState<"geo" | "tele" | "harm">("geo");
  const [r, setR] = useState(0.5);
  const [N, setN] = useState(12);
  const a = kind === "geo" ? (n: number) => r ** (n - 1) : kind === "tele" ? (n: number) => 1 / (n * (n + 1)) : (n: number) => 1 / n;
  const S = kind === "geo" ? (Math.abs(r) < 1 ? 1 / (1 - r) : NaN) : kind === "tele" ? 1 : NaN;
  const sums = partialSums(a, 40);
  const yMax = kind === "harm" ? 5 : kind === "geo" ? Math.max(2.2, Math.min(12, (Number.isFinite(S) ? S : 6) * 1.2)) : 1.3;
  const yMin = kind === "geo" && r < 0 ? -1.1 : -0.2;
  const frame = useMemo(() => makeFrame(0, 41, yMin, yMax, 560, 340), [yMin, yMax]);
  const name = kind === "geo" ? `Σ ${n2(r, 2)}ⁿ⁻¹` : kind === "tele" ? "Σ 1/(n(n + 1))" : "Σ 1/n";
  usePublish({ series: name, N, SN: n2(sums[N - 1], 5), S: Number.isFinite(S) ? n2(S, 5) : "diverges", r: n2(r, 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "series", value: name, color: ct },
            { label: `S${N}`, value: n2(sums[N - 1], 5), color: cs },
            { label: "sum (limit of Sₙ)", value: Number.isFinite(S) ? n2(S, 5) : "diverges", color: cS },
            { label: "remaining gap", value: Number.isFinite(S) ? n2(S - sums[N - 1], 5) : "—" },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={kind === "geo"} onClick={() => setKind("geo")}>
              geometric
            </Btn>
            <Btn active={kind === "tele"} onClick={() => setKind("tele")}>
              telescoping
            </Btn>
            <Btn active={kind === "harm"} onClick={() => setKind("harm")}>
              harmonic
            </Btn>
          </div>
          {kind === "geo" && <Slider label="ratio r" value={r} min={-0.95} max={1.1} step={0.05} onChange={setR} color={ct} />}
          <Slider label="terms added, N" value={N} min={1} max={40} step={1} onChange={setN} color={cs} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={5} stepY={yMax > 6 ? 2 : yMax > 2 ? 1 : 0.25} label={`Partial sums of ${name}`}>
        {Number.isFinite(S) && <Seg x1={0} y1={S} x2={41} y2={S} color={cS} dash="6 4" width={1.6} />}
        {Array.from({ length: N }, (_, k) => k + 1).map((n) => {
          const v = a(n);
          return <rect key={n} x={frame.X(n - 0.3)} y={Math.min(frame.Y(v), frame.Y(0))} width={frame.X(0.6) - frame.X(0)} height={Math.abs(frame.Y(v) - frame.Y(0))} fill={ct} opacity={0.5} />;
        })}
        <path
          d={sums
            .slice(0, N)
            .map((s, k) => `${k ? "L" : "M"}${frame.X(k + 1).toFixed(1)} ${frame.Y(Math.max(yMin - 1, Math.min(yMax + 1, s))).toFixed(1)}`)
            .join("")}
          fill="none"
          stroke={cs}
          strokeWidth={2.5}
        />
        {sums.slice(0, N).map((s, k) => (s < yMax + 1 ? <circle key={k} cx={frame.X(k + 1)} cy={frame.Y(Math.max(yMin - 1, s))} r={3} fill={cs} /> : null))}
        {kind === "tele" && (
          <Label x={40} y={0.3} anchor="end" size={11}>
            Sₙ = 1 − 1/(n + 1)
          </Label>
        )}
      </Stage>
      <div className={foot} style={footStyle}>
        Bars are the terms; the line is the running total. A series has a sum only if the running totals settle. The harmonic terms shrink to 0, yet the totals climb forever (slowly).
      </div>
    </Panel>
  );
}

/* ================= 5.3 Integral test and remainder bounds ================= */

/** Σ 1/nᵖ to many terms plus the integral tail correction (for p > 1). */
export function pSeriesSum(p: number): number {
  const M = 20000;
  let s = 0;
  for (let n = 1; n <= M; n++) s += n ** -p;
  // Euler–Maclaurin tail: ∫_M^∞ + f(M)/2 correction (we've already added f(M)).
  return s + M ** (1 - p) / (p - 1) - M ** -p / 2;
}

export function IntegralTest() {
  const cb = useColor("bars");
  const cf = useColor("f");
  const cr = useColor("rem");
  const [p, setP] = useState(2);
  const [N, setN] = useState(5);
  const f = (x: number) => x ** -p;
  const SN = partialSums(f, N).at(-1)!;
  const conv = p > 1;
  const lo = conv ? SN + (N + 1) ** (1 - p) / (p - 1) : NaN;
  const hi = conv ? SN + N ** (1 - p) / (p - 1) : NaN;
  const S = conv ? pSeriesSum(p) : NaN;
  const frame = useMemo(() => makeFrame(0, 12.5, -0.08, 1.1, 560, 320), []);
  usePublish({ p: n2(p, 2), N, SN: n2(SN, 5), lo: n2(lo, 5), hi: n2(hi, 5), S: conv ? n2(S, 5) : "diverges" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `S${N} = Σ₁^${N} 1/n^${n2(p, 2)}`, value: n2(SN, 5), color: cb },
            { label: "remainder Rₙ is between", value: conv ? `${n2((N + 1) ** (1 - p) / (p - 1), 5)} and ${n2(N ** (1 - p) / (p - 1), 5)}` : "∞ (diverges)", color: cr },
            { label: "so the sum lies in", value: conv ? `[${n2(lo, 5)}, ${n2(hi, 5)}]` : "—" },
            { label: "actual sum", value: conv ? n2(S, 5) : "diverges", color: cf },
          ]}
        />
      }
      controls={
        <>
          <Slider label="p in Σ 1/nᵖ" value={p} min={0.5} max={3} step={0.05} onChange={setP} color={cf} />
          <Slider label="terms kept, N" value={N} min={1} max={10} step={1} onChange={setN} color={cb} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={1} stepY={0.25} label={`Bars of 1 over n to the ${n2(p, 2)} against the curve`}>
        {Array.from({ length: 12 }, (_, k) => k + 1).map((n) => (
          <rect
            key={n}
            x={frame.X(n)}
            y={frame.Y(f(n))}
            width={frame.X(1) - frame.X(0)}
            height={frame.Y(0) - frame.Y(f(n))}
            fill={n <= N ? cb : cr}
            opacity={n <= N ? 0.45 : 0.25}
            stroke={n <= N ? cb : cr}
            strokeWidth={1}
          />
        ))}
        <Plot f={f} color={cf} width={3} from={0.75} to={12.5} />
        <Label x={N + 0.5} y={1.02} anchor="start" size={11} color={cr}>
          tail after n = {N} →
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        Bar n has height 1/nᵖ and width 1, sitting just right of x = n, so the tail of bars is trapped between the integrals ∫ from N + 1 and from N to ∞. Finite integral, finite sum.
      </div>
    </Panel>
  );
}

/* ================= 5.4 Comparison and limit comparison ================= */

export const COMPARES: { a: string; b: string; fa: (n: number) => number; fb: (n: number) => number; L: number; bConv: boolean; verdict: string }[] = [
  { a: "1/(n² + 1)", b: "1/n²", fa: (n) => 1 / (n * n + 1), fb: (n) => 1 / (n * n), L: 1, bConv: true, verdict: "converges: smaller than a convergent series" },
  { a: "1/(2ⁿ + n)", b: "1/2ⁿ", fa: (n) => 1 / (2 ** n + n), fb: (n) => 1 / 2 ** n, L: 1, bConv: true, verdict: "converges: smaller than a geometric series" },
  { a: "1/(n − ½)", b: "1/n", fa: (n) => 1 / (n - 0.5), fb: (n) => 1 / n, L: 1, bConv: false, verdict: "diverges: bigger than the harmonic series" },
  { a: "(n + 1)/n³", b: "1/n²", fa: (n) => (n + 1) / n ** 3, fb: (n) => 1 / (n * n), L: 1, bConv: true, verdict: "converges: limit comparison with Σ 1/n² (ratio → 1)" },
  { a: "1/√(4n² + 1)", b: "1/n", fa: (n) => 1 / Math.sqrt(4 * n * n + 1), fb: (n) => 1 / n, L: 0.5, bConv: false, verdict: "diverges: limit comparison with Σ 1/n (ratio → 1/2)" },
];

export function CompareSeries() {
  const ca = useColor("a");
  const cb = useColor("b");
  const cr = useColor("ratio");
  const [i, setI] = useState(0);
  const [N, setN] = useState(30);
  const q = COMPARES[i];
  const sa = partialSums(q.fa, 60);
  const sb = partialSums(q.fb, 60);
  const top = Math.max(sa[59], sb[59]) * 1.15;
  const frame = useMemo(() => makeFrame(0, 61, -0.1 * top, top, 560, 340), [top]);
  const ratio = q.fa(N) / q.fb(N);
  usePublish({ a: q.a, b: q.b, N, SA: n2(sa[N - 1], 4), SB: n2(sb[N - 1], 4), ratio: n2(ratio, 4), L: n2(q.L, 3), verdict: q.verdict });

  const line = (s: number[]) => s.map((v, k) => `${k ? "L" : "M"}${frame.X(k + 1).toFixed(1)} ${frame.Y(v).toFixed(1)}`).join("");
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `Σ aₙ, aₙ = ${q.a}: S${N}`, value: n2(sa[N - 1], 4), color: ca },
            { label: `Σ bₙ, bₙ = ${q.b}: S${N}`, value: n2(sb[N - 1], 4), color: cb },
            { label: `aₙ/bₙ at n = ${N}`, value: `${n2(ratio, 4)} (→ ${n2(q.L, 3)})`, color: cr },
            { label: "verdict", value: <span className="text-[0.8rem]">{q.verdict}</span> },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {COMPARES.map((c, k) => (
              <Btn key={c.a} active={k === i} onClick={() => setI(k)}>
                {c.a}
              </Btn>
            ))}
          </div>
          <Slider label="n" value={N} min={1} max={60} step={1} onChange={setN} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={10} stepY={top > 4 ? 1 : 0.25} label={`Running totals of ${q.a} and ${q.b}`}>
        <path d={line(sb)} fill="none" stroke={cb} strokeWidth={2.5} strokeDasharray="7 4" />
        <path d={line(sa)} fill="none" stroke={ca} strokeWidth={3} />
        <Seg x1={N} y1={0} x2={N} y2={top} color={cr} dash="3 4" width={1.2} />
        <circle cx={frame.X(N)} cy={frame.Y(sa[N - 1])} r={4.5} fill={ca} />
        <circle cx={frame.X(N)} cy={frame.Y(sb[N - 1])} r={4.5} fill={cb} />
      </Stage>
      <div className={foot} style={footStyle}>
        If the terms of one series stay below a convergent one, its totals are trapped under a ceiling. If the ratio of terms tends to a positive number, both series share the same fate.
      </div>
    </Panel>
  );
}

/* ================= 5.5 Alternating series ================= */

export const ALTS: { name: string; b: (n: number) => number; S: number; absConv: boolean }[] = [
  { name: "1 − 1/2 + 1/3 − …", b: (n) => 1 / n, S: Math.LN2, absConv: false },
  { name: "1 − 1/3 + 1/5 − …", b: (n) => 1 / (2 * n - 1), S: Math.PI / 4, absConv: false },
  { name: "1 − 1/4 + 1/9 − …", b: (n) => 1 / (n * n), S: (Math.PI * Math.PI) / 12, absConv: true },
  { name: "1 − 1/2! + 1/3! − …", b: (n) => 1 / factorial(n), S: 1 - 1 / Math.E, absConv: true },
];

export function AlternatingSums() {
  const cs = useColor("sum");
  const cS = useColor("limit");
  const cb = useColor("bound");
  const [i, setI] = useState(0);
  const [N, setN] = useState(8);
  const q = ALTS[i];
  const sums = partialSums((n) => (-1) ** (n + 1) * q.b(n), 30);
  const SN = sums[N - 1];
  const bound = q.b(N + 1);
  const err = Math.abs(q.S - SN);
  const frame = makeFrame(0, 31, Math.min(...sums) - 0.08, Math.max(...sums) + 0.08, 560, 340);
  usePublish({ series: q.name, N, SN: n2(SN, 6), S: n2(q.S, 6), err: n2(err, 6), bound: n2(bound, 6), kind: q.absConv ? "absolutely" : "conditionally" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `S${N}`, value: n2(SN, 6), color: cs },
            { label: "sum", value: n2(q.S, 6), color: cS },
            { label: "actual error |S − Sₙ|", value: n2(err, 6) },
            { label: `bound: next term b${N + 1}`, value: n2(bound, 6), color: cb },
            { label: "converges", value: q.absConv ? "absolutely" : "conditionally" },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {ALTS.map((a, k) => (
              <Btn key={a.name} active={k === i} onClick={() => setI(k)}>
                {a.name}
              </Btn>
            ))}
          </div>
          <Slider label="terms, N" value={N} min={1} max={29} step={1} onChange={setN} color={cs} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={5} stepY={0.1} label={`Partial sums of ${q.name}`}>
        <rect x={frame.X(0)} y={frame.Y(SN + bound)} width={frame.X(31) - frame.X(0)} height={frame.Y(SN - bound) - frame.Y(SN + bound)} fill={cb} opacity={0.12} />
        <Seg x1={0} y1={q.S} x2={31} y2={q.S} color={cS} dash="6 4" width={1.6} />
        <path d={sums.map((s, k) => `${k ? "L" : "M"}${frame.X(k + 1).toFixed(1)} ${frame.Y(s).toFixed(1)}`).join("")} fill="none" stroke={cs} strokeWidth={1.5} opacity={0.6} />
        {sums.map((s, k) => (
          <circle key={k} cx={frame.X(k + 1)} cy={frame.Y(s)} r={k + 1 === N ? 6 : 3} fill={k + 1 <= N ? cs : "var(--lab-dim)"} />
        ))}
      </Stage>
      <div className={foot} style={footStyle}>
        Each step overshoots and comes back by less, so the sum is always trapped between consecutive partial sums. The shaded band (width ± the next term) is guaranteed to contain it.
      </div>
    </Panel>
  );
}

/* ================= 5.6 Ratio and root tests ================= */

export const RATIOS: { name: string; a: (n: number) => number; L: number; note: string }[] = [
  { name: "n/2ⁿ", a: (n) => n / 2 ** n, L: 0.5, note: "L = 1/2 < 1: converges absolutely" },
  { name: "2ⁿ/n!", a: (n) => 2 ** n / factorial(n), L: 0, note: "L = 0 < 1: converges absolutely" },
  { name: "n!/nⁿ", a: (n) => factorial(n) / n ** n, L: 1 / Math.E, note: "L = 1/e < 1: converges absolutely" },
  { name: "3ⁿ/n²", a: (n) => 3 ** n / (n * n), L: 3, note: "L = 3 > 1: diverges" },
  { name: "1/n²", a: (n) => 1 / (n * n), L: 1, note: "L = 1: the test is silent (it converges, by the p-test)" },
];

export function RatioRoot() {
  const cr = useColor("ratio");
  const co = useColor("root");
  const cL = useColor("L");
  const [i, setI] = useState(0);
  const [N, setN] = useState(10);
  const q = RATIOS[i];
  const ratio = (n: number) => q.a(n + 1) / q.a(n);
  const root = (n: number) => Math.abs(q.a(n)) ** (1 / n);
  const top = Math.max(1.4, q.L * 1.4);
  const frame = useMemo(() => makeFrame(0, 31, -0.05, top, 560, 320), [top]);
  usePublish({ a: q.name, N, ratio: n2(ratio(N), 4), root: n2(root(N), 4), L: n2(q.L, 4), note: q.note });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `|aₙ₊₁/aₙ| at n = ${N}`, value: n2(ratio(N), 4), color: cr },
            { label: `|aₙ|^(1/n) at n = ${N}`, value: n2(root(N), 4), color: co },
            { label: "limit L", value: n2(q.L, 4), color: cL },
            { label: "verdict", value: <span className="text-[0.8rem]">{q.note}</span> },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {RATIOS.map((r, k) => (
              <Btn key={r.name} active={k === i} onClick={() => setI(k)}>
                Σ {r.name}
              </Btn>
            ))}
          </div>
          <Slider label="n" value={N} min={1} max={30} step={1} onChange={setN} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={5} stepY={top > 2 ? 0.5 : 0.25} label={`Ratio and root sequences for ${q.name}`}>
        <rect x={frame.X(0)} y={frame.Y(1)} width={frame.X(31) - frame.X(0)} height={frame.Y(-0.05) - frame.Y(1)} fill="var(--lab-lime)" opacity={0.07} />
        <Seg x1={0} y1={1} x2={31} y2={1} color="var(--lab-dim)" width={1.5} />
        <Seg x1={0} y1={q.L} x2={31} y2={q.L} color={cL} dash="6 4" width={1.6} />
        {Array.from({ length: 30 }, (_, k) => k + 1).map((n) => (
          <g key={n} opacity={n <= N ? 1 : 0.25}>
            <circle cx={frame.X(n)} cy={frame.Y(ratio(n))} r={3.5} fill={cr} />
            <rect x={frame.X(n) - 3} y={frame.Y(root(n)) - 3} width={6} height={6} fill={co} />
          </g>
        ))}
        <Label x={30.5} y={1} dy={-6} anchor="end" size={11}>
          1: the dividing line
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        Circles: ratios of consecutive terms. Squares: n-th roots. Both tend to the same L. Below 1 the series behaves like a convergent geometric series; above 1 the terms grow. At exactly 1 neither test decides.
      </div>
    </Panel>
  );
}
