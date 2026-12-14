/**
 * Instruments for Algebra & Trigonometry, Chapter 3 (Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const snap = (v: number, s = 1) => Math.round(v / s) * s;
const pt = (x: number, y: number) => `(${n2(x)}, ${n2(y)})`;
const show = (v: number) => (Number.isFinite(v) ? n2(v, 3) : "undefined");
const uniq = (xs: number[]) => xs.filter((v, i) => xs.findIndex((w) => Math.abs(w - v) < 1e-9) === i);

/* ================= 3.1 Vertical and horizontal line tests ================= */

interface Relation {
  name: string;
  /** y-values paired with this x */
  ys: (x: number) => number[];
  /** x-values paired with this y */
  xs: (y: number) => number[];
  /** Curve(s) to draw, as parametric pieces. */
  pieces: { t0: number; t1: number; p: (t: number) => [number, number] }[];
  fn: boolean;
  oneToOne: boolean;
}

export const RELATIONS: Relation[] = [
  {
    name: "y = x²",
    ys: (x) => [x * x],
    xs: (y) => (y < 0 ? [] : uniq([-Math.sqrt(y), Math.sqrt(y)])),
    pieces: [{ t0: -3, t1: 3, p: (t) => [t, t * t] }],
    fn: true,
    oneToOne: false,
  },
  {
    name: "y = x³",
    ys: (x) => [x ** 3],
    xs: (y) => [Math.cbrt(y)],
    pieces: [{ t0: -2, t1: 2, p: (t) => [t, t ** 3] }],
    fn: true,
    oneToOne: true,
  },
  {
    name: "y = √x",
    ys: (x) => (x < 0 ? [] : [Math.sqrt(x)]),
    xs: (y) => (y < 0 ? [] : [y * y]),
    pieces: [{ t0: 0, t1: 5, p: (t) => [t, Math.sqrt(t)] }],
    fn: true,
    oneToOne: true,
  },
  {
    name: "y = |x|",
    ys: (x) => [Math.abs(x)],
    xs: (y) => (y < 0 ? [] : uniq([-y, y])),
    pieces: [{ t0: -5, t1: 5, p: (t) => [t, Math.abs(t)] }],
    fn: true,
    oneToOne: false,
  },
  {
    name: "y = 1/x",
    ys: (x) => (x === 0 ? [] : [1 / x]),
    xs: (y) => (y === 0 ? [] : [1 / y]),
    pieces: [
      { t0: -5, t1: -0.2, p: (t) => [t, 1 / t] },
      { t0: 0.2, t1: 5, p: (t) => [t, 1 / t] },
    ],
    fn: true,
    oneToOne: true,
  },
  {
    name: "x² + y² = 9",
    ys: (x) => (Math.abs(x) > 3 ? [] : uniq([Math.sqrt(9 - x * x), -Math.sqrt(9 - x * x)])),
    xs: (y) => (Math.abs(y) > 3 ? [] : uniq([Math.sqrt(9 - y * y), -Math.sqrt(9 - y * y)])),
    pieces: [{ t0: 0, t1: 2 * Math.PI, p: (t) => [3 * Math.cos(t), 3 * Math.sin(t)] }],
    fn: false,
    oneToOne: false,
  },
  {
    name: "x = y² − 2",
    ys: (x) => (x < -2 ? [] : uniq([Math.sqrt(x + 2), -Math.sqrt(x + 2)])),
    xs: (y) => [y * y - 2],
    pieces: [{ t0: -3, t1: 3, p: (t) => [t * t - 2, t] }],
    fn: false,
    oneToOne: false,
  },
];

const frameVL = makeFrame(-5, 5, -4, 4, 560, 420);

