/**
 * Instruments for Calculus Volume 2, Chapter 3 (Techniques of Integration).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2, type Frame } from "@/learn/kit";
import { simpson } from "./ca1-5";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const footStyle = { background: "var(--lab-paper)" };

/** Polygon path through points given in world coordinates. */
function poly(pts: [number, number][], fr: Frame, close = true): string {
  const ok = pts.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  if (!ok.length) return "";
  return ok.map(([x, y], i) => `${i ? "L" : "M"}${fr.X(x).toFixed(1)} ${fr.Y(y).toFixed(1)}`).join("") + (close ? "Z" : "");
}

/* ================= 3.1 Integration by parts as two areas ================= */

export const PARTS: { name: string; u: (t: number) => number; v: (t: number) => number; du: (t: number) => number; dv: (t: number) => number; a: number; b: [number, number]; frame: [number, number, number, number] }[] = [
  { name: "u = t, v = sin t", u: (t) => t, v: Math.sin, du: () => 1, dv: Math.cos, a: 0, b: [0.1, Math.PI / 2], frame: [-0.2, 1.3, -0.2, 1.8] },
  { name: "u = ln t, v = t", u: Math.log, v: (t) => t, du: (t) => 1 / t, dv: () => 1, a: 1, b: [1.1, 4], frame: [-0.3, 4.4, -0.2, 1.6] },
  { name: "u = t, v = eᵗ − 1", u: (t) => t, v: (t) => Math.exp(t) - 1, du: () => 1, dv: Math.exp, a: 0, b: [0.1, 1.5], frame: [-0.3, 3.8, -0.2, 1.7] },
  { name: "u = t², v = t", u: (t) => t * t, v: (t) => t, du: (t) => 2 * t, dv: () => 1, a: 0, b: [0.1, 2], frame: [-0.2, 2.3, -0.3, 4.4] },
];

/** ∫ u dv and ∫ v du along t ∈ [a, b]; their sum is u v evaluated from a to b. */
export function partsAreas(q: (typeof PARTS)[number], b: number): { udv: number; vdu: number; uv: number } {
  const udv = simpson((t) => q.u(t) * q.dv(t), q.a, b);
  const vdu = simpson((t) => q.v(t) * q.du(t), q.a, b);
  return { udv, vdu, uv: q.u(b) * q.v(b) - q.u(q.a) * q.v(q.a) };
}

export function PartsArea() {
  const cu = useColor("udv");
  const cv = useColor("vdu");
  const cc = useColor("curve");
  const [i, setI] = useState(0);
  const q = PARTS[i];
  const [b, setB] = useState(q.b[1]);
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const { udv, vdu, uv } = partsAreas(q, b);
  const ts = Array.from({ length: 121 }, (_, k) => q.a + ((b - q.a) * k) / 120);
  const curve = ts.map((t) => [q.v(t), q.u(t)] as [number, number]);
  const v0 = q.v(q.a);
  const u0 = q.u(q.a);
  // ∫u dv: between the curve and the v-axis level u0 (horizontal strips under the curve).
  const under = poly([[v0, u0], ...curve, [q.v(b), u0]], frame);
  // ∫v du: between the curve and the u-axis level v0.
  const left = poly([[v0, u0], ...curve, [v0, q.u(b)]], frame);
  usePublish({ pair: q.name, b: n2(b, 3), udv: n2(udv, 4), vdu: n2(vdu, 4), uv: n2(uv, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "∫ u dv (area under the curve)", value: n2(udv, 4), color: cu },
            { label: "∫ v du (area beside it)", value: n2(vdu, 4), color: cv },
            { label: "sum of the two areas", value: n2(udv + vdu, 4) },
            { label: "[u v] from a to b", value: n2(uv, 4), color: cc },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PARTS.map((p, j) => (
              <Btn
                key={p.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setB(p.b[1]);
                }}
              >
                {p.name}
              </Btn>
            ))}
          </div>
          <Slider label="end of the path, t = b" value={b} min={q.b[0]} max={q.b[1]} step={0.01} onChange={setB} color={cc} />
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 3 ? 1 : 0.5} label={`Integration by parts for ${q.name}: two areas filling a rectangle`}>
        <path d={under} fill={cu} opacity={0.3} />
        <path d={left} fill={cv} opacity={0.3} />
        <Seg x1={v0} y1={q.u(b)} x2={q.v(b)} y2={q.u(b)} color={cc} dash="5 4" width={1.5} />
        <Seg x1={q.v(b)} y1={u0} x2={q.v(b)} y2={q.u(b)} color={cc} dash="5 4" width={1.5} />
        <path d={poly(curve, frame, false)} fill="none" stroke={cc} strokeWidth={3} />
        <Label x={q.frame[1] - 0.05} y={q.frame[2] + 0.08} anchor="end" size={11}>
          horizontal: v
        </Label>
        <Label x={q.frame[0] + 0.05} y={q.frame[3] - 0.1} anchor="start" size={11}>
          vertical: u
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        The point (v(t), u(t)) traces the curve. The area under it is ∫ u dv, the area beside it is ∫ v du, and together they fill the big rectangle minus the small one: u v from a to b.
      </div>
    </Panel>
  );
}

