/**
 * Instruments for Algebra & Trigonometry, Chapter 1 (Prerequisites).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { ReactNode, useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
export const sup = (n: number) => String(n).split("").map((c) => SUP[c] ?? c).join("");
const minus = (s: string) => s.replace(/-/g, "−");

const box = "border border-[color:var(--lab-line)]";
const dim = "text-[color:var(--lab-dim)]";

/* ================= 1.1 Number nest: which sets does a number live in? ================= */

type Kind = "natural" | "whole" | "integer" | "rational" | "irrational";
const NUMS: { label: string; v: number; kind: Kind; digits: string; repeat?: string; note: string }[] = [
  { label: "7", v: 7, kind: "natural", digits: "7", note: "A counting number." },
  { label: "0", v: 0, kind: "whole", digits: "0", note: "Zero joins the counting numbers to make the whole numbers." },
  { label: "−3", v: -3, kind: "integer", digits: "−3", note: "Negatives of whole numbers make the integers." },
  { label: "−5/4", v: -1.25, kind: "rational", digits: "−1.25", note: "A ratio of integers. Its decimal stops." },
  { label: "2/3", v: 2 / 3, kind: "rational", digits: "0.", repeat: "6", note: "A ratio of integers. Its decimal repeats forever." },
  { label: "1/7", v: 1 / 7, kind: "rational", digits: "0.", repeat: "142857", note: "Repeats a block of six digits forever." },
  { label: "√9", v: 3, kind: "natural", digits: "3", note: "Looks irrational, isn't: √9 is exactly 3." },
  { label: "√2", v: Math.SQRT2, kind: "irrational", digits: "1.41421356237309504880168872…", note: "No ratio of integers equals it; no block ever repeats." },
  { label: "π", v: Math.PI, kind: "irrational", digits: "3.14159265358979323846264338…", note: "Irrational: the digits never settle into a cycle." },
  { label: "0.1010010001…", v: 0.1010010001, kind: "irrational", digits: "0.1010010001000010000010…", note: "A pattern, but not a repeating block: each gap is longer." },
];

const RANK: Record<Kind, number> = { natural: 0, whole: 1, integer: 2, rational: 3, irrational: 4 };
const SETS = [
  { key: "natural", sym: "ℕ", name: "Natural" },
  { key: "whole", sym: "W", name: "Whole" },
  { key: "integer", sym: "ℤ", name: "Integers" },
  { key: "rational", sym: "ℚ", name: "Rational" },
] as const;

function inSet(kind: Kind, set: Kind | "real"): boolean {
  if (set === "real") return true;
  if (kind === "irrational") return set === "irrational";
  if (set === "irrational") return false;
  return RANK[kind] <= RANK[set];
}

export function NumberNest() {
  const cin = useColor("in");
  const cout = useColor("out");
  const [i, setI] = useState(5);
  const n = NUMS[i];
  const memberships = [...SETS.map((s) => s.key), "irrational" as const].filter((s) => inSet(n.kind, s));
  usePublish({ num: n.label, kind: n.kind, sets: memberships.length + 1 });

  const Nest = ({ depth }: { depth: number }) => {
    // Outermost box is the rationals (depth 3); the naturals sit innermost (depth 0).
    const s = SETS[depth];
    const on = inSet(n.kind, s.key);
    return (
      <div
        className={`${box} p-2 transition-colors`}
        style={{ borderColor: on ? cin : undefined, background: on ? `color-mix(in srgb, ${cin} 9%, transparent)` : undefined }}
      >
        <div className="flex items-baseline justify-between gap-2 font-mono text-[0.7rem]">
          <span style={{ color: on ? cin : undefined }} className={on ? "font-bold" : dim}>
            {s.sym} {s.name}
          </span>
          {n.kind === s.key && <Dot />}
        </div>
        {depth > 0 && <div className="mt-2">{<Nest depth={depth - 1} />}</div>}
      </div>
    );
  };
  const Dot = () => (
    <span className="rounded-sm px-1.5 py-0.5 font-mono text-[0.75rem] font-bold" style={{ background: cout, color: "var(--lab-paper)" }}>
      {n.label}
    </span>
  );
  // Map to a number line from −4 to 4.
  const pos = Math.min(4, Math.max(-4, n.v));
  const irr = n.kind === "irrational";

  return (
    <Panel
      controls={
        <div className="flex flex-wrap gap-1.5">
          {NUMS.map((m, j) => (
            <Btn key={m.label} active={j === i} onClick={() => setI(j)}>
              {m.label}
            </Btn>
          ))}
        </div>
      }
      readout={
        <Readout
          items={[
            { label: "number", value: n.label, color: cout },
            { label: "smallest set", value: n.kind, color: cin },
            { label: "sets it is in", value: `${memberships.length + 1} incl. ℝ` },
          ]}
        />
      }
    >
      <div className="space-y-3 p-3" style={{ background: "var(--lab-paper)" }}>
        <div className={`${box} p-2`} style={{ borderColor: cin }}>
          <div className="mb-2 font-mono text-[0.7rem] font-bold" style={{ color: cin }}>
            ℝ Real numbers
          </div>
          <div className="grid gap-2 sm:grid-cols-[1.6fr_1fr]">
            <Nest depth={3} />
            <div
              className={`${box} p-2`}
              style={{ borderColor: irr ? cin : undefined, background: irr ? `color-mix(in srgb, ${cin} 9%, transparent)` : undefined }}
            >
              <div className="flex items-baseline justify-between gap-2 font-mono text-[0.7rem]">
                <span className={irr ? "font-bold" : dim} style={{ color: irr ? cin : undefined }}>
                  Irrational
                </span>
                {irr && <Dot />}
              </div>
              <p className={`mt-2 text-[0.72rem] leading-snug ${dim}`}>Decimals that never end and never repeat.</p>
            </div>
          </div>
        </div>
        <div className={`${box} px-3 py-2 font-mono text-[0.85rem]`}>
          <div className={`text-[0.65rem] uppercase tracking-[0.12em] ${dim}`}>decimal expansion</div>
          <div className="mt-1 break-all">
            {n.digits}
            {n.repeat &&
              [0, 1, 2, 3].map((k) => (
                <span key={k} className="mx-[1px] border-b-2 px-[1px]" style={{ borderColor: k % 2 ? cout : cin }}>
                  {n.repeat}
                </span>
              ))}
            {n.repeat && "…"}
          </div>
          <div className={`mt-1 text-[0.75rem] ${dim}`}>{n.note}</div>
        </div>
        <svg viewBox="0 0 560 54" className="w-full" role="img" aria-label={`${n.label} on the number line`}>
          <line x1={20} x2={540} y1={24} y2={24} style={{ stroke: "var(--lab-dim)" }} />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((t) => (
            <g key={t}>
              <line x1={280 + t * 65} x2={280 + t * 65} y1={19} y2={29} style={{ stroke: "var(--lab-dim)" }} />
              <text x={280 + t * 65} y={46} textAnchor="middle" fontSize={11} style={{ fill: "var(--lab-dim)" }} fontFamily="monospace">
                {minus(String(t))}
              </text>
            </g>
          ))}
          <circle cx={280 + pos * 65} cy={24} r={7} fill={cout} />
        </svg>
      </div>
    </Panel>
  );
}

