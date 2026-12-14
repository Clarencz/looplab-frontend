/**
 * Instruments for Algebra & Trigonometry, Chapter 13 (Sequences, Probability, and Counting Theory).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/* ---------- pure helpers (tested) ---------- */

export const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
export const nPr = (n: number, r: number) => factorial(n) / factorial(n - r);
export const nCr = (n: number, r: number) => (r < 0 || r > n ? 0 : Math.round(factorial(n) / (factorial(r) * factorial(n - r))));
export const pascalRow = (n: number) => Array.from({ length: n + 1 }, (_, k) => nCr(n, k));

/** Terms a₁…a_N of a sequence given by an explicit rule or a recursion. */
export function terms(rule: { explicit?: (n: number) => number; first?: number[]; next?: (prev: number[]) => number }, N: number): number[] {
  if (rule.explicit) return Array.from({ length: N }, (_, i) => rule.explicit!(i + 1));
  const out = [...(rule.first ?? [])];
  while (out.length < N) out.push(rule.next!(out));
  return out.slice(0, N);
}

/* ================= 13.1 Sequences ================= */

export const SEQS: { name: string; rule: Parameters<typeof terms>[0]; kind: string }[] = [
  { name: "aₙ = 3n − 2", rule: { explicit: (n) => 3 * n - 2 }, kind: "explicit" },
  { name: "aₙ = (−1)ⁿ n²", rule: { explicit: (n) => (-1) ** n * n * n }, kind: "explicit" },
  { name: "aₙ = 1/n", rule: { explicit: (n) => 1 / n }, kind: "explicit" },
  { name: "a₁ = 2, aₙ = 3aₙ₋₁ − 1", rule: { first: [2], next: (p) => 3 * p[p.length - 1] - 1 }, kind: "recursive" },
  { name: "Fibonacci: aₙ = aₙ₋₁ + aₙ₋₂", rule: { first: [1, 1], next: (p) => p[p.length - 1] + p[p.length - 2] }, kind: "recursive" },
  { name: "aₙ = n!", rule: { explicit: (n) => factorial(n) }, kind: "explicit" },
];

export function SequencePlot() {
  const cd = useColor("term");
  const ch = useColor("now");
  const [i, setI] = useState(0);
  const [N, setN] = useState(8);
  const s = SEQS[i];
  const t = terms(s.rule, N);
  const lo = Math.min(0, ...t);
  const hi = Math.max(1, ...t);
  const pad = (hi - lo) * 0.1 || 1;
  const frame = useMemo(() => makeFrame(0, N + 1, lo - pad, hi + pad, 560, 380), [N, lo, hi, pad]);
  const step = (r: number) => {
    const raw = r / 6;
    const p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= raw) ?? raw;
  };
  usePublish({ seq: s.name, kind: s.kind, N, last: n2(t[t.length - 1], 4), list: t.slice(0, 6).map((v) => n2(v, 3)).join(", ") });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `${s.kind} rule`, value: s.name, color: cd },
            { label: "first terms", value: t.slice(0, 6).map((v) => n2(v, 3)).join(", ") + (N > 6 ? ", …" : "") },
            { label: `a${N}`, value: n2(t[N - 1], 4), color: ch },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {SEQS.map((q, j) => (
              <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="number of terms N" value={N} min={3} max={i === 5 ? 8 : 15} step={1} onChange={setN} color={ch} />
        </>
      }
    >
      <Stage frame={frame} step={1} stepY={step(hi - lo + 2 * pad)} label={`First ${N} terms of ${s.name}`}>
        {t.map((v, k) => (
          <g key={k}>
            <Seg x1={k + 1} y1={0} x2={k + 1} y2={v} color={cd} width={1.2} dash="3 3" />
            <circle cx={frame.X(k + 1)} cy={frame.Y(v)} r={k === N - 1 ? 7 : 5} fill={k === N - 1 ? ch : cd} />
          </g>
        ))}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        A sequence is a function on 1, 2, 3, …: its graph is separate dots, not a curve. Explicit rules jump straight to any term; recursive ones build each term from earlier ones.
      </div>
    </Panel>
  );
}

/* ================= 13.2 / 13.3 Arithmetic and geometric sequences ================= */