/* ================= 3.2 Powers of sine and cosine ================= */

/** The strategy the book's rules give for ∫ sinᵐx cosⁿx dx. */
export function trigStrategy(m: number, n: number): string {
  if (n % 2 === 1) return "cos power odd: keep one cos x, turn the rest into 1 − sin²x, let u = sin x";
  if (m % 2 === 1) return "sin power odd: keep one sin x, turn the rest into 1 − cos²x, let u = cos x";
  return "both even: lower the powers with sin²x = (1 − cos 2x)/2, cos²x = (1 + cos 2x)/2";
}

export function TrigPowers() {
  const cf = useColor("f");
  const ca = useColor("area");
  const [m, setM] = useState(2);
  const [n, setN] = useState(3);
  const f = (x: number) => Math.sin(x) ** m * Math.cos(x) ** n;
  const peak = useMemo(() => {
    let p = 0;
    for (let k = 0; k <= 400; k++) p = Math.max(p, Math.abs(Math.sin((k * Math.PI) / 200) ** m * Math.cos((k * Math.PI) / 200) ** n));
    return Math.max(0.2, p * 1.25);
  }, [m, n]);
  const frame = useMemo(() => makeFrame(-0.2, 2 * Math.PI + 0.2, -peak, peak, 560, 320), [peak]);
  const half = simpson(f, 0, Math.PI / 2);
  const full = simpson(f, 0, 2 * Math.PI);
  const strat = trigStrategy(m, n);
  const N = 240;
  let pos = "";
  let neg = "";
  for (let k = 0; k < N; k++) {
    const x0 = (Math.PI * 2 * k) / N;
    const x1 = (Math.PI * 2 * (k + 1)) / N;
    const y = f((x0 + x1) / 2);
    const r = `M${frame.X(x0).toFixed(1)} ${frame.Y(0).toFixed(1)}L${frame.X(x0).toFixed(1)} ${frame.Y(y).toFixed(1)}L${frame.X(x1).toFixed(1)} ${frame.Y(y).toFixed(1)}L${frame.X(x1).toFixed(1)} ${frame.Y(0).toFixed(1)}Z`;
    if (y >= 0) pos += r;
    else neg += r;
  }
  usePublish({ m, n, strategy: strat, half: n2(half, 4), full: n2(full, 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "integrand", value: `sin${m ? sup(m) : "⁰"}x cos${n ? sup(n) : "⁰"}x`, color: cf },
            { label: "∫ over [0, π/2]", value: n2(half, 4), color: ca },
            { label: "∫ over [0, 2π]", value: n2(full, 4) },
            { label: "strategy", value: <span className="text-[0.78rem]">{strat}</span> },
          ]}
        />
      }
      controls={
        <>
          <Slider label="power of sin, m" value={m} min={0} max={6} step={1} onChange={setM} color={cf} format={String} />
          <Slider label="power of cos, n" value={n} min={0} max={6} step={1} onChange={setN} color={cf} format={String} />
        </>
      }
    >
      <Stage frame={frame} step={Math.PI / 2} stepY={peak > 0.6 ? 0.5 : 0.1} label={`Graph of sin to the ${m} times cos to the ${n} over one period`}>
        <path d={pos} fill={ca} opacity={0.3} />
        <path d={neg} fill="var(--lab-rose)" opacity={0.25} />
        <Plot f={f} color={cf} width={2.5} />
      </Stage>
      <div className={foot} style={footStyle}>
        Make either power odd and the full-period integral often cancels to 0; make both even and every lobe sits above the axis. The odd power is the one you peel off.
      </div>
    </Panel>
  );
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) => String(k).split("").map((d) => SUP[+d]).join("");