/* ================= 1.1 Order of operations, one step at a time ================= */

interface OpStep {
  before: string;
  hi: string;
  after: string;
  rule: "G" | "E" | "MD" | "AS";
  gives: string;
}
const OP_PRESETS: { expr: string; steps: OpStep[]; result: string; wrong: { how: string; value: string } }[] = [
  {
    expr: "3 + 4 × (6 − 2)²",
    steps: [
      { before: "3 + 4 × ", hi: "(6 − 2)", after: "²", rule: "G", gives: "4" },
      { before: "3 + 4 × ", hi: "4²", after: "", rule: "E", gives: "16" },
      { before: "3 + ", hi: "4 × 16", after: "", rule: "MD", gives: "64" },
      { before: "", hi: "3 + 64", after: "", rule: "AS", gives: "67" },
    ],
    result: "67",
    wrong: { how: "working strictly left to right: 3 + 4 = 7, × 4 = 28, squared", value: "784" },
  },
  {
    expr: "20 − 12 ÷ 3 × 2",
    steps: [
      { before: "20 − ", hi: "12 ÷ 3", after: " × 2", rule: "MD", gives: "4" },
      { before: "20 − ", hi: "4 × 2", after: "", rule: "MD", gives: "8" },
      { before: "", hi: "20 − 8", after: "", rule: "AS", gives: "12" },
    ],
    result: "12",
    wrong: { how: "multiplying before dividing: 3 × 2 = 6, then 12 ÷ 6 = 2, then 20 − 2", value: "18" },
  },
  {
    expr: "(5 − 1)² ÷ 2 + 3 · 2",
    steps: [
      { before: "", hi: "(5 − 1)", after: "² ÷ 2 + 3 · 2", rule: "G", gives: "4" },
      { before: "", hi: "4²", after: " ÷ 2 + 3 · 2", rule: "E", gives: "16" },
      { before: "", hi: "16 ÷ 2", after: " + 3 · 2", rule: "MD", gives: "8" },
      { before: "8 + ", hi: "3 · 2", after: "", rule: "MD", gives: "6" },
      { before: "", hi: "8 + 6", after: "", rule: "AS", gives: "14" },
    ],
    result: "14",
    wrong: { how: "adding before multiplying: 8 + 3 = 11, then × 2", value: "22" },
  },
];
const RULES = [
  { k: "G", name: "Grouping ( )" },
  { k: "E", name: "Exponents" },
  { k: "MD", name: "× ÷ left→right" },
  { k: "AS", name: "+ − left→right" },
] as const;

