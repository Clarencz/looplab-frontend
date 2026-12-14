/**
 * Instruments for Calculus Volume 1, Chapter 2 (Limits).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const show = (v: number, d = 4) => (Number.isFinite(v) ? n2(v, d) : Number.isNaN(v) ? "undefined" : v > 0 ? "∞" : "−∞");

/* ---------- pure helpers (tested) ---------- */

/** Riemann sum of f on [a, b] with n rectangles; rule = left, right or mid. */
export function riemann(f: (x: number) => number, a: number, b: number, n: number, rule: "left" | "right" | "mid"): number {
  const w = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + w * (i + (rule === "left" ? 0 : rule === "right" ? 1 : 0.5)));
  return s * w;
}

/** Largest δ (searched on a fine grid) so that 0 < |x − a| < δ keeps |f(x) − L| < ε. */
export function largestDelta(f: (x: number) => number, a: number, L: number, eps: number, cap = 2): number {
  let best = 0;
  for (let d = cap / 2000; d <= cap; d += cap / 2000) {
    let ok = true;
    for (let k = 1; k <= 200 && ok; k++) {
      const t = (d * k) / 200;
      if (Math.abs(f(a + t) - L) >= eps || Math.abs(f(a - t) - L) >= eps) ok = false;
    }
    if (!ok) break;
    best = d;
  }
  return best;
}

/* ================= 2.1 Secants closing in on a tangent ================= */

const CURVES: { name: string; f: (x: number) => number; d: (x: number) => number; frame: [number, number, number, number] }[] = [
  { name: "x²", f: (x) => x * x, d: (x) => 2 * x, frame: [-1, 4, -1, 12] },
  { name: "√x", f: (x) => Math.sqrt(Math.max(0, x)), d: (x) => 0.5 / Math.sqrt(x), frame: [0, 6, -0.5, 3] },
  { name: "sin x", f: Math.sin, d: Math.cos, frame: [-1, 4, -1.6, 1.6] },
  { name: "16t² (falling ball)", f: (x) => 16 * x * x, d: (x) => 32 * x, frame: [0, 3, -5, 120] },
];