/* ================= 3.3 Trigonometric substitution triangle ================= */

export const TRIGSUB = [
  { form: "√(a² − x²)", sub: "x = a sin θ", root: (a: number, x: number) => Math.sqrt(a * a - x * x), theta: (a: number, x: number) => Math.asin(x / a), simplify: "a cos θ" },
  { form: "√(a² + x²)", sub: "x = a tan θ", root: (a: number, x: number) => Math.sqrt(a * a + x * x), theta: (a: number, x: number) => Math.atan(x / a), simplify: "a sec θ" },
  { form: "√(x² − a²)", sub: "x = a sec θ", root: (a: number, x: number) => Math.sqrt(x * x - a * a), theta: (a: number, x: number) => Math.acos(a / x), simplify: "a tan θ" },
] as const;

export function TrigSubTriangle() {
  const cx = useColor("x");
  const ca = useColor("a");
  const cr = useColor("root");
  const [i, setI] = useState(0);
  const [a, setA] = useState(2);
  const [x, setX] = useState(1.2);
  const q = TRIGSUB[i];
  const lo = i === 2 ? a + 0.05 : 0.05;
  const hi = i === 0 ? a - 0.05 : a + 3.5;
  const xc = Math.min(hi, Math.max(lo, x));
  const r = q.root(a, xc);
  const th = q.theta(a, xc);
  // Triangle legs: [adjacent, opposite, hypotenuse] for the chosen form.
  const [adj, opp, hyp] = i === 0 ? [r, xc, a] : i === 1 ? [a, xc, r] : [a, r, xc];
  const S = Math.max(adj, opp, 1);
  const frame = makeFrame(-0.3 * S, 1.9 * S, -0.2 * S, 1.13 * S, 560, 340);
  const arcR = 0.22 * Math.min(adj, hyp);
  const simplified = i === 0 ? a * Math.cos(th) : i === 1 ? a / Math.cos(th) : a * Math.tan(th);
  usePublish({ form: q.form, sub: q.sub, a: n2(a, 2), x: n2(xc, 2), theta: n2(th, 4), root: n2(r, 4), simplified: n2(simplified, 4) });
  const sideColor = (s: number) => (s === xc ? cx : s === a ? ca : cr);
  const legLabel = (s: number) => (s === xc ? "x" : s === a ? "a" : q.form);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "substitute", value: q.sub },
            { label: "θ (radians)", value: n2(th, 4) },
            { label: q.form, value: n2(r, 4), color: cr },
            { label: `${q.simplify}`, value: n2(simplified, 4), color: cr },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {TRIGSUB.map((t, j) => (
              <Btn
                key={t.form}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setX(j === 2 ? a + 1.5 : 1.2);
                }}
              >
                {t.form}
              </Btn>
            ))}
          </div>
          <Slider label="a" value={a} min={1} max={3} step={0.1} onChange={setA} color={ca} />
          <Slider label="x" value={xc} min={lo} max={hi} step={0.01} onChange={setX} color={cx} />
        </>
      }
    >
      <Stage frame={frame} grid={false} axes={false} label={`Reference triangle for ${q.form} with ${q.sub}`}>
        <path d={poly([[0, 0], [adj, 0], [adj, opp]], frame)} fill="var(--lab-ink)" opacity={0.05} />
        <Seg x1={0} y1={0} x2={adj} y2={0} color={sideColor(adj)} width={3.5} />
        <Seg x1={adj} y1={0} x2={adj} y2={opp} color={sideColor(opp)} width={3.5} />
        <Seg x1={0} y1={0} x2={adj} y2={opp} color={sideColor(hyp)} width={3.5} />
        <path d={`M${frame.X(adj - 0.06 * S)} ${frame.Y(0)}V${frame.Y(0.06 * S)}H${frame.X(adj)}`} fill="none" stroke="var(--lab-dim)" />
        <path
          d={`M${frame.X(arcR)} ${frame.Y(0)}A${frame.X(arcR) - frame.X(0)} ${frame.X(arcR) - frame.X(0)} 0 0 0 ${frame.X(arcR * Math.cos(Math.atan2(opp, adj)))} ${frame.Y(arcR * Math.sin(Math.atan2(opp, adj)))}`}
          fill="none"
          stroke="var(--lab-dim)"
        />
        <Label x={arcR * 1.35 * Math.cos(Math.atan2(opp, adj) / 2)} y={arcR * 1.35 * Math.sin(Math.atan2(opp, adj) / 2) - 0.03 * S} size={13}>
          θ
        </Label>
        <Label x={adj / 2} y={-0.1 * S} color={sideColor(adj)}>
          {legLabel(adj)} = {n2(adj, 2)}
        </Label>
        <Label x={adj + 0.04 * S} y={opp / 2} anchor="start" color={sideColor(opp)}>
          {legLabel(opp)} = {n2(opp, 2)}
        </Label>
        <Label x={adj / 2 - 0.06 * S} y={opp / 2 + 0.06 * S} anchor="end" color={sideColor(hyp)}>
          {legLabel(hyp)} = {n2(hyp, 2)}
        </Label>
      </Stage>
      <div className={foot} style={footStyle}>
        Each radical is one side of a right triangle whose other sides are x and a. Name the angle θ and the radical turns into a single trig function: no square root left.
      </div>
    </Panel>
  );
}