export function OpOrder() {
  const chi = useColor("now");
  const cdone = useColor("done");
  const [p, setP] = useState(0);
  const [k, setK] = useState(0);
  const preset = OP_PRESETS[p];
  const done = k >= preset.steps.length;
  const step = preset.steps[Math.min(k, preset.steps.length - 1)];
  usePublish({ step: k, steps: preset.steps.length, value: done ? preset.result : "…", wrongValue: preset.wrong.value });

  return (
    <Panel
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {OP_PRESETS.map((o, j) => (
              <Btn
                key={o.expr}
                active={j === p}
                onClick={() => {
                  setP(j);
                  setK(0);
                }}
              >
                {o.expr}
              </Btn>
            ))}
          </div>
          <div className="flex gap-1.5">
            <Btn onClick={() => setK((v) => Math.max(0, v - 1))}>◀ back</Btn>
            <Btn onClick={() => setK((v) => Math.min(preset.steps.length, v + 1))} active={!done}>
              step ▶
            </Btn>
            <Btn onClick={() => setK(0)}>reset</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "step", value: `${Math.min(k, preset.steps.length)}/${preset.steps.length}`, color: chi },
            { label: "value", value: done ? preset.result : "…", color: cdone },
            { label: "wrong order gives", value: preset.wrong.value },
          ]}
        />
      }
    >
      <div className="space-y-4 p-4" style={{ background: "var(--lab-paper)" }}>
        <div className="grid grid-cols-4 gap-1 font-mono text-[0.68rem]">
          {RULES.map((r) => {
            const active = !done && step.rule === r.k;
            return (
              <div
                key={r.k}
                className={`${box} px-2 py-1.5 text-center`}
                style={{ borderColor: active ? chi : undefined, color: active ? chi : undefined, fontWeight: active ? 700 : 400 }}
              >
                {r.name}
              </div>
            );
          })}
        </div>
        <ol className="space-y-1.5 font-mono text-[1.05rem]">
          {preset.steps.slice(0, Math.min(k + 1, preset.steps.length)).map((s, j) => {
            const current = j === k;
            return (
              <li key={j} className={current ? "" : dim}>
                <span className={`mr-3 inline-block w-5 text-right text-[0.7rem] ${dim}`}>{j + 1}</span>
                {s.before}
                <span
                  className="rounded-sm px-1"
                  style={{
                    background: current ? `color-mix(in srgb, ${chi} 22%, transparent)` : undefined,
                    color: current ? chi : undefined,
                    outline: current ? `1px solid ${chi}` : undefined,
                  }}
                >
                  {s.hi}
                </span>
                {s.after}
                {!current && <span className="ml-3 text-[0.8rem]">→ {s.gives}</span>}
              </li>
            );
          })}
          {done && (
            <li className="font-bold" style={{ color: cdone }}>
              <span className={`mr-3 inline-block w-5 text-right text-[0.7rem] ${dim}`}>=</span>
              {preset.result}
            </li>
          )}
        </ol>
        {done && (
          <p className={`border-t border-[color:var(--lab-line)] pt-3 text-[0.82rem] ${dim}`}>
            Ignore the order, {preset.wrong.how}, and you get <b>{preset.wrong.value}</b>. Same symbols, different number: the order is part of
            the meaning.
          </p>
        )}
      </div>
    </Panel>
  );
}

/* ================= 1.2 Exponent tiles: counting factors ================= */

type Mode = "product" | "quotient" | "power";

export function ExponentTiles() {
  const ca = useColor("m");
  const cb = useColor("n");
  const cr = useColor("result");
  const [mode, setMode] = useState<Mode>("product");
  const [m, setM] = useState(3);
  const [n, setN] = useState(2);
  const base = "x";
  const result = mode === "product" ? m + n : mode === "quotient" ? m - n : m * n;
  usePublish({ m, n, result, mode });

  const Tile = ({ color, crossed, small }: { color: string; crossed?: boolean; small?: boolean }) => (
    <span
      className={`relative inline-grid place-items-center border-2 font-mono font-bold ${small ? "h-6 w-6 text-[0.7rem]" : "h-8 w-8 text-sm"}`}
      style={{ borderColor: color, color, opacity: crossed ? 0.35 : 1 }}
    >
      {base}
      {crossed && <span className="absolute inset-0 grid place-items-center text-lg" style={{ color: "var(--lab-ink)" }}>╱</span>}
    </span>
  );

  let picture: ReactNode;
  let equation: string;
  if (mode === "product") {
    picture = (
      <div className="flex flex-wrap items-center gap-1">
        {Array.from({ length: m }, (_, i) => <Tile key={`a${i}`} color={ca} />)}
        <span className="mx-2 font-mono">·</span>
        {Array.from({ length: n }, (_, i) => <Tile key={`b${i}`} color={cb} />)}
      </div>
    );
    equation = `${base}${sup(m)} · ${base}${sup(n)} = ${base}${sup(m + n)}`;
  } else if (mode === "quotient") {
    const cancel = Math.min(m, n);
    picture = (
      <div className="inline-flex flex-col items-start gap-1">
        <div className="flex min-h-8 flex-wrap gap-1">{Array.from({ length: m }, (_, i) => <Tile key={i} color={ca} crossed={i < cancel} />)}{m === 0 && <span className="font-mono">1</span>}</div>
        <div className="h-[2px] w-full min-w-[120px]" style={{ background: "var(--lab-ink)" }} />
        <div className="flex min-h-8 flex-wrap gap-1">{Array.from({ length: n }, (_, i) => <Tile key={i} color={cb} crossed={i < cancel} />)}{n === 0 && <span className="font-mono">1</span>}</div>
      </div>
    );
    const left = `${base}${sup(m)} ÷ ${base}${sup(n)} = ${base}${sup(m - n)}`;
    equation = m - n < 0 ? `${left} = 1/${base}${sup(n - m)}` : m === n ? `${left} = 1` : left;
  } else {
    picture = (
      <div className="flex flex-wrap items-center gap-2">
        {n === 0 && <span className="font-mono">no groups: 1</span>}
        {Array.from({ length: n }, (_, g) => (
          <span key={g} className="inline-flex gap-0.5 border border-dashed px-1 py-1" style={{ borderColor: cb }}>
            {Array.from({ length: m }, (_, i) => <Tile key={i} color={ca} small />)}
            {m === 0 && <span className="font-mono text-xs">1</span>}
          </span>
        ))}
      </div>
    );
    equation = `(${base}${sup(m)})${sup(n)} = ${base}${sup(m * n)}`;
  }

  return (
    <Panel
      controls={
        <>
          <div className="flex gap-1.5">
            {(["product", "quotient", "power"] as Mode[]).map((md) => (
              <Btn key={md} active={md === mode} onClick={() => setMode(md)}>
                {md}
              </Btn>
            ))}
          </div>
          <Slider label="m (first exponent)" value={m} min={0} max={6} step={1} onChange={setM} color={ca} />
          <Slider label={mode === "power" ? "n (raised to)" : "n (second exponent)"} value={n} min={0} max={mode === "power" ? 4 : 6} step={1} onChange={setN} color={cb} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "factors of x", value: mode === "product" ? `${m} + ${n}` : mode === "quotient" ? `${m} − ${n}` : `${n} groups of ${m}`, color: ca },
            { label: "exponent", value: minus(String(result)), color: cr },
          ]}
        />
      }
    >
      <div className="space-y-4 p-4" style={{ background: "var(--lab-paper)" }}>
        <div className="min-h-[96px]">{picture}</div>
        <div className="border-t border-[color:var(--lab-line)] pt-3 font-mono text-[1.25rem]" style={{ color: cr }}>
          {equation}
        </div>
      </div>
    </Panel>
  );
}