export function SecantTangent() {
  const cc = useColor("curve");
  const cs = useColor("secant");
  const ct = useColor("tangent");
  const [i, setI] = useState(0);
  const [a, setA] = useState(1);
  const [h, setH] = useState(1);
  const c = CURVES[i];
  const frame = useMemo(() => makeFrame(...c.frame, 560, 400), [c]);
  const m = (c.f(a + h) - c.f(a)) / h;
  const mt = c.d(a);
  usePublish({ f: c.name, a: n2(a, 2), h: n2(h, 4), msec: n2(m, 4), mtan: n2(mt, 4) });
  const hs = [1, 0.5, 0.1, 0.01, 0.001];

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `secant slope over [${n2(a, 2)}, ${n2(a + h, 3)}]`, value: n2(m, 4), color: cs },
            { label: "tangent slope (the limit)", value: n2(mt, 4), color: ct },
            { label: "gap", value: n2(m - mt, 4) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {CURVES.map((q, j) => (
              <Btn
                key={q.name}
                active={j === i}
                onClick={() => {
                  setI(j);
                  setA(1);
                }}
              >
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="h (shrink toward 0)" value={h} min={0.001} max={2} step={0.001} onChange={setH} color={cs} format={(v) => v.toFixed(3)} />
          <div className="flex flex-wrap gap-1.5">
            {hs.map((v) => (
              <Btn key={v} active={Math.abs(h - v) < 1e-9} onClick={() => setH(v)}>
                h = {v}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frame} step={c.frame[1] - c.frame[0] > 5 ? 1 : 0.5} stepY={c.frame[3] > 50 ? 20 : c.frame[3] > 5 ? 2 : 0.5} label={`Secant of ${c.name} from ${a} with h = ${h}`}>
        <Plot f={c.f} color={cc} width={3} />
        <Plot f={(x) => c.f(a) + mt * (x - a)} color={ct} width={1.8} dash="7 5" />
        <Plot f={(x) => c.f(a) + m * (x - a)} color={cs} width={2.2} />
        <circle cx={frame.X(a + h)} cy={frame.Y(c.f(a + h))} r={6} fill={cs} />
        <Handle x={a} y={c.f(a)} color={ct} label="point of tangency" onMove={(x) => setA(Math.max(c.name === "√x" ? 0.2 : c.frame[0] + 0.2, Math.round(x * 10) / 10))} constrain={(x) => [x, c.f(x)]} />
        <Label x={a + h} y={c.f(a + h)} dy={-12} color={cs}>
          a + h
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Slope of the secant = (f(a + h) − f(a))/h. You can&apos;t set h = 0 (that divides by zero), but you can ask what the slope approaches as h shrinks. That limit is the tangent&apos;s slope.
      </div>
    </Panel>
  );
}

/* ================= 2.1 / ch 5 Rectangles under a curve ================= */

const AREAS: { name: string; f: (x: number) => number; a: number; b: number; exact: number; frame: [number, number, number, number] }[] = [
  { name: "x² on [0, 2]", f: (x) => x * x, a: 0, b: 2, exact: 8 / 3, frame: [-0.2, 2.3, -0.3, 4.5] },
  { name: "√x on [0, 4]", f: (x) => Math.sqrt(x), a: 0, b: 4, exact: 16 / 3, frame: [-0.2, 4.4, -0.2, 2.4] },
  { name: "sin x on [0, π]", f: Math.sin, a: 0, b: Math.PI, exact: 2, frame: [-0.2, 3.4, -0.2, 1.3] },
  { name: "1/x on [1, 3]", f: (x) => 1 / x, a: 1, b: 3, exact: Math.log(3), frame: [0.5, 3.3, -0.1, 1.3] },
];

export function AreaRects() {
  const cc = useColor("curve");
  const cr = useColor("rect");
  const ce = useColor("exact");
  const [i, setI] = useState(0);
  const [n, setN] = useState(4);
  const [rule, setRule] = useState<"left" | "right" | "mid">("left");
  const q = AREAS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 400), [q]);
  const S = riemann(q.f, q.a, q.b, n, rule);
  const w = (q.b - q.a) / n;
  usePublish({ f: q.name, n, rule, sum: n2(S, 5), exact: n2(q.exact, 5), err: n2(S - q.exact, 5) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `${rule} sum, n = ${n}`, value: n2(S, 5), color: cr },
            { label: "exact area", value: n2(q.exact, 5), color: ce },
            { label: "error", value: n2(S - q.exact, 5) },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {AREAS.map((a, j) => (
              <Btn key={a.name} active={j === i} onClick={() => setI(j)}>
                {a.name}
              </Btn>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["left", "right", "mid"] as const).map((r) => (
              <Btn key={r} active={r === rule} onClick={() => setRule(r)}>
                {r === "mid" ? "midpoint" : r} endpoints
              </Btn>
            ))}
          </div>
          <Slider label="rectangles n" value={n} min={1} max={100} step={1} onChange={setN} color={cr} />
        </>
      }
    >
      <Stage frame={frame} step={0.5} stepY={q.frame[3] > 3 ? 1 : 0.5} label={`${rule} Riemann sum of ${q.name} with ${n} rectangles: ${n2(S, 4)}`}>
        {Array.from({ length: n }, (_, k) => {
          const x0 = q.a + k * w;
          const hgt = q.f(x0 + w * (rule === "left" ? 0 : rule === "right" ? 1 : 0.5));
          return (
            <rect
              key={k}
              x={frame.X(x0)}
              y={frame.Y(Math.max(0, hgt))}
              width={frame.X(x0 + w) - frame.X(x0)}
              height={Math.abs(frame.Y(0) - frame.Y(hgt))}
              fill={cr}
              opacity={0.3}
              stroke={cr}
              strokeWidth={n > 40 ? 0 : 1}
            />
          );
        })}
        <Plot f={(x) => (x < q.a - 1e-9 && q.name.startsWith("1/x") ? NaN : q.f(x))} from={q.name.startsWith("√") ? 0 : q.frame[0]} color={cc} width={3} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Add up thin rectangles. Each approximation over- or under-shoots, but as n → ∞ every rule converges to the same number: the area. That limit is the definite integral (chapter 5).
      </div>
    </Panel>
  );
}

/* ================= 2.2 / 2.4 Probing a limit from both sides ================= */

export const PROBES: { name: string; f: (x: number) => number; a: number; left: number; right: number; fa: number; frame: [number, number, number, number]; note: string }[] = [
  { name: "sin x / x at 0", f: (x) => (x === 0 ? NaN : Math.sin(x) / x), a: 0, left: 1, right: 1, fa: NaN, frame: [-6, 6, -0.5, 1.4], note: "removable: limit 1, but f(0) undefined" },
  { name: "(x² − 1)/(x − 1) at 1", f: (x) => (x === 1 ? NaN : (x * x - 1) / (x - 1)), a: 1, left: 2, right: 2, fa: NaN, frame: [-2, 4, -1, 5], note: "removable hole at (1, 2)" },
  { name: "|x|/x at 0", f: (x) => (x === 0 ? NaN : Math.abs(x) / x), a: 0, left: -1, right: 1, fa: NaN, frame: [-3, 3, -2, 2], note: "jump: one-sided limits differ" },
  { name: "1/x² at 0", f: (x) => 1 / (x * x), a: 0, left: Infinity, right: Infinity, fa: NaN, frame: [-3, 3, -1, 10], note: "infinite: vertical asymptote" },
  { name: "sin(1/x) at 0", f: (x) => Math.sin(1 / x), a: 0, left: NaN, right: NaN, fa: NaN, frame: [-0.5, 0.5, -1.5, 1.5], note: "oscillates: no limit" },
  { name: "x² + 1 at 2", f: (x) => x * x + 1, a: 2, left: 5, right: 5, fa: 5, frame: [-1, 4, -1, 12], note: "continuous: limit = f(2)" },
];

export function LimitProbe() {
  const cc = useColor("curve");
  const cl = useColor("left");
  const cr = useColor("right");
  const [i, setI] = useState(0);
  const [k, setK] = useState(1); // distance exponent: h = 10^−k
  const p = PROBES[i];
  const h = 10 ** -k;
  const frame = useMemo(() => makeFrame(...p.frame, 560, 400), [p]);
  const lim = p.left === p.right && !Number.isNaN(p.left) ? show(p.left) : "does not exist";
  const cont = Number.isFinite(p.fa) && p.fa === p.left && p.left === p.right;
  const rows = [1, 2, 3, 4, 5].map((e) => 10 ** -e);
  usePublish({ f: p.name, h: h.toExponential(0), fl: show(p.f(p.a - h)), fr: show(p.f(p.a + h)), lim, left: show(p.left), right: show(p.right), cont: cont ? "continuous" : "not continuous", note: p.note });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: `f(${p.a} − ${h})`, value: show(p.f(p.a - h), 6), color: cl },
            { label: `f(${p.a} + ${h})`, value: show(p.f(p.a + h), 6), color: cr },
            { label: "limit", value: lim, color: cc },
            { label: `f(${p.a})`, value: show(p.fa), },
            { label: "verdict", value: p.note },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {PROBES.map((q, j) => (
              <Btn key={q.name} active={j === i} onClick={() => setI(j)}>
                {q.name}
              </Btn>
            ))}
          </div>
          <Slider label="closeness: h = 10^−k" value={k} min={0} max={5} step={1} onChange={setK} format={(v) => `h = ${10 ** -v}`} />
          <table className="w-full font-mono text-[0.75rem] tabular-nums">
            <thead>
              <tr className={dim}>
                <th className="text-left font-normal">h</th>
                <th className="font-normal" style={{ color: cl }}>
                  f(a − h)
                </th>
                <th className="font-normal" style={{ color: cr }}>
                  f(a + h)
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r}>
                  <td>{r}</td>
                  <td className="text-center">{show(p.f(p.a - r), 5)}</td>
                  <td className="text-center">{show(p.f(p.a + r), 5)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      }
    >
      <Stage frame={frame} step={(p.frame[1] - p.frame[0]) / 12 > 0.5 ? 1 : 0.1} stepY={p.frame[3] > 6 ? 2 : 0.5} label={`Limit of ${p.name}: ${lim}`}>
        <Seg x1={p.a} y1={p.frame[2]} x2={p.a} y2={p.frame[3]} color="var(--lab-dim)" width={1} dash="3 4" />
        <Plot f={(x) => (Math.abs(x - p.a) < 1e-6 ? NaN : p.f(x))} color={cc} width={2.5} />
        {Number.isFinite(p.left) && p.left === p.right && !Number.isFinite(p.fa) && (
          <circle cx={frame.X(p.a)} cy={frame.Y(p.left)} r={6} stroke={cc} strokeWidth={2.5} style={{ fill: "var(--lab-paper)" }} />
        )}
        {[
          [p.a - h, cl],
          [p.a + h, cr],
        ].map(([x, col]) => {
          const y = p.f(x as number);
          return Number.isFinite(y) && y > p.frame[2] && y < p.frame[3] ? <circle key={String(col)} cx={frame.X(x as number)} cy={frame.Y(y)} r={6} fill={col as string} /> : null;
        })}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Move h toward 0 and read the table. The limit is about what f approaches near a, never about f(a) itself. If the left and right values head to different places (or nowhere), there is no limit.
      </div>
    </Panel>
  );
}