/* ================= 3.4 Cover-up: a pole's coefficient ================= */

export const COVERS: { name: string; f: (x: number) => number; poles: { p: number; A: number; covered: string }[]; frame: [number, number, number, number] }[] = [
  {
    name: "(5x − 1)/((x − 1)(x + 2))",
    f: (x) => (5 * x - 1) / ((x - 1) * (x + 2)),
    poles: [
      { p: 1, A: 4 / 3, covered: "(5x − 1)/(x + 2) at x = 1 → 4/3" },
      { p: -2, A: 11 / 3, covered: "(5x − 1)/(x − 1) at x = −2 → 11/3" },
    ],
    frame: [-5, 4, -8, 8],
  },
  {
    name: "1/(x² − 4)",
    f: (x) => 1 / (x * x - 4),
    poles: [
      { p: 2, A: 1 / 4, covered: "1/(x + 2) at x = 2 → 1/4" },
      { p: -2, A: -1 / 4, covered: "1/(x − 2) at x = −2 → −1/4" },
    ],
    frame: [-5, 5, -3, 3],
  },
  {
    name: "(x + 3)/(x(x − 3))",
    f: (x) => (x + 3) / (x * (x - 3)),
    poles: [
      { p: 0, A: -1, covered: "(x + 3)/(x − 3) at x = 0 → −1" },
      { p: 3, A: 2, covered: "(x + 3)/x at x = 3 → 2" },
    ],
    frame: [-3, 6, -6, 6],
  },
];