export function ArithGeo() {
  const cd = useColor("term");
  const cs = useColor("step");
  const [mode, setMode] = useState<"arithmetic" | "geometric">("arithmetic");
  const [a1, setA1] = useState(2);
  const [d, setD] = useState(3);
  const [r, setR] = useState(1.5);
  const N = 10;
  const t = Array.from({ length: N }, (_, i) => (mode === "arithmetic" ? a1 + i * d : a1 * r ** i));
  const lo = Math.min(0, ...t);
  const hi = Math.max(1, ...t);
  const pad = (hi - lo) * 0.08 || 1;
  const frame = useMemo(() => makeFrame(0, N + 1, lo - pad, hi + pad, 560, 380), [lo, hi, pad]);
  const formula = mode === "arithmetic" ? `aₙ = ${n2(a1)} + ${n2(d)}(n − 1)` : `aₙ = ${n2(a1)} · ${n2(r)}ⁿ⁻¹`;
  usePublish({ mode, a1, d, r, formula, a10: n2(t[9], 4), list: t.slice(0, 5).map((v) => n2(v, 3)).join(", ") });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "explicit formula", value: formula, color: cd },
            { label: mode === "arithmetic" ? "common difference d" : "common ratio r", value: mode === "arithmetic" ? n2(d) : n2(r), color: cs },
            { label: "first terms", value: t.slice(0, 5).map((v) => n2(v, 3)).join(", ") + ", …" },
            { label: "a₁₀", value: n2(t[9], 4), color: cd },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <Btn active={mode === "arithmetic"} onClick={() => setMode("arithmetic")}>
              arithmetic (+d)
            </Btn>
            <Btn active={mode === "geometric"} onClick={() => setMode("geometric")}>
              geometric (×r)
            </Btn>
          </div>
          <Slider label="first term a₁" value={a1} min={-5} max={10} step={1} onChange={setA1} color={cd} />
          {mode === "arithmetic" ? (
            <Slider label="common difference d" value={d} min={-4} max={6} step={0.5} onChange={setD} color={cs} />
          ) : (
            <Slider label="common ratio r" value={r} min={-2} max={2} step={0.1} onChange={setR} color={cs} />
          )}
        </>
      }
    >
      <Stage frame={frame} step={1} stepY={Math.max(1, Math.round((hi - lo) / 6))} label={`${mode} sequence ${formula}`}>
        {t.slice(0, -1).map((v, k) => (
          <Seg key={`s${k}`} x1={k + 1} y1={v} x2={k + 2} y2={t[k + 1]} color={cs} width={1.2} dash="3 3" />
        ))}
        {t.map((v, k) => (
          <circle key={k} cx={frame.X(k + 1)} cy={frame.Y(v)} r={5.5} fill={cd} />
        ))}
        {mode === "arithmetic" && (
          <Label x={2} y={t[1]} dy={-12} color={cs}>
            +{n2(d)}
          </Label>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {mode === "arithmetic"
          ? "Arithmetic: add the same d each step. The dots lie on a straight line: an arithmetic sequence is a linear function of n."
          : "Geometric: multiply by the same r each step. The dots follow an exponential curve; a negative r makes them alternate in sign."}
      </div>
    </Panel>
  );
}

/* ================= 13.4 Series: partial sums ================= */

export function SeriesSum() {
  const cb = useColor("term");
  const cs = useColor("sum");
  const cl = useColor("limit");
  const [a, setA] = useState(12);
  const [r, setR] = useState(0.5);
  const [N, setN] = useState(6);
  const t = Array.from({ length: N }, (_, i) => a * r ** i);
  const S = t.reduce((x, y) => x + y, 0);
  const conv = Math.abs(r) < 1;
  const lim = conv ? a / (1 - r) : NaN;
  const W = 500;
  const scale = conv ? W / Math.max(Math.abs(lim), Math.abs(S), 1) / 1.05 : W / Math.max(...t.map(Math.abs)) / N / 1.05;
  let x = 0;
  usePublish({ a, r, N, S: n2(S, 4), lim: conv ? n2(lim, 4) : "diverges", formula: `S${N} = ${a}(1 − ${n2(r)}^${N})/(1 − ${n2(r)})` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `partial sum S${N}`, value: n2(S, 4), color: cs },
            { label: "S∞ = a/(1 − r)", value: conv ? n2(lim, 4) : "none: |r| ≥ 1, the series diverges", color: cl },
            { label: "gap to the limit", value: conv ? n2(lim - S, 4) : "—" },
          ]}
        />
      }
      controls={
        <>
          <Slider label="first term a" value={a} min={1} max={20} step={1} onChange={setA} color={cb} />
          <Slider label="ratio r" value={r} min={-0.9} max={1.2} step={0.05} onChange={setR} color={cb} />
          <Slider label="terms added N" value={N} min={1} max={20} step={1} onChange={setN} color={cs} />
        </>
      }
    >
      <div className="p-4" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 560 120" className="w-full" role="img" aria-label={`Partial sum ${n2(S, 3)} of a geometric series`}>
          <line x1={30} x2={540} y1={60} y2={60} style={{ stroke: "var(--lab-line)" }} />
          {t.map((v, i) => {
            const x0 = 30 + x * scale;
            x += v;
            const x1 = 30 + x * scale;
            return <rect key={i} x={Math.min(x0, x1)} y={40} width={Math.max(1, Math.abs(x1 - x0) - 1)} height={40} fill={cb} opacity={0.35 + 0.65 * (1 - i / Math.max(1, N))} />;
          })}
          <line x1={30 + S * scale} x2={30 + S * scale} y1={28} y2={92} stroke={cs} strokeWidth={3} />
          <text x={30 + S * scale} y={22} textAnchor="middle" fontSize={11} fill={cs} fontFamily="IBM Plex Mono, monospace">
            S{N} = {n2(S, 3)}
          </text>
          {conv && (
            <>
              <line x1={30 + lim * scale} x2={30 + lim * scale} y1={30} y2={100} stroke={cl} strokeWidth={2} strokeDasharray="5 4" />
              <text x={30 + lim * scale} y={114} textAnchor="middle" fontSize={11} fill={cl} fontFamily="IBM Plex Mono, monospace">
                limit {n2(lim, 3)}
              </text>
            </>
          )}
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Each block is one term, laid end to end. With |r| &lt; 1 the blocks shrink fast enough that the total closes in on a/(1 − r) but never passes it. With |r| ≥ 1 it never settles.
      </div>
    </Panel>
  );
}