/* ================= 2.3 The squeeze theorem ================= */

export function Squeeze() {
  const cf = useColor("f");
  const cb = useColor("bound");
  const [zoom, setZoom] = useState(1);
  const frame = useMemo(() => makeFrame(-zoom, zoom, -zoom * zoom * 1.2, zoom * zoom * 1.2, 560, 420), [zoom]);
  const f = (x: number) => (x === 0 ? 0 : x * x * Math.sin(1 / x));
  usePublish({ zoom: n2(zoom, 3), bound: n2(zoom * zoom, 6) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "trapped between", value: `−x² ≤ x² sin(1/x) ≤ x²`, color: cb },
            { label: `at the window edge x = ${n2(zoom, 3)}, the gap is`, value: `±${n2(zoom * zoom, 6)}`, color: cb },
            { label: "so as x → 0", value: "x² sin(1/x) → 0", color: cf },
          ]}
        />
      }
      controls={<Slider label="zoom in: window ±" value={zoom} min={0.02} max={1} step={0.01} onChange={setZoom} />}
    >
      <Stage frame={frame} step={zoom / 4} stepY={(zoom * zoom) / 2} label="x² sin(1/x) squeezed between ±x²">
        <Plot f={(x) => x * x} color={cb} width={2} dash="6 5" />
        <Plot f={(x) => -x * x} color={cb} width={2} dash="6 5" />
        <Plot f={f} color={cf} width={2} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        sin(1/x) wiggles infinitely often near 0 and has no limit. But multiplied by x², it is pinned between −x² and x², which both go to 0. Zoom in: the bounds close like jaws.
      </div>
    </Panel>
  );
}