export function CoverUp() {
  const cf = useColor("f");
  const cp = useColor("piece");
  const [i, setI] = useState(0);
  const [k, setK] = useState(0);
  const q = COVERS[i];
  const pole = q.poles[k];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 380), [q]);
  const piece = (x: number) => pole.A / (x - pole.p);
  const xs = [0.5, 0.1, 0.01].map((d) => pole.p + d);
  usePublish({ f: q.name, pole: pole.p, A: n2(pole.A, 4), covered: pole.covered });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "pole", value: `x = ${n2(pole.p)}` },
            { label: "cover-up", value: <span className="text-[0.8rem]">{pole.covered}</span>, color: cp },
            ...xs.map((x) => ({ label: `f ÷ piece at x = ${n2(x, 2)}`, value: n2(q.f(x) / piece(x), 4) })),
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {COVERS.map((c, j) => (
              <Btn
                key={c.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setK(0);
                }}
              >
                {c.name}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {q.poles.map((p, j) => (
              <Btn key={p.p} active={j === k} onClick={() => setK(j)}>
                pole x = {n2(p.p)}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frame} stepY={2} label={`${q.name} with the piece ${n2(pole.A, 3)}/(x − ${n2(pole.p)}) near its pole`}>
        {q.poles.map((p) => (
          <Seg key={p.p} x1={p.p} y1={q.frame[2]} x2={p.p} y2={q.frame[3]} color="var(--lab-dim)" dash="4 5" width={1.2} />
        ))}
        <Plot f={piece} color={cp} width={2} dash="7 5" />
        <Plot f={q.f} color={cf} width={3} />
      </Stage>
      <div className={foot} style={footStyle}>
        Near a simple pole the whole function is ruled by one piece, A/(x − p): the ratio in the readout tends to 1. Covering the factor (x − p) and putting x = p reads A off directly.
      </div>
    </Panel>
  );
}

/* ================= 3.5 A small integral table, checked by differentiating ================= */

export const TABLE: { entry: string; result: string; pick: string; f: (x: number, a: number) => number; F: (x: number, a: number) => number; dom: [number, number]; frame: [number, number, number, number] }[] = [
  {
    entry: "∫ dx/(a² + x²)",
    result: "(1/a) arctan(x/a) + C",
    pick: "∫ dx/(a² + x²)",
    f: (x, a) => 1 / (a * a + x * x),
    F: (x, a) => Math.atan(x / a) / a,
    dom: [-5, 5],
    frame: [-5, 5, -1.2, 1.2],
  },
  {
    entry: "∫ dx/√(a² − x²)",
    result: "arcsin(x/a) + C",
    pick: "∫ dx/√(a² − x²)",
    f: (x, a) => 1 / Math.sqrt(a * a - x * x),
    F: (x, a) => Math.asin(x / a),
    dom: [-3, 3],
    frame: [-3.2, 3.2, -2, 3],
  },
  {
    entry: "∫ x e^(ax) dx",
    result: "(e^(ax)/a²)(ax − 1) + C",
    pick: "∫ x e^(ax) dx",
    f: (x, a) => x * Math.exp(a * x),
    F: (x, a) => (Math.exp(a * x) / (a * a)) * (a * x - 1),
    dom: [-3, 1.5],
    frame: [-3, 1.5, -2, 4],
  },
  {
    entry: "∫ dx/(x(a + x))",
    result: "(1/a) ln|x/(a + x)| + C",
    pick: "∫ dx/(x(a + x))",
    f: (x, a) => 1 / (x * (a + x)),
    F: (x, a) => Math.log(Math.abs(x / (a + x))) / a,
    dom: [0.05, 5],
    frame: [0, 5, -2, 3],
  },
];

export function TableCheck() {
  const cf = useColor("f");
  const cF = useColor("F");
  const cd = useColor("check");
  const [i, setI] = useState(0);
  const [a, setA] = useState(2);
  const q = TABLE[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 360), [q]);
  const dF = (x: number) => (q.F(x + 1e-5, a) - q.F(x - 1e-5, a)) / 2e-5;
  let worst = 0;
  for (let k = 1; k < 60; k++) {
    const x = q.dom[0] + ((q.dom[1] - q.dom[0]) * k) / 60;
    const fv = q.f(x, a);
    if (Number.isFinite(fv) && Math.abs(fv) < 50) worst = Math.max(worst, Math.abs(dF(x) - fv));
  }
  usePublish({ entry: q.entry, result: q.result, a: n2(a, 2), worst: worst.toExponential(1) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "table entry", value: q.entry, color: cf },
            { label: "table says", value: q.result, color: cF },
            { label: "a", value: n2(a, 2) },
            { label: "largest gap |F′ − f|", value: worst.toExponential(1), color: cd },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {TABLE.map((t, j) => (
              <Btn key={t.entry} active={j === i} onClick={() => setI(j)}>
                {t.pick}
              </Btn>
            ))}
          </div>
          <Slider label="parameter a" value={a} min={0.5} max={3} step={0.1} onChange={setA} />
        </>
      }
    >
      <Stage frame={frame} label={`Table entry ${q.entry} with its antiderivative ${q.result}`}>
        <Plot f={(x) => q.F(x, a)} color={cF} width={2.5} from={q.dom[0]} to={q.dom[1]} />
        <Plot f={(x) => q.f(x, a)} color={cf} width={5} opacity={0.35} from={q.dom[0]} to={q.dom[1]} />
        <Plot f={dF} color={cd} width={1.8} dash="5 4" from={q.dom[0]} to={q.dom[1]} />
      </Stage>
      <div className={foot} style={footStyle}>
        The faint thick curve is the integrand f; the solid curve is the table's F; the dashed curve is F′, computed numerically. Trust a table (or a CAS) only after F′ lands on f.
      </div>
    </Panel>
  );
}

/* ================= 3.6 Midpoint, trapezoid and Simpson ================= */

export function midpointRule(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}
export function trapezoidRule(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let s = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) s += f(a + i * h);
  return s * h;
}
export function simpsonRule(f: (x: number) => number, a: number, b: number, n: number): number {
  return simpson(f, a, b, n % 2 ? n + 1 : n);
}