/* ================= 1.2 Scale dial: scientific notation across the universe ================= */

const THINGS: { name: string; m: number }[] = [
  { name: "hydrogen atom", m: 1e-10 },
  { name: "virus", m: 1e-7 },
  { name: "red blood cell", m: 8e-6 },
  { name: "width of a hair", m: 7e-5 },
  { name: "grain of sand", m: 5e-4 },
  { name: "ant", m: 5e-3 },
  { name: "person", m: 1.7 },
  { name: "blue whale", m: 25 },
  { name: "Eiffel Tower", m: 330 },
  { name: "Mount Everest", m: 8.8e3 },
  { name: "Earth (across)", m: 1.27e7 },
  { name: "Sun (across)", m: 1.39e9 },
  { name: "Earth to Sun", m: 1.5e11 },
  { name: "one light-year", m: 9.46e15 },
  { name: "Milky Way (across)", m: 9.5e20 },
  { name: "observable universe", m: 8.8e26 },
];

/** Standard notation for mantissa × 10^e, written out (with the zero run shortened if huge). */
export function standardForm(mant: number, e: number): { text: string; zeros: number } {
  const digits = mant.toFixed(1).replace(".", "").replace(/0$/, "");
  const point = 1 + e; // digits before the decimal point
  let text: string;
  if (point <= 0) text = `0.${"0".repeat(-point)}${digits}`;
  else if (point >= digits.length) text = digits + "0".repeat(point - digits.length);
  else text = `${digits.slice(0, point)}.${digits.slice(point)}`;
  if (point > 0) {
    const [int, frac] = text.split(".");
    text = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? `.${frac}` : "");
  }
  const zeros = (text.match(/0/g) ?? []).length;
  if (text.length > 34) text = `${text.slice(0, 14)} … ${text.slice(-12)}`;
  return { text, zeros };
}