/* ================= 2.5 Epsilon and delta ================= */

const EPS_FNS: { name: string; f: (x: number) => number; a: number; L: number; frame: [number, number, number, number] }[] = [
  { name: "3x − 1 → 5 at x = 2", f: (x) => 3 * x - 1, a: 2, L: 5, frame: [0, 4, 0, 10] },
  { name: "x² → 9 at x = 3", f: (x) => x * x, a: 3, L: 9, frame: [1, 5, 0, 18] },
  { name: "√x → 2 at x = 4", f: (x) => Math.sqrt(Math.max(0, x)), a: 4, L: 2, frame: [0, 8, 0, 3.2] },
];

export function EpsilonDelta() {
  const cf = useColor("curve");
  const ce = useColor("eps");
  const cd = useColor("delta");
  const [i, setI] = useState(0);
  const [eps, setEps] = useState(0.6);
  const [del, setDel] = useState(0.4);
  const q = EPS_FNS[i];
  const frame = useMemo(() => makeFrame(...q.frame, 560, 420), [q]);
  const best = largestDelta(q.f, q.a, q.L, eps);
  const ok = del <= best + 1e-9;
  usePublish({ f: q.name, eps: n2(eps, 3), del: n2(del, 3), best: n2(best, 3), ok: ok ? "works" : "fails" });
  // Where the graph leaves the ε-band within the δ-window, shade it.
  const bad: number[] = [];
  for (let k = 0; k <= 120; k++) {
    const x = q.a - del + (2 * del * k) / 120;
    if (Math.abs(x - q.a) > 1e-9 && Math.abs(q.f(x) - q.L) >= eps) bad.push(x);
  }

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "ε (output tolerance)", value: n2(eps, 3), color: ce },
            { label: "your δ (input window)", value: n2(del, 3), color: cd },
            { label: "largest δ that works", value: n2(best, 3), color: cd },
            { label: "verdict", value: ok ? "δ works: the graph stays in the ε-band" : "too wide: part of the graph escapes", color: ok ? ce : undefined },
          ]}
        />
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            {EPS_FNS.map((e, j) => (
              <Btn key={e.name} active={j === i} onClick={() => setI(j)}>
                {e.name}
              </Btn>
            ))}
          </div>
          <Slider label="ε" value={eps} min={0.05} max={2} step={0.05} onChange={setEps} color={ce} />
          <Slider label="δ" value={del} min={0.01} max={1.5} step={0.01} onChange={setDel} color={cd} />
          <Btn onClick={() => setDel(Math.floor(best * 100) / 100)}>set δ to the largest that works</Btn>
        </>
      }
    >
      <Stage frame={frame} step={q.frame[1] > 6 ? 1 : 0.5} stepY={q.frame[3] > 10 ? 2 : q.frame[3] > 5 ? 1 : 0.5} label={`Epsilon-delta for ${q.name}`}>
        <rect x={frame.X(q.frame[0])} y={frame.Y(q.L + eps)} width={frame.X(q.frame[1]) - frame.X(q.frame[0])} height={frame.Y(q.L - eps) - frame.Y(q.L + eps)} fill={ce} opacity={0.14} />
        <rect x={frame.X(q.a - del)} y={frame.Y(q.frame[3])} width={frame.X(q.a + del) - frame.X(q.a - del)} height={frame.Y(q.frame[2]) - frame.Y(q.frame[3])} fill={cd} opacity={0.12} />
        <Plot f={q.f} color={cf} width={3} />
        {bad.map((x) => (
          <circle key={x} cx={frame.X(x)} cy={frame.Y(q.f(x))} r={2.5} fill="var(--lab-ink)" />
        ))}
        <circle cx={frame.X(q.a)} cy={frame.Y(q.L)} r={5} fill={cf} />
        <Label x={q.frame[0]} y={q.L + eps} dy={-6} anchor="start" color={ce}>
          {"  "}L + ε
        </Label>
        <Label x={q.frame[0]} y={q.L - eps} dy={14} anchor="start" color={ce}>
          {"  "}L − ε
        </Label>
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        &quot;lim f(x) = L&quot; means: whatever ε you name (the horizontal band), some δ (the vertical band) keeps the graph inside the ε-band. Black dots mark points that escape.
      </div>
    </Panel>
  );
}