export const RULEFUNCS: { name: string; f: (x: number) => number; a: number; b: number; exact: number; M2: number; M4: number; frame: [number, number, number, number] }[] = [
  { name: "x² on [0, 2]", f: (x) => x * x, a: 0, b: 2, exact: 8 / 3, M2: 2, M4: 0, frame: [-0.3, 2.3, -0.5, 4.5] },
  { name: "1/x on [1, 3]", f: (x) => 1 / x, a: 1, b: 3, exact: Math.log(3), M2: 2, M4: 24, frame: [0.5, 3.3, -0.2, 1.2] },
  { name: "sin x on [0, π]", f: Math.sin, a: 0, b: Math.PI, exact: 2, M2: 1, M4: 1, frame: [-0.3, 3.5, -0.2, 1.2] },
  { name: "e^(−x²) on [0, 2]", f: (x) => Math.exp(-x * x), a: 0, b: 2, exact: 0.8820813907624215, M2: 2, M4: 12, frame: [-0.2, 2.3, -0.1, 1.15] },
];

export function NumericRules() {
  const cf = useColor("f");
  const cm = useColor("mid");
  const ct = useColor("trap");
  const cs = useColor("simp");
  const [i, setI] = useState(0);
  const [n, setN] = useState(4);
  const [show, setShow] = useState<"mid" | "trap">("trap");
  const q = RULEFUNCS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 360), [q]);
  const M = midpointRule(q.f, q.a, q.b, n);
  const T = trapezoidRule(q.f, q.a, q.b, n);
  const S = simpsonRule(q.f, q.a, q.b, n);
  const L = q.b - q.a;
  const boundM = (q.M2 * L ** 3) / (24 * n * n);
  const boundT = (q.M2 * L ** 3) / (12 * n * n);
  const nS = n % 2 ? n + 1 : n;
  const boundS = (q.M4 * L ** 5) / (180 * nS ** 4);
  const h = L / n;
  let shapes = "";
  for (let k = 0; k < n; k++) {
    const x0 = q.a + k * h;
    const x1 = x0 + h;
    shapes +=
      show === "mid"
        ? poly([[x0, 0], [x0, q.f(x0 + h / 2)], [x1, q.f(x0 + h / 2)], [x1, 0]], frame)
        : poly([[x0, 0], [x0, q.f(x0)], [x1, q.f(x1)], [x1, 0]], frame);
  }
  const rel = (v: number) => `${n2((Math.abs(v - q.exact) / q.exact) * 100, 4)}%`;
  usePublish({ f: q.name, n, M: n2(M, 6), T: n2(T, 6), S: n2(S, 6), exact: n2(q.exact, 6), errM: n2(M - q.exact, 6), errT: n2(T - q.exact, 6), errS: n2(S - q.exact, 8) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "exact", value: n2(q.exact, 6), color: cf },
            { label: `M${n} (error, bound)`, value: `${n2(M, 6)} (${n2(M - q.exact, 5)}, ≤ ${n2(boundM, 5)})`, color: cm },
            { label: `T${n} (error, bound)`, value: `${n2(T, 6)} (${n2(T - q.exact, 5)}, ≤ ${n2(boundT, 5)})`, color: ct },
            { label: `S${nS} (error, bound)`, value: `${n2(S, 8)} (${n2(S - q.exact, 8)}, ≤ ${n2(boundS, 8)})`, color: cs },
            { label: "relative error M / T / S", value: `${rel(M)} / ${rel(T)} / ${rel(S)}` },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {RULEFUNCS.map((r, j) => (
              <Btn key={r.name} active={j === i} onClick={() => setI(j)}>
                {r.name}
              </Btn>
            ))}
          </div>
          <Slider label="n (subintervals)" value={n} min={1} max={20} step={1} onChange={setN} format={String} />
          <div className="flex gap-1.5">
            <Btn active={show === "trap"} onClick={() => setShow("trap")}>
              draw trapezoids
            </Btn>
            <Btn active={show === "mid"} onClick={() => setShow("mid")}>
              draw midpoints
            </Btn>
          </div>
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 3 ? 1 : 0.5} stepY={q.frame[3] > 2 ? 1 : 0.25} label={`${show === "mid" ? "Midpoint" : "Trapezoid"} rule for ${q.name} with n = ${n}`}>
        <path d={shapes} fill={show === "mid" ? cm : ct} opacity={0.25} stroke={show === "mid" ? cm : ct} strokeWidth={1} />
        <Plot f={q.f} color={cf} width={3} from={q.frame[0]} to={q.frame[1]} />
      </Stage>
      <div className={foot} style={footStyle}>
        Where the curve bends up, trapezoids overshoot and midpoints undershoot (and the reverse where it bends down). Simpson fits parabolas and wins by a mile.
      </div>
    </Panel>
  );
}