export function ScaleDial() {
  const ce = useColor("power");
  const cm = useColor("mantissa");
  const [e, setE] = useState(0);
  const [mant, setMant] = useState(1.7);
  const value = mant * 10 ** e;
  const nearest = useMemo(
    () => THINGS.reduce((best, t) => (Math.abs(Math.log10(t.m / value)) < Math.abs(Math.log10(best.m / value)) ? t : best)),
    [value],
  );
  const ratio = value / nearest.m;
  const std = standardForm(mant, e);
  usePublish({ e, mant, nearest: nearest.name, sci: `${mant.toFixed(1)} × 10${sup(e)}` });
  const X = (lg: number) => 20 + ((lg + 11) / 38) * 520;

  return (
    <Panel
      controls={
        <>
          <Slider label="power of ten" value={e} min={-11} max={27} step={1} onChange={setE} color={ce} format={(v) => `10${sup(v)}`} />
          <Slider label="leading number" value={mant} min={1} max={9.9} step={0.1} onChange={setMant} color={cm} format={(v) => v.toFixed(1)} />
          <div className="flex flex-wrap gap-1.5">
            {THINGS.filter((_, i) => i % 3 === 0).map((t) => (
              <Btn
                key={t.name}
                onClick={() => {
                  const ex = Math.floor(Math.log10(t.m) + 1e-9);
                  setE(ex);
                  setMant(+(t.m / 10 ** ex).toFixed(1));
                }}
              >
                {t.name}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "scientific", value: `${mant.toFixed(1)} × 10${sup(e)} m`, color: ce },
            { label: "closest to", value: nearest.name },
            { label: "compared", value: ratio >= 1 ? `${n2(ratio, 1)}× bigger` : `${n2(1 / ratio, 1)}× smaller` },
          ]}
        />
      }
    >
      <div className="space-y-3 p-4" style={{ background: "var(--lab-paper)" }}>
        <div className={`${box} px-3 py-2 font-mono`}>
          <div className={`text-[0.65rem] uppercase tracking-[0.12em] ${dim}`}>written out ({std.zeros} zeros)</div>
          <div className="mt-1 break-all text-[1.05rem]">{std.text} m</div>
        </div>
        <svg viewBox="0 0 560 110" className="w-full" role="img" aria-label={`A logarithmic scale from 10^-11 to 10^27 metres, marker at ${mant.toFixed(1)} × 10^${e}`}>
          <line x1={20} x2={540} y1={60} y2={60} style={{ stroke: "var(--lab-dim)" }} />
          {[-10, -5, 0, 5, 10, 15, 20, 25].map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1={55} y2={65} style={{ stroke: "var(--lab-dim)" }} />
              <text x={X(t)} y={80} textAnchor="middle" fontSize={10} fontFamily="monospace" style={{ fill: "var(--lab-dim)" }}>
                10{sup(t)}
              </text>
            </g>
          ))}
          {THINGS.map((t, i) => {
            const near = t === nearest;
            return (
              <g key={t.name}>
                <circle cx={X(Math.log10(t.m))} cy={60} r={near ? 5 : 3} fill={near ? cm : undefined} style={near ? undefined : { fill: "var(--lab-dim)" }} />
                {near && (
                  <text x={X(Math.log10(t.m))} y={i % 2 ? 100 : 96} textAnchor="middle" fontSize={11} fontWeight={700} fill={cm} fontFamily="monospace">
                    {t.name}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={X(Math.log10(value))} x2={X(Math.log10(value))} y1={22} y2={60} stroke={ce} strokeWidth={2.5} />
          <text x={X(Math.log10(value))} y={16} textAnchor="middle" fontSize={11} fontWeight={700} fill={ce} fontFamily="monospace">
            you
          </text>
        </svg>
        <p className={`text-[0.75rem] ${dim}`}>Each tick is 100 000 times the last. Sizes are rounded, typical values.</p>
      </div>
    </Panel>
  );
}

/* ================= 1.3 Root square: √A = k√m drawn as a grid ================= */

export function largestSquareFactor(a: number): number {
  for (let k = Math.floor(Math.sqrt(a)); k >= 1; k--) if (a % (k * k) === 0) return k;
  return 1;
}

export function RootSquare() {
  const ck = useColor("outside");
  const cm = useColor("inside");
  const [A, setA] = useState(72);
  const k = largestSquareFactor(A);
  const m = A / (k * k);
  const side = Math.sqrt(A);
  usePublish({ A, k, m, root: +side.toFixed(4), simplified: m === 1 ? `${k}` : k === 1 ? `√${m}` : `${k}√${m}` });

  const S = 300;
  const px = (side / Math.sqrt(200)) * S;
  const cell = px / k;

  return (
    <Panel
      controls={
        <>
          <Slider label="area A" value={A} min={1} max={200} step={1} onChange={setA} color={cm} format={(v) => String(v)} />
          <div className="flex flex-wrap gap-1.5">
            {[12, 18, 50, 72, 75, 98, 144, 147].map((v) => (
              <Btn key={v} active={A === v} onClick={() => setA(v)}>
                √{v}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "√A", value: n2(side, 4) },
            { label: "squares per side", value: k, color: ck },
            { label: "area of each", value: m, color: cm },
            { label: "so √A =", value: m === 1 ? `${k}` : k === 1 ? `√${m}` : `${k}√${m}`, color: ck },
          ]}
        />
      }
    >
      <div className="p-4" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox={`0 0 ${S + 60} ${S + 50}`} className="mx-auto w-full max-w-[420px]" role="img" aria-label={`A square of area ${A} split into ${k} by ${k} squares of area ${m}`}>
          <g transform="translate(40 10)">
            {Array.from({ length: k * k }, (_, i) => {
              const r = Math.floor(i / k);
              const c = i % k;
              return (
                <rect
                  key={i}
                  x={c * cell}
                  y={r * cell}
                  width={cell}
                  height={cell}
                  fill={cm}
                  fillOpacity={(r + c) % 2 ? 0.16 : 0.3}
                  stroke={cm}
                  strokeWidth={k > 8 ? 0.6 : 1.2}
                />
              );
            })}
            <rect x={0} y={0} width={px} height={px} fill="none" stroke={ck} strokeWidth={3} />
            {k > 1 && k <= 14 && m > 1 && (
              <text x={cell / 2} y={cell / 2 + 4} textAnchor="middle" fontSize={Math.min(14, cell / 2.6)} fontFamily="monospace" fill={cm} fontWeight={700}>
                {m}
              </text>
            )}
            <text x={px / 2} y={px + 22} textAnchor="middle" fontSize={13} fontFamily="monospace" fontWeight={700} fill={ck}>
              {m === 1 ? `side ${k}` : k === 1 ? `side √${m}` : `side ${k} × √${m}`}
            </text>
          </g>
        </svg>
        <p className={`text-center text-[0.78rem] ${dim}`}>
          {k === 1 && m > 1
            ? `${A} has no square factor bigger than 1, so √${A} is already as simple as it gets.`
            : m === 1
              ? `${A} is a perfect square: ${k} × ${k}.`
              : `${A} = ${k * k} × ${m}: ${k} squares along each side, each √${m} wide.`}
        </p>
      </div>
    </Panel>
  );
}

/* ================= 1.4 Area model: (x + a)(x + b) as tiles ================= */

const signed = (v: number, lead = false) => (v < 0 ? `${lead ? "−" : " − "}${-v}` : `${lead ? "" : " + "}${v}`);

export function expandBinomials(a: number, b: number): string {
  const s = a + b;
  const p = a * b;
  let out = "x²";
  if (s !== 0) out += `${s < 0 ? " − " : " + "}${Math.abs(s) === 1 ? "" : Math.abs(s)}x`;
  if (p !== 0) out += signed(p);
  return out;
}

export function AreaModel() {
  const cx = useColor("square");
  const ca = useColor("a");
  const cb = useColor("b");
  const cab = useColor("ab");
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [x, setX] = useState(8);
  const area = (x + a) * (x + b);
  usePublish({ a, b, sum: a + b, prod: a * b, expanded: expandBinomials(a, b), x, area });

  // Scale so the largest side in view fills the picture.
  const U = 300 / Math.max(x + Math.max(a, 0), x + Math.max(b, 0));
  const W = 340;
  const ox = 20;
  const oy = 20;
  // Interval on one side: [x, x+a] if a > 0, else the strip [x+a, x] that is taken away.
  const iv = (d: number): [number, number] => (d >= 0 ? [x, x + d] : [x + d, x]);
  const [a0, a1] = iv(a);
  const [b0, b1] = iv(b);
  const R = ({ x0, x1, y0, y1, color, neg, label, at }: { x0: number; x1: number; y0: number; y1: number; color: string; neg: boolean; label: string; at?: [number, number] }) =>
    x1 - x0 <= 0 || y1 - y0 <= 0 ? null : (
      <g>
        <rect
          x={ox + x0 * U}
          y={oy + y0 * U}
          width={(x1 - x0) * U}
          height={(y1 - y0) * U}
          fill={neg ? `url(#hatch-${color.slice(1)})` : color}
          fillOpacity={neg ? 1 : 0.28}
          stroke={color}
          strokeWidth={1.5}
        />
        <text
          x={ox + (at ? at[0] : (x0 + x1) / 2) * U}
          y={oy + (at ? at[1] : (y0 + y1) / 2) * U + 4}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          fontFamily="monospace"
          fill={color}
        >
          {label}
        </text>
      </g>
    );

  return (
    <Panel
      controls={
        <>
          <Slider label="a" value={a} min={-6} max={6} step={1} onChange={setA} color={ca} format={(v) => String(v)} />
          <Slider label="b" value={b} min={-6} max={6} step={1} onChange={setB} color={cb} format={(v) => String(v)} />
          <Slider label="x (just to see the sizes)" value={x} min={7} max={12} step={1} onChange={setX} color={cx} format={(v) => String(v)} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "a + b → middle", value: minus(String(a + b)), color: ca },
            { label: "a · b → last", value: minus(String(a * b)), color: cab },
            { label: `area at x = ${x}`, value: area, color: cx },
          ]}
        />
      }
    >
      <div className="p-4" style={{ background: "var(--lab-paper)" }}>
        <div className="mb-2 text-center font-mono text-[1.1rem]">
          (x <span style={{ color: ca }}>{signed(a, false).trim()}</span>)(x <span style={{ color: cb }}>{signed(b, false).trim()}</span>) ={" "}
          <b>{expandBinomials(a, b)}</b>
        </div>
        <svg viewBox={`0 0 ${W + 20} ${W + 20}`} className="mx-auto w-full max-w-[400px]" role="img" aria-label={`Area model of (x ${signed(a)})(x ${signed(b)})`}>
          <defs>
            {[ca, cb, cab].map((c) => (
              <pattern key={c} id={`hatch-${c.slice(1)}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1={0} y1={0} x2={0} y2={6} stroke={c} strokeWidth={2} />
              </pattern>
            ))}
          </defs>
          <R x0={0} x1={x} y0={0} y1={x} color={cx} neg={false} label="x²" at={[(x + Math.min(a, 0)) / 2, (x + Math.min(b, 0)) / 2]} />
          <R x0={a0} x1={a1} y0={0} y1={x} color={ca} neg={a < 0} label={`${minus(String(a))}x`} />
          <R x0={0} x1={x} y0={b0} y1={b1} color={cb} neg={b < 0} label={`${minus(String(b))}x`} />
          <R x0={a0} x1={a1} y0={b0} y1={b1} color={cab} neg={a * b < 0} label={minus(String(a * b))} />
          <rect x={ox} y={oy} width={(x + a) * U} height={(x + b) * U} fill="none" style={{ stroke: "var(--lab-ink)" }} strokeWidth={3} />
        </svg>
        <p className={`text-center text-[0.75rem] ${dim}`}>Solid tiles add area, hatched tiles take it away. The thick outline is (x + a) by (x + b).</p>
      </div>
    </Panel>
  );
}

/* ================= 1.5 Factor hunt: find p, q with p·q = c and p + q = b ================= */

export function factorPairs(c: number): [number, number][] {
  const out: [number, number][] = [];
  const n = Math.abs(c);
  if (n === 0) return [[0, 0]];
  for (let p = 1; p <= n; p++) {
    if (n % p) continue;
    const q = c / p;
    if (p <= Math.abs(q)) {
      out.push([p, q]);
      out.push([-p, -q]);
    }
  }
  return out;
}

const HUNTS: [number, number][] = [
  [7, 12],
  [-1, -12],
  [-9, 20],
  [2, -15],
  [0, -16],
  [5, 8],
];

export function FactorHunt() {
  const cp = useColor("p");
  const cq = useColor("q");
  const cok = useColor("ok");
  const [[b, c], setBC] = useState<[number, number]>(HUNTS[0]);
  const [tried, setTried] = useState<string[]>([]);
  const pairs = factorPairs(c);
  const win = pairs.find(([p, q]) => tried.includes(`${p},${q}`) && p + q === b);
  const found = Boolean(win);
  const anyWin = pairs.some(([p, q]) => p + q === b);
  const allTried = !anyWin && tried.length === pairs.length;
  usePublish({ b, c, tries: tried.length, found: found ? 1 : 0 });

  const trinomial = `x²${b === 0 ? "" : `${b < 0 ? " − " : " + "}${Math.abs(b) === 1 ? "" : Math.abs(b)}x`}${signed(c)}`;
  const reset = (bc: [number, number]) => {
    setBC(bc);
    setTried([]);
  };

  return (
    <Panel
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {HUNTS.map((h) => (
              <Btn key={h.join()} active={h[0] === b && h[1] === c} onClick={() => reset(h)}>
                {`x²${h[0] === 0 ? "" : `${h[0] < 0 ? "−" : "+"}${Math.abs(h[0]) === 1 ? "" : Math.abs(h[0])}x`}${h[1] < 0 ? "−" : "+"}${Math.abs(h[1])}`}
              </Btn>
            ))}
          </div>
          <Btn
            onClick={() => {
              const r = () => (Math.floor(Math.random() * 9) + 1) * (Math.random() < 0.5 ? -1 : 1);
              const p = r();
              const q = r();
              reset([p + q, p * q]);
            }}
          >
            random one
          </Btn>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "want product", value: minus(String(c)), color: cp },
            { label: "want sum", value: minus(String(b)), color: cq },
            { label: "pairs tried", value: `${tried.length}/${pairs.length}` },
          ]}
        />
      }
    >
      <div className="space-y-3 p-4" style={{ background: "var(--lab-paper)" }}>
        <div className="font-mono text-[1.2rem]">
          {trinomial} = (x <span style={{ color: cp }}>{found ? signed(win![0]).trim() : "+ ?"}</span>)(x <span style={{ color: cq }}>{found ? signed(win![1]).trim() : "+ ?"}</span>)
        </div>
        <p className={`text-[0.8rem] ${dim}`}>Every pair below multiplies to {minus(String(c))}. Click pairs to test their sum against {minus(String(b))}.</p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {pairs.map(([p, q]) => {
            const key = `${p},${q}`;
            const shown = tried.includes(key);
            const good = p + q === b;
            return (
              <button
                type="button"
                key={key}
                onClick={() => setTried((t) => (t.includes(key) ? t : [...t, key]))}
                className={`${box} px-2 py-1.5 text-left font-mono text-[0.8rem]`}
                style={shown ? { borderColor: good ? cok : undefined, color: good ? cok : undefined, opacity: good ? 1 : 0.55 } : undefined}
              >
                <span style={{ color: shown ? undefined : cp }}>{minus(String(p))}</span> · <span style={{ color: shown ? undefined : cq }}>{minus(String(q))}</span>
                {shown && <span className="ml-1">→ sum {minus(String(p + q))} {good ? "✓" : "✗"}</span>}
              </button>
            );
          })}
        </div>
        {found && (
          <p className="font-mono text-[0.85rem] font-bold" style={{ color: cok }}>
            Found in {tried.length} {tried.length === 1 ? "try" : "tries"}. Check by FOIL: {expandBinomials(win![0], win![1])}.
          </p>
        )}
        {allTried && (
          <p className="font-mono text-[0.85rem] font-bold" style={{ color: cp }}>
            No pair works: {trinomial} doesn't factor over the integers. It's prime.
          </p>
        )}
      </div>
    </Panel>
  );
}

/* ================= 1.5 Square cut: a² − b² = (a + b)(a − b) ================= */

export function SquareCut() {
  const ca = useColor("big");
  const cb = useColor("small");
  const cs = useColor("moved");
  const [a, setA] = useState(8);
  const [bRaw, setB] = useState(3);
  const b = Math.min(bRaw, a - 1);
  const [t, setT] = useState(0);
  usePublish({ a, b, diff: a * a - b * b, plus: a + b, minus: a - b });

  const U = 320 / 19;
  const ox = 20;
  const oy = 20;
  const w2 = a - b;
  // The bottom-left strip ((a−b) wide, b tall) slides and turns to sit right of the top strip.
  const c0 = { x: w2 / 2, y: w2 + b / 2 };
  const c1 = { x: a + b / 2, y: w2 / 2 };
  const cx = c0.x + (c1.x - c0.x) * t;
  const cy = c0.y + (c1.y - c0.y) * t;
  const ang = 90 * t;

  return (
    <Panel
      controls={
        <>
          <Slider label="a" value={a} min={3} max={10} step={1} onChange={setA} color={ca} format={(v) => String(v)} />
          <Slider label="b" value={b} min={1} max={a - 1} step={1} onChange={setB} color={cb} format={(v) => String(v)} />
          <Slider label="rearrange" value={t} min={0} max={1} step={0.01} onChange={setT} color={cs} format={(v) => `${Math.round(v * 100)}%`} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "a² − b²", value: `${a * a} − ${b * b} = ${a * a - b * b}`, color: ca },
            { label: "(a + b)(a − b)", value: `${a + b} × ${a - b} = ${(a + b) * (a - b)}`, color: cs },
          ]}
        />
      }
    >
      <div className="p-4" style={{ background: "var(--lab-paper)" }}>
        <svg viewBox="0 0 360 260" className="mx-auto w-full max-w-[440px]" role="img" aria-label={`A square of side ${a} with a ${b} by ${b} corner removed, rearranged into a ${a + b} by ${a - b} rectangle`}>
          {t < 0.05 && (
            <rect x={ox + w2 * U} y={oy + w2 * U} width={b * U} height={b * U} fill="none" stroke={cb} strokeDasharray="5 4" strokeWidth={2} />
          )}
          {t < 0.05 && (
            <text x={ox + (w2 + b / 2) * U} y={oy + (w2 + b / 2) * U + 4} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={cb} fontWeight={700}>
              b²
            </text>
          )}
          <rect x={ox} y={oy} width={a * U} height={w2 * U} fill={ca} fillOpacity={0.3} stroke={ca} strokeWidth={2} />
          <g transform={`translate(${ox + cx * U} ${oy + cy * U}) rotate(${ang})`}>
            <rect x={(-w2 / 2) * U} y={(-b / 2) * U} width={w2 * U} height={b * U} fill={cs} fillOpacity={0.35} stroke={cs} strokeWidth={2} />
          </g>
          <text x={ox + (a * U) / 2} y={oy - 6} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={ca} fontWeight={700}>
            a = {a}
          </text>
          {t > 0.95 && (
            <>
              <text x={ox + ((a + b) * U) / 2} y={oy + w2 * U + 18} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={cs} fontWeight={700}>
                a + b = {a + b}
              </text>
              <text x={ox + (a + b) * U + 6} y={oy + (w2 * U) / 2 + 4} fontSize={12} fontFamily="monospace" fill={cs} fontWeight={700}>
                a − b = {a - b}
              </text>
            </>
          )}
        </svg>
        <p className={`text-center text-[0.75rem] ${dim}`}>Same pieces, same area. Slide “rearrange” to 100%.</p>
      </div>
    </Panel>
  );
}

/* ================= 1.6 Hole graph: simplifying keeps every value but one ================= */

const RATIONALS: {
  orig: string;
  simp: string;
  f: (x: number) => number;
  g: (x: number) => number;
  excluded: number[];
  asymptotes: number[];
}[] = [
  { orig: "(x² − 1)/(x − 1)", simp: "x + 1", f: (x) => (x * x - 1) / (x - 1), g: (x) => x + 1, excluded: [1], asymptotes: [] },
  { orig: "(x² + 5x + 6)/(x + 2)", simp: "x + 3", f: (x) => (x * x + 5 * x + 6) / (x + 2), g: (x) => x + 3, excluded: [-2], asymptotes: [] },
  { orig: "(x + 1)/(x² − 1)", simp: "1/(x − 1)", f: (x) => (x + 1) / (x * x - 1), g: (x) => 1 / (x - 1), excluded: [-1, 1], asymptotes: [1] },
  { orig: "(2x² − 8)/(x² + 2x)", simp: "2(x − 2)/x", f: (x) => (2 * x * x - 8) / (x * x + 2 * x), g: (x) => (2 * (x - 2)) / x, excluded: [0, -2], asymptotes: [0] },
];
const frameHG = makeFrame(-5, 5, -6, 6, 560, 380);

export function HoleGraph() {
  const cf = useColor("orig");
  const cg = useColor("simp");
  const [p, setP] = useState(0);
  const [x, setX] = useState(2);
  const r = RATIONALS[p];
  const atExcluded = r.excluded.find((e) => Math.abs(e - x) < 1e-9);
  const fv = atExcluded !== undefined ? NaN : r.f(x);
  const gv = r.g(x);
  const show = (v: number) => (Number.isFinite(v) ? n2(v, 3) : "undefined");
  usePublish({ x, orig: show(fv), simp: show(gv), excluded: r.excluded.map((e) => minus(String(e))).join(", ") });

  return (
    <Panel
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {RATIONALS.map((q, j) => (
              <Btn
                key={q.orig}
                active={j === p}
                onClick={() => {
                  setP(j);
                  setX(2);
                }}
              >
                {q.orig}
              </Btn>
            ))}
          </div>
          <Slider label="x" value={x} min={-4.5} max={4.5} step={0.25} onChange={setX} color={cf} />
          <div className="flex flex-wrap gap-1.5">
            {r.excluded.map((e) => (
              <Btn key={e} onClick={() => setX(e)}>
                go to x = {minus(String(e))}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: r.orig, value: show(fv), color: cf },
            { label: r.simp, value: show(gv), color: cg },
            { label: "excluded x", value: r.excluded.map((e) => minus(String(e))).join(", ") },
          ]}
        />
      }
    >
      <Stage frame={frameHG} label={`Graph of ${r.orig}, which equals ${r.simp} except where excluded`}>
        {r.asymptotes.map((v) => (
          <Seg key={v} x1={v} y1={-6} x2={v} y2={6} color={cg} dash="5 5" width={1.5} />
        ))}
        <Plot f={(t) => (r.asymptotes.some((v) => Math.abs(t - v) < 0.02) ? NaN : r.g(t))} color={cg} width={3} />
        {r.excluded
          .filter((e) => !r.asymptotes.includes(e))
          .map((e) => (
            <circle key={e} cx={frameHG.X(e)} cy={frameHG.Y(r.g(e))} r={6} strokeWidth={2.5} stroke={cf} style={{ fill: "var(--lab-paper)" }} />
          ))}
        {Number.isFinite(gv) && Math.abs(gv) < 6 && (
          <>
            <Handle
              x={x}
              y={gv}
              color={Number.isFinite(fv) ? cf : cg}
              label="move along the graph"
              onMove={(nx) => setX(Math.round(nx * 4) / 4)}
              constrain={(nx) => [nx, Math.max(-6, Math.min(6, r.g(nx)))]}
            />
            <Label x={x} y={gv} dy={-16} color={Number.isFinite(fv) ? cf : cg}>
              {Number.isFinite(fv) ? `(${n2(x)}, ${n2(fv)})` : "hole: original undefined"}
            </Label>
          </>
        )}
      </Stage>
      <div className={`border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.75rem] ${dim}`} style={{ background: "var(--lab-paper)" }}>
        <span style={{ color: cf }}>{r.orig}</span> = <span style={{ color: cg }}>{r.simp}</span> for every x except {r.excluded.map((e) => minus(String(e))).join(" and ")}
      </div>
    </Panel>
  );
}