function ParamPath({ piece, color }: { piece: Relation["pieces"][number]; color: string }) {
  let d = "";
  for (let i = 0; i <= 200; i++) {
    const [x, y] = piece.p(piece.t0 + ((piece.t1 - piece.t0) * i) / 200);
    if (y < -4.5 || y > 4.5) {
      d += " ";
      continue;
    }
    d += `${d.endsWith(" ") || !d ? "M" : "L"}${frameVL.X(x).toFixed(1)} ${frameVL.Y(y).toFixed(1)}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />;
}

export function LineTests() {
  const cg = useColor("graph");
  const cv = useColor("vline");
  const ch = useColor("hline");
  const [i, setI] = useState(0);
  const [x, setX] = useState(1);
  const [y, setY] = useState(2);
  const r = RELATIONS[i];
  const vy = r.ys(x).filter((v) => Math.abs(v) <= 4);
  const hx = r.xs(y).filter((v) => Math.abs(v) <= 5);
  usePublish({ rel: r.name, x, y, vHits: r.ys(x).length, hHits: r.xs(y).length, fn: r.fn ? "yes" : "no", oneToOne: r.oneToOne ? "yes" : "no" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `vertical line x = ${n2(x)} hits`, value: r.ys(x).length, color: cv },
            { label: `horizontal line y = ${n2(y)} hits`, value: r.xs(y).length, color: ch },
            { label: "function?", value: r.fn ? "yes" : "no: some x has two y's", color: cg },
            { label: "one-to-one?", value: r.fn ? (r.oneToOne ? "yes" : "no: some y has two x's") : "—" },
          ]}
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {RELATIONS.map((q, j) => (
            <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
              {q.name}
            </Btn>
          ))}
        </div>
      }
    >
      <Stage frame={frameVL} label={`${r.name}: the vertical line at x = ${n2(x)} meets it ${r.ys(x).length} times`}>
        {r.pieces.map((p, j) => (
          <ParamPath key={j} piece={p} color={cg} />
        ))}
        <Seg x1={x} y1={-4} x2={x} y2={4} color={cv} width={2} dash="6 4" />
        <Seg x1={-5} y1={y} x2={5} y2={y} color={ch} width={2} dash="6 4" />
        {vy.map((v) => (
          <circle key={`v${v}`} cx={frameVL.X(x)} cy={frameVL.Y(v)} r={7} fill={cv} />
        ))}
        {hx.map((v) => (
          <circle key={`h${v}`} cx={frameVL.X(v)} cy={frameVL.Y(y)} r={5} fill={ch} />
        ))}
        <Handle x={x} y={-3.6} color={cv} label="vertical test line" onMove={(nx) => setX(snap(nx, 0.25))} constrain={(nx) => [nx, -3.6]} />
        <Handle x={-4.6} y={y} color={ch} label="horizontal test line" onMove={(_, ny) => setY(snap(ny, 0.25))} constrain={(_, ny) => [-4.6, ny]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Vertical line: at most one hit everywhere ⇔ function. Horizontal line: at most one hit everywhere ⇔ one-to-one.
      </div>
    </Panel>
  );
}

/* ================= 3.2 Piecewise functions ================= */

interface Piece {
  f: (x: number) => number;
  lo: number;
  hi: number;
  loIn: boolean;
  hiIn: boolean;
  text: string;
}

export const PIECEWISE: { name: string; pieces: Piece[] }[] = [
  {
    name: "three rules",
    pieces: [
      { f: (x) => x + 2, lo: -Infinity, hi: 0, loIn: false, hiIn: false, text: "x + 2   if x < 0" },
      { f: (x) => x * x, lo: 0, hi: 2, loIn: true, hiIn: true, text: "x²      if 0 ≤ x ≤ 2" },
      { f: (x) => 6 - x, lo: 2, hi: Infinity, loIn: false, hiIn: false, text: "6 − x   if x > 2" },
    ],
  },
  {
    name: "taxi fare",
    pieces: [
      { f: () => 3, lo: 0, hi: 2, loIn: false, hiIn: true, text: "3              if 0 < x ≤ 2" },
      { f: (x) => 3 + 1.5 * (x - 2), lo: 2, hi: Infinity, loIn: false, hiIn: false, text: "3 + 1.5(x − 2)  if x > 2" },
    ],
  },
  {
    name: "|x| in pieces",
    pieces: [
      { f: (x) => -x, lo: -Infinity, hi: 0, loIn: false, hiIn: false, text: "−x   if x < 0" },
      { f: (x) => x, lo: 0, hi: Infinity, loIn: true, hiIn: false, text: "x    if x ≥ 0" },
    ],
  },
];

/** Value of a piecewise function, or NaN outside its domain. */
export function piecewiseAt(pieces: Piece[], x: number): { y: number; k: number } {
  const k = pieces.findIndex((p) => (x > p.lo || (p.loIn && x === p.lo)) && (x < p.hi || (p.hiIn && x === p.hi)));
  return { y: k < 0 ? NaN : pieces[k].f(x), k };
}

const framePW = makeFrame(-4, 8, -3, 12, 560, 420);

export function Piecewise() {
  const colors = [useColor("p1"), useColor("p2"), useColor("p3")];
  const cdot = useColor("dot");
  const [i, setI] = useState(0);
  const [x, setX] = useState(1);
  const fn = PIECEWISE[i];
  const { y, k } = piecewiseAt(fn.pieces, x);
  usePublish({ fn: fn.name, x, y: show(y), rule: k < 0 ? "none: outside the domain" : fn.pieces[k].text.replace(/\s+/g, " ") });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "x", value: n2(x), color: cdot },
            { label: "f(x)", value: show(y), color: cdot },
            { label: "rule in use", value: k < 0 ? "none (not in domain)" : `piece ${k + 1}`, color: k < 0 ? undefined : colors[k] },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PIECEWISE.map((q, j) => (
              <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="x" value={x} min={-4} max={8} step={0.25} onChange={setX} color={cdot} />
        </>
      }
    >
      <Stage frame={framePW} stepY={2} label={`Piecewise function ${fn.name}; f(${n2(x)}) = ${show(y)}`}>
        {fn.pieces.map((p, j) => (
          <Plot key={j} f={p.f} from={Math.max(-4, p.lo)} to={Math.min(8, p.hi)} color={colors[j]} width={k === j ? 4 : 2.5} />
        ))}
        {/* Endpoint dots: open ones first, so a filled dot at a shared boundary stays visible. */}
        {fn.pieces
          .flatMap((p, j) => [
            { e: p.lo, inc: p.loIn, p, j },
            { e: p.hi, inc: p.hiIn, p, j },
          ])
          .filter((d) => Number.isFinite(d.e))
          .sort((a, b) => Number(a.inc) - Number(b.inc))
          .map(({ e, inc, p, j }) => (
            <circle
              key={`${j}-${e}`}
              cx={framePW.X(e)}
              cy={framePW.Y(p.f(e))}
              r={5.5}
              stroke={colors[j]}
              strokeWidth={2.5}
              style={{ fill: inc ? colors[j] : "var(--lab-paper)" }}
            />
          ))}
        {Number.isFinite(y) && (
          <>
            <Seg x1={x} y1={0} x2={x} y2={y} color={cdot} dash="3 4" width={1.2} />
            <circle cx={framePW.X(x)} cy={framePW.Y(y)} r={7} fill={cdot} />
            <Label x={x} y={y} dy={-14} color={cdot}>
              {pt(x, y)}
            </Label>
          </>
        )}
        <Handle x={x} y={-2.4} color={cdot} label="x" onMove={(nx) => setX(snap(nx, 0.25))} constrain={(nx) => [nx, -2.4]} />
      </Stage>
      <div className={`${foot} whitespace-pre`} style={{ background: "var(--lab-paper)" }}>
        {fn.pieces.map((p, j) => (
          <div key={j} style={{ color: colors[j], fontWeight: k === j ? 700 : 400 }}>
            {j === 0 ? "f(x) = { " : "       { "}
            {p.text}
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ================= 3.3 Average rate of change, increasing/decreasing ================= */

export const RATE_FNS: { name: string; f: (x: number) => number; extrema: { x: number; kind: "max" | "min" }[] }[] = [
  { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, extrema: [{ x: -1, kind: "max" }, { x: 1, kind: "min" }] },
  { name: "−x² + 4x + 1", f: (x) => -x * x + 4 * x + 1, extrema: [{ x: 2, kind: "max" }] },
  { name: "x⁴ − 4x²", f: (x) => x ** 4 - 4 * x * x, extrema: [{ x: -Math.SQRT2, kind: "min" }, { x: 0, kind: "max" }, { x: Math.SQRT2, kind: "min" }] },
];

export const avgRate = (f: (x: number) => number, a: number, b: number) => (f(b) - f(a)) / (b - a);

const frameRC = makeFrame(-3, 4, -6, 7, 560, 420);

export function RateWindow() {
  const cup = useColor("up");
  const cdown = useColor("down");
  const csec = useColor("secant");
  const cext = useColor("ext");
  const [i, setI] = useState(0);
  const [a, setA] = useState(-2);
  const [b, setB] = useState(0.5);
  const { f, extrema, name } = RATE_FNS[i];
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  const rate = hi - lo < 1e-9 ? NaN : avgRate(f, lo, hi);
  const slope = (x: number) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
  usePublish({ fn: name, a: lo, b: hi, fa: n2(f(lo), 3), fb: n2(f(hi), 3), rate: show(rate) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "interval", value: `[${n2(lo)}, ${n2(hi)}]` },
            { label: "Δy / Δx", value: show(rate), color: csec },
            ...extrema.map((e) => ({ label: `local ${e.kind}`, value: pt(e.x, f(e.x)), color: cext })),
          ]}
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {RATE_FNS.map((q, j) => (
            <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
              f(x) = {q.name}
            </Btn>
          ))}
        </div>
      }
    >
      <Stage frame={frameRC} label={`f(x) = ${name}; average rate of change on [${n2(lo)}, ${n2(hi)}] is ${show(rate)}`}>
        <Plot f={(x) => (slope(x) > 0 ? f(x) : NaN)} color={cup} width={3.5} />
        <Plot f={(x) => (slope(x) <= 0 ? f(x) : NaN)} color={cdown} width={3.5} />
        {Number.isFinite(rate) && <Plot f={(x) => f(lo) + rate * (x - lo)} color={csec} width={2} dash="7 5" />}
        <Seg x1={lo} y1={f(lo)} x2={hi} y2={f(lo)} color="var(--lab-dim)" width={1.2} dash="3 4" />
        <Seg x1={hi} y1={f(lo)} x2={hi} y2={f(hi)} color="var(--lab-dim)" width={1.2} dash="3 4" />
        {extrema.map((e) => (
          <g key={e.x}>
            <rect x={frameRC.X(e.x) - 5} y={frameRC.Y(f(e.x)) - 5} width={10} height={10} fill={cext} transform={`rotate(45 ${frameRC.X(e.x)} ${frameRC.Y(f(e.x))})`} />
            <Label x={e.x} y={f(e.x)} dy={e.kind === "max" ? -14 : 24} color={cext}>
              local {e.kind}
            </Label>
          </g>
        ))}
        <Handle x={a} y={f(a)} color={csec} label="interval start" onMove={(nx) => setA(snap(nx, 0.25))} constrain={(nx) => [nx, f(nx)]} />
        <Handle x={b} y={f(b)} color={csec} label="interval end" onMove={(nx) => setB(snap(nx, 0.25))} constrain={(nx) => [nx, f(nx)]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        <span style={{ color: cup }}>increasing</span> · <span style={{ color: cdown }}>decreasing</span> · average rate = (f({n2(hi)}) − f({n2(lo)})) ÷ (
        {n2(hi)} − {n2(lo)}) = <span style={{ color: csec }}>{show(rate)}</span>
      </div>
    </Panel>
  );
}

/* ================= 3.4 Composition: a two-machine pipeline ================= */

export const MACHINES: { name: string; f: (x: number) => number; domain: string }[] = [
  { name: "x + 3", f: (x) => x + 3, domain: "all reals" },
  { name: "2x", f: (x) => 2 * x, domain: "all reals" },
  { name: "x²", f: (x) => x * x, domain: "all reals" },
  { name: "√x", f: (x) => (x < 0 ? NaN : Math.sqrt(x)), domain: "x ≥ 0" },
  { name: "1/x", f: (x) => (x === 0 ? NaN : 1 / x), domain: "x ≠ 0" },
  { name: "x − 5", f: (x) => x - 5, domain: "all reals" },
];

export function ComposeMachine() {
  const cf = useColor("f");
  const cg = useColor("g");
  const cx = useColor("in");
  const [fi, setFi] = useState(3);
  const [gi, setGi] = useState(5);
  const [x, setX] = useState(9);
  const f = MACHINES[fi];
  const g = MACHINES[gi];
  const gx = g.f(x);
  const fgx = Number.isFinite(gx) ? f.f(gx) : NaN;
  const fx = f.f(x);
  const gfx = Number.isFinite(fx) ? g.f(fx) : NaN;
  usePublish({ f: f.name, g: g.name, x, gx: show(gx), fgx: show(fgx), fx: show(fx), gfx: show(gfx), same: Math.abs(fgx - gfx) < 1e-9 ? "equal" : "different" });

  const Box = ({ label, color, sub }: { label: string; color: string; sub: string }) => (
    <div className="border-2 px-3 py-2 text-center font-mono" style={{ borderColor: color }}>
      <div className="text-[0.95rem] font-bold" style={{ color }}>
        {label}
      </div>
      <div className={`text-[0.65rem] ${dim}`}>{sub}</div>
    </div>
  );
  const Val = ({ v, color }: { v: number; color?: string }) => (
    <div className="min-w-[4.5rem] text-center font-mono text-[1.05rem] tabular-nums" style={{ color: Number.isFinite(v) ? color : "var(--lab-dim)" }}>
      {Number.isFinite(v) ? n2(v, 3) : "undefined"}
    </div>
  );
  const Arrow = () => <span className={`font-mono ${dim}`}>→</span>;
  const Row = ({ title, first, second, mid, out }: { title: string; first: typeof f; second: typeof f; mid: number; out: number }) => (
    <div>
      <div className={`mb-1 font-mono text-[0.75rem] ${dim}`}>{title}</div>
      <div className="flex flex-wrap items-center gap-2">
        <Val v={x} color={cx} />
        <Arrow />
        <Box label={first.name} color={first === f ? cf : cg} sub={`domain: ${first.domain}`} />
        <Arrow />
        <Val v={mid} color={first === f ? cf : cg} />
        <Arrow />
        <Box label={second.name} color={second === f ? cf : cg} sub={`domain: ${second.domain}`} />
        <Arrow />
        <Val v={out} color="var(--lab-ink)" />
      </div>
    </div>
  );

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "f(g(x))", value: show(fgx), color: cf },
            { label: "g(f(x))", value: show(gfx), color: cg },
            { label: "same?", value: Number.isFinite(fgx) && Number.isFinite(gfx) && Math.abs(fgx - gfx) < 1e-9 ? "equal here" : "different" },
          ]}
        />
      }
      controls={
        <>
          <div className="space-y-1">
            <div className="text-[0.8rem] font-semibold" style={{ color: cf }}>
              f(x) =
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MACHINES.map((m, j) => (
                <Btn key={m.name} active={j === fi} onClick={() => setFi(j)}>
                  {m.name}
                </Btn>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-[0.8rem] font-semibold" style={{ color: cg }}>
              g(x) =
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MACHINES.map((m, j) => (
                <Btn key={m.name} active={j === gi} onClick={() => setGi(j)}>
                  {m.name}
                </Btn>
              ))}
            </div>
          </div>
          <Slider label="input x" value={x} min={-4} max={12} step={0.5} onChange={setX} color={cx} />
        </>
      }
    >
      <div className="space-y-5 p-4" style={{ background: "var(--lab-paper)" }}>
        <Row title="(f ∘ g)(x) = f(g(x)): g first" first={g} second={f} mid={gx} out={fgx} />
        <Row title="(g ∘ f)(x) = g(f(x)): f first" first={f} second={g} mid={fx} out={gfx} />
      </div>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The inner machine runs first. An input is in the domain of f ∘ g only if it gets through g <em>and</em> g's output gets through f.
      </div>
    </Panel>
  );
}

/* ================= 3.5 Transformations: y = a·f(b(x − h)) + k ================= */

export const BASES: { name: string; f: (x: number) => number; sym: "even" | "odd" | "neither"; key: number }[] = [
  { name: "x²", f: (x) => x * x, sym: "even", key: 1 },
  { name: "|x|", f: (x) => Math.abs(x), sym: "even", key: 1 },
  { name: "√x", f: (x) => (x < 0 ? NaN : Math.sqrt(x)), sym: "neither", key: 1 },
  { name: "x³", f: (x) => x ** 3, sym: "odd", key: 1 },
  { name: "1/x", f: (x) => (Math.abs(x) < 1e-9 ? NaN : 1 / x), sym: "odd", key: 1 },
];

/** "−2(x + 1)² + 3"-style text for a·f(b(x − h)) + k. */
export function transformText(base: string, a: number, b: number, h: number, k: number): string {
  const inner = (() => {
    const shift = h === 0 ? "x" : `x ${h > 0 ? "−" : "+"} ${n2(Math.abs(h))}`;
    if (b === 1) return shift;
    const bt = b === -1 ? "−" : n2(b);
    return h === 0 ? `${bt}x` : `${bt}(${shift})`;
  })();
  const applied =
    base === "x²" ? (inner === "x" ? "x²" : `(${inner})²`) : base === "x³" ? (inner === "x" ? "x³" : `(${inner})³`) : base === "|x|" ? `|${inner}|` : base === "√x" ? `√(${inner})` : `1/(${inner})`;
  const at = a === 1 ? "" : a === -1 ? "−" : n2(a);
  const kt = k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${n2(Math.abs(k))}`;
  return `${at}${applied}${kt}`.replace("√(x)", "√x").replace("1/(x)", "1/x");
}

const frameTF = makeFrame(-6, 6, -6, 6, 560, 460);

export function Transform() {
  const cbase = useColor("base");
  const cnew = useColor("new");
  const cv = useColor("vert");
  const chz = useColor("horiz");
  const [bi, setBi] = useState(0);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const base = BASES[bi];
  const g = (x: number) => a * base.f(b * (x - h)) + k;
  const text = `y = ${transformText(base.name, a, b, h, k)}`;
  // The base point (1, f(1)) moves to (h + 1/b, a·f(1) + k).
  const P: [number, number] = [h + 1 / b, a * base.f(1) + k];
  usePublish({ base: base.name, a, b, h, k, eq: text, sym: base.sym, P: pt(...P) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "new function", value: text, color: cnew },
            { label: `(1, ${n2(base.f(1))}) moves to`, value: pt(...P), color: cnew },
            { label: `base ${base.name} is`, value: base.sym, color: cbase },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {BASES.map((q, j) => (
              <Btn key={q.name} active={j === bi} onClick={() => setBi(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="a · stretch (a < 0 flips in x-axis)" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} color={cv} />
          <Slider label="k · shift up" value={k} min={-4} max={4} step={1} onChange={setK} color={cv} />
          <Slider label="b · squeeze (b < 0 flips in y-axis)" value={b} min={-3} max={3} step={0.5} onChange={(v) => setB(v === 0 ? (b > 0 ? -0.5 : 0.5) : v)} color={chz} />
          <Slider label="h · shift right" value={h} min={-4} max={4} step={1} onChange={setH} color={chz} />
          <Btn
            onClick={() => {
              setA(1);
              setB(1);
              setH(0);
              setK(0);
            }}
          >
            reset
          </Btn>
        </>
      }
    >
      <Stage frame={frameTF} label={`Base y = ${base.name} and transformed ${text}`}>
        <Plot f={base.f} color={cbase} width={2} dash="6 5" />
        <Plot f={g} color={cnew} width={3.5} />
        <circle cx={frameTF.X(1)} cy={frameTF.Y(base.f(1))} r={4.5} fill={cbase} />
        {Math.abs(P[0]) <= 6 && Math.abs(P[1]) <= 6 && (
          <>
            <Seg x1={1} y1={base.f(1)} x2={P[0]} y2={P[1]} color="var(--lab-dim)" width={1.2} dash="3 4" arrow />
            <circle cx={frameTF.X(P[0])} cy={frameTF.Y(P[1])} r={6} fill={cnew} />
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Changes <span style={{ color: cv }}>outside</span> f act on y, as you'd expect. Changes <span style={{ color: chz }}>inside</span> act on x, and backwards: x − h moves right,
        and b = 2 squeezes by half.
      </div>
    </Panel>
  );
}

/* ================= 3.6 Absolute value function meets a level line ================= */

/** Solutions of a|x − h| + k = c. */
export function absEquation(a: number, h: number, k: number, c: number): number[] {
  const d = (c - k) / a;
  if (d < -1e-12) return [];
  if (Math.abs(d) <= 1e-12) return [h];
  return [h - d, h + d];
}

const frameAV = makeFrame(-6, 6, -5, 7, 560, 420);

export function AbsV() {
  const cv = useColor("v");
  const cc = useColor("level");
  const cs = useColor("sol");
  const [a, setA] = useState(2);
  const [h, setH] = useState(1);
  const [k, setK] = useState(-2);
  const [c, setC] = useState(4);
  const sols = absEquation(a, h, k, c);
  const text = `${a === 1 ? "" : a === -1 ? "−" : n2(a)}|x ${h >= 0 ? "−" : "+"} ${n2(Math.abs(h))}| ${k >= 0 ? "+" : "−"} ${n2(Math.abs(k))}`;
  usePublish({ a, h, k, c, count: sols.length, sols: sols.map((s) => n2(s, 3)).join(", ") || "none", vertex: pt(h, k) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "vertex", value: pt(h, k), color: cv },
            { label: `solutions of ${text} = ${n2(c)}`, value: sols.map((s) => n2(s, 3)).join(", ") || "none", color: cs },
          ]}
        />
      }
      controls={
        <>
          <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} color={cv} />
          <Slider label="h" value={h} min={-4} max={4} step={1} onChange={setH} color={cv} />
          <Slider label="k" value={k} min={-4} max={5} step={1} onChange={setK} color={cv} />
          <Slider label="level c" value={c} min={-4} max={6} step={1} onChange={setC} color={cc} />
        </>
      }
    >
      <Stage frame={frameAV} label={`y = ${text} and y = ${c}: ${sols.length} solutions`}>
        <Plot f={(x) => a * Math.abs(x - h) + k} color={cv} width={3.5} />
        <Seg x1={-6} y1={c} x2={6} y2={c} color={cc} width={2} dash="7 5" />
        <circle cx={frameAV.X(h)} cy={frameAV.Y(k)} r={5} fill={cv} />
        {sols
          .filter((s) => Math.abs(s) <= 6)
          .map((s) => (
            <g key={s}>
              <Seg x1={s} y1={c} x2={s} y2={0} color={cs} width={1.2} dash="3 4" />
              <circle cx={frameAV.X(s)} cy={frameAV.Y(c)} r={7} fill={cs} />
              <Label x={s} y={0} dy={c >= 0 ? 18 : -10} color={cs}>
                {n2(s, 2)}
              </Label>
            </g>
          ))}
        <Label x={5.8} y={c} dy={-8} anchor="end" color={cc}>
          y = {n2(c)}
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {text} = {n2(c)} → |x {h >= 0 ? "−" : "+"} {n2(Math.abs(h))}| = ({n2(c)} − {n2(k)}) ÷ {n2(a)} = {n2((c - k) / a, 3)}
        {(c - k) / a < 0 ? ": a distance can't be negative, so no solution" : ""}
      </div>
    </Panel>
  );
}

/* ================= 3.7 Inverse: the mirror in y = x ================= */

export const INVERTIBLE: { name: string; inv: string; f: (x: number) => number; g: (x: number) => number; from: number; to: number }[] = [
  { name: "2x + 1", inv: "(x − 1)/2", f: (x) => 2 * x + 1, g: (x) => (x - 1) / 2, from: -5, to: 5 },
  { name: "x³", inv: "∛x", f: (x) => x ** 3, g: (x) => Math.cbrt(x), from: -5, to: 5 },
  { name: "x², x ≥ 0", inv: "√x", f: (x) => (x < 0 ? NaN : x * x), g: (x) => (x < 0 ? NaN : Math.sqrt(x)), from: 0, to: 5 },
  { name: "√(x + 4)", inv: "x² − 4, x ≥ 0", f: (x) => (x < -4 ? NaN : Math.sqrt(x + 4)), g: (x) => (x < 0 ? NaN : x * x - 4), from: -4, to: 5 },
];

const frameIV = makeFrame(-5, 5, -5, 5, 520, 520);

export function InverseMirror() {
  const cf = useColor("f");
  const cg = useColor("inv");
  const cm = useColor("mirror");
  const [i, setI] = useState(0);
  const [x, setX] = useState(1);
  const [showInv, setShowInv] = useState(true);
  const q = INVERTIBLE[i];
  const xx = Math.max(q.from, x);
  const y = q.f(xx);
  usePublish({ f: q.name, inv: q.inv, x: xx, fx: n2(y, 3), P: pt(xx, y), Q: pt(y, xx) });
  const onGrid = Math.abs(y) <= 5;

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `f(x) = ${q.name}`, value: `f(${n2(xx)}) = ${n2(y, 3)}`, color: cf },
            { label: `f⁻¹(x) = ${q.inv}`, value: `f⁻¹(${n2(y, 3)}) = ${n2(xx)}`, color: cg },
            { label: "mirror pair", value: `${pt(xx, y)} ↔ ${pt(y, xx)}`, color: cm },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {INVERTIBLE.map((p, j) => (
              <Btn
                key={p.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX(1);
                }}
              >
                {p.name}
              </Btn>
            ))}
          </div>
          <Btn active={showInv} onClick={() => setShowInv(!showInv)}>
            {showInv ? "hide" : "show"} f⁻¹
          </Btn>
        </>
      }
    >
      <Stage frame={frameIV} label={`f(x) = ${q.name} and its inverse ${q.inv}, mirrored in y = x`}>
        <Plot f={(t) => t} color={cm} width={1.5} dash="6 5" />
        <Plot f={q.f} from={q.from} to={q.to} color={cf} width={3.5} />
        {showInv && <Plot f={q.g} color={cg} width={3.5} />}
        {onGrid && (
          <>
            <Seg x1={xx} y1={y} x2={y} y2={xx} color={cm} width={1.5} dash="3 4" />
            <circle cx={frameIV.X(y)} cy={frameIV.Y(xx)} r={7} fill={cg} />
            <Label x={y} y={xx} dy={xx > y ? -14 : 22} color={cg}>
              {pt(y, xx)}
            </Label>
            <Label x={xx} y={y} dy={y > xx ? -20 : 26} color={cf}>
              {pt(xx, y)}
            </Label>
          </>
        )}
        <Handle
          x={xx}
          y={onGrid ? y : Math.sign(y) * 5}
          color={cf}
          label="point on f"
          onMove={(nx) => setX(snap(nx, 0.25))}
          constrain={(nx) => [Math.max(q.from, nx), Math.max(-5, Math.min(5, q.f(Math.max(q.from, nx))))]}
        />
        <Label x={4.8} y={4.8} dy={14} anchor="end" color={cm}>
          y = x
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Swapping x and y reflects every point in the line y = x. That swap is exactly what an inverse does.
      </div>
    </Panel>
  );
}