/* ================= 3.7 Improper integrals: tails and spikes ================= */

/** ∫₁ᴿ x^(−p) dx exactly. */
export function tailArea(p: number, R: number): number {
  return Math.abs(p - 1) < 1e-12 ? Math.log(R) : (R ** (1 - p) - 1) / (1 - p);
}
/** ∫ₑ¹ x^(−p) dx exactly (e = ε). */
export function spikeArea(p: number, eps: number): number {
  return Math.abs(p - 1) < 1e-12 ? -Math.log(eps) : (1 - eps ** (1 - p)) / (1 - p);
}

export function ImproperTail() {
  const cf = useColor("f");
  const ca = useColor("area");
  const [mode, setMode] = useState<"tail" | "spike">("tail");
  const [p, setP] = useState(2);
  const [k, setK] = useState(1); // log10 of R, or −log10 of ε
  const f = (x: number) => x ** -p;
  const R = 10 ** k;
  const eps = 10 ** -k;
  const area = mode === "tail" ? tailArea(p, R) : spikeArea(p, eps);
  const conv = mode === "tail" ? p > 1 : p < 1;
  const limit = conv ? (mode === "tail" ? 1 / (p - 1) : 1 / (1 - p)) : Infinity;
  const frame = useMemo(() => (mode === "tail" ? makeFrame(-0.5, 12, -0.3, 1.6, 560, 320) : makeFrame(-0.1, 1.4, -0.5, 8, 560, 320)), [mode]);
  const lo = mode === "tail" ? 1 : eps;
  const hi = mode === "tail" ? Math.min(R, 12) : 1;
  const pts: [number, number][] = Array.from({ length: 200 }, (_, j) => {
    const x = lo + ((hi - lo) * j) / 199;
    return [x, Math.min(f(x), mode === "tail" ? 1.6 : 8)];
  });
  usePublish({ mode, p: n2(p, 2), cut: mode === "tail" ? `R = ${n2(R, 0)}` : `ε = ${eps}`, area: n2(area, 4), verdict: conv ? `converges to ${n2(limit, 4)}` : "diverges" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: mode === "tail" ? `∫₁ᴿ x^(−${n2(p, 2)}) dx, R = 10^${k}` : `∫ from 10^(−${k}) to 1 of x^(−${n2(p, 2)}) dx`, value: n2(area, 4), color: ca },
            { label: "as the cut-off moves out", value: conv ? `→ ${n2(limit, 4)}` : "→ ∞", color: cf },
            { label: "verdict", value: conv ? "converges" : "diverges" },
          ]}
        />
      }
      controls={
        <>
          <div className="flex gap-1.5">
            <Btn active={mode === "tail"} onClick={() => setMode("tail")}>
              tail: [1, ∞)
            </Btn>
            <Btn active={mode === "spike"} onClick={() => setMode("spike")}>
              spike: (0, 1]
            </Btn>
          </div>
          <Slider label="p in 1/xᵖ" value={p} min={0.3} max={3} step={0.05} onChange={setP} color={cf} />
          <Slider label={mode === "tail" ? "R = 10^k, k" : "ε = 10^(−k), k"} value={k} min={0} max={8} step={0.1} onChange={setK} />
        </>
      }
    >
      <Stage frame={frame} step={mode === "tail" ? 1 : 0.25} label={`Area under 1 over x to the ${n2(p, 2)} on the ${mode}`}>
        <path d={poly([[lo, 0], ...pts, [hi, 0]], frame)} fill={ca} opacity={0.3} />
        <Plot f={f} color={cf} width={3} from={mode === "tail" ? 0.3 : 0.01} to={frame.x1} />
        {mode === "tail" && R > 12 && (
          <Label x={11.5} y={0.4} anchor="end" size={11}>
            R = 10^{n2(k, 1)} is off the edge →
          </Label>
        )}
      </Stage>
      <div className={foot} style={footStyle}>
        On [1, ∞) the area settles only if 1/xᵖ falls faster than 1/x (p &gt; 1). On (0, 1] it is the other way round: the spike is survivable only if p &lt; 1. At p = 1 both diverge, like ln.
      </div>
    </Panel>
  );
}