/* ================= 13.5 Counting: order matters or not? ================= */

const TOKENS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

export function Counting() {
  const cp = useColor("perm");
  const cc = useColor("comb");
  const cs = useColor("subsets");
  const [n, setN] = useState(5);
  const [r, setR] = useState(3);
  const rr = Math.min(r, n);
  const P = nPr(n, rr);
  const C = nCr(n, rr);
  const examples = useMemo(() => {
    const out: string[][] = [];
    const pick = (start: number, cur: string[]) => {
      if (out.length >= 6) return;
      if (cur.length === rr) {
        out.push(cur);
        return;
      }
      for (let i = start; i < n; i++) pick(i + 1, [...cur, TOKENS[i]]);
    };
    pick(0, []);
    return out;
  }, [n, rr]);
  usePublish({ n, r: rr, P, C, ratio: factorial(rr), subsets: 2 ** n });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `P(${n}, ${rr}): ordered`, value: P.toLocaleString("en-US"), color: cp },
            { label: `C(${n}, ${rr}): unordered`, value: C.toLocaleString("en-US"), color: cc },
            { label: "P ÷ C", value: `${factorial(rr)} = ${rr}!`, color: cp },
            { label: `all subsets of ${n}`, value: `2^${n} = ${2 ** n}`, color: cs },
          ]}
        />
      }
      controls={
        <>
          <Slider label="n objects" value={n} min={1} max={10} step={1} onChange={setN} color={cs} />
          <Slider label="r chosen" value={rr} min={0} max={n} step={1} onChange={setR} color={cc} />
        </>
      }
    >
      <div className="space-y-3 p-4 font-mono text-[0.9rem]" style={{ background: "var(--lab-paper)" }}>
        <div className="flex flex-wrap gap-1.5">
          {TOKENS.slice(0, n).map((t) => (
            <span key={t} className="inline-block w-8 border py-1 text-center" style={{ borderColor: cs, color: cs }}>
              {t}
            </span>
          ))}
        </div>
        <div className={`text-[0.75rem] ${dim}`}>some unordered choices of {rr} (each one is {rr}! = {factorial(rr)} different ordered arrangements):</div>
        <div className="flex flex-wrap gap-3">
          {examples.map((e) => (
            <span key={e.join("")} style={{ color: cc }}>
              {"{"}
              {e.join(", ")}
              {"}"}
            </span>
          ))}
          {C > examples.length && <span className={dim}>… {C - examples.length} more</span>}
        </div>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Permutations count arrangements, where order matters; combinations count groups, where it doesn&apos;t. Each group can be arranged r! ways, so P = C · r!.
      </div>
    </Panel>
  );
}

/* ================= 13.6 Pascal's triangle and the binomial theorem ================= */

export function Pascal() {
  const cr = useColor("row");
  const ck = useColor("term");
  const [n, setN] = useState(5);
  const [k, setK] = useState(2);
  const kk = Math.min(k, n);
  const rows = Array.from({ length: 11 }, (_, i) => pascalRow(i));
  const sup = (m: number) => String(m).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
  const expansion = pascalRow(n)
    .map((c, j) => {
      const xp = n - j;
      const yp = j;
      const xs = xp === 0 ? "" : xp === 1 ? "x" : `x${sup(xp)}`;
      const ys = yp === 0 ? "" : yp === 1 ? "y" : `y${sup(yp)}`;
      return `${c === 1 && (xs || ys) ? "" : c}${xs}${ys}`;
    })
    .join(" + ");
  usePublish({ n, k: kk, coef: nCr(n, kk), expansion, sum: 2 ** n });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `(x + y)${sup(n)}`, value: expansion, color: cr },
            { label: `term with y${sup(kk)}`, value: `C(${n}, ${kk}) = ${nCr(n, kk)}`, color: ck },
            { label: "sum of row", value: `2${sup(n)} = ${2 ** n}` },
          ]}
        />
      }
      controls={
        <>
          <Slider label="power n" value={n} min={0} max={10} step={1} onChange={setN} color={cr} />
          <Slider label="term k (power of y)" value={kk} min={0} max={n} step={1} onChange={setK} color={ck} />
        </>
      }
    >
      <div className="overflow-x-auto p-3 font-mono text-[0.75rem]" style={{ background: "var(--lab-paper)" }}>
        {rows.map((row, i) => (
          <div key={i} className="flex justify-center gap-1 py-0.5">
            {row.map((c, j) => (
              <span
                key={j}
                className="inline-block min-w-[2.6em] text-center tabular-nums"
                style={{
                  color: i === n && j === kk ? "var(--lab-paper)" : i === n ? cr : "var(--lab-dim)",
                  background: i === n && j === kk ? ck : undefined,
                  fontWeight: i === n ? 700 : 400,
                }}
              >
                {c}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Each entry is the sum of the two above it. Row n lists the coefficients of (x + y)ⁿ, and entry k is C(n, k): the number of ways to choose y from k of the n brackets.
      </div>
    </Panel>
  );
}

/* ================= 13.7 Probability with two dice ================= */

export const EVENTS: { name: string; test: (a: number, b: number) => boolean }[] = [
  { name: "sum = 7", test: (a, b) => a + b === 7 },
  { name: "doubles", test: (a, b) => a === b },
  { name: "sum = 7 or doubles", test: (a, b) => a + b === 7 || a === b },
  { name: "even sum or sum > 9", test: (a, b) => (a + b) % 2 === 0 || a + b > 9 },
  { name: "at least one 6", test: (a, b) => a === 6 || b === 6 },
  { name: "no 6 at all", test: (a, b) => a !== 6 && b !== 6 },
];

export function DiceGrid() {
  const ch = useColor("hit");
  const cm = useColor("sim");
  const [i, setI] = useState(0);
  const [rolls, setRolls] = useState<{ n: number; hits: number }>({ n: 0, hits: 0 });
  const ev = EVENTS[i];
  let count = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (ev.test(a, b)) count++;
  const p = count / 36;
  const roll = (m: number) => {
    let hits = 0;
    for (let k = 0; k < m; k++) if (ev.test(1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6))) hits++;
    setRolls((s) => ({ n: s.n + m, hits: s.hits + hits }));
  };
  usePublish({ event: ev.name, count, p: `${count}/36`, pdec: n2(p, 4), sim: rolls.n ? n2(rolls.hits / rolls.n, 4) : "—", n: rolls.n });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `P(${ev.name})`, value: `${count}/36 ≈ ${n2(p, 4)}`, color: ch },
            { label: `simulated (${rolls.n} rolls)`, value: rolls.n ? n2(rolls.hits / rolls.n, 4) : "roll to see", color: cm },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {EVENTS.map((e, j) => (
              <Btn
                key={e.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setRolls({ n: 0, hits: 0 });
                }}
              >
                {e.name}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => roll(10)}>roll 10</Btn>
            <Btn onClick={() => roll(1000)}>roll 1000</Btn>
            <Btn onClick={() => setRolls({ n: 0, hits: 0 })}>reset</Btn>
          </div>
        </>
      }
    >
      <div className="p-4" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 330 330" className="mx-auto w-full max-w-[360px]" role="img" aria-label={`${count} of 36 outcomes satisfy ${ev.name}`}>
          {Array.from({ length: 6 }, (_, a) =>
            Array.from({ length: 6 }, (_, b) => {
              const hit = ev.test(a + 1, b + 1);
              return (
                <g key={`${a}${b}`}>
                  <rect x={36 + b * 48} y={36 + a * 48} width={44} height={44} fill={hit ? ch : "none"} opacity={hit ? 0.85 : 1} style={{ stroke: "var(--lab-line)" }} />
                  <text x={58 + b * 48} y={63 + a * 48} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" style={{ fill: hit ? "var(--lab-paper)" : "var(--lab-dim)" }}>
                    {a + b + 2}
                  </text>
                </g>
              );
            }),
          )}
          {Array.from({ length: 6 }, (_, k) => (
            <g key={`l${k}`}>
              <text x={20} y={63 + k * 48} textAnchor="middle" fontSize={12} style={{ fill: "var(--lab-dim)" }}>
                {k + 1}
              </text>
              <text x={58 + k * 48} y={24} textAnchor="middle" fontSize={12} style={{ fill: "var(--lab-dim)" }}>
                {k + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        36 equally likely outcomes (first die down, second across; each cell shows the sum). Probability = favourable ÷ total. Roll to see the frequency drift toward it.
      </div>
    </Panel>
  );
}
