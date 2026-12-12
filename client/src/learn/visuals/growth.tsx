import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/** A tidy grid step for an axis that runs up to `span`. */
export function niceStep(span: number, ticks = 6): number {
  const raw = span / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const m = raw / mag;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * mag;
}

/* ---------- Quadratics: drag the turning point, watch the roots ---------- */

const frameQ = makeFrame(-6, 6, -6, 8, 560, 440);

export function ParabolaShape() {
  const cv = useColor("vertex");
  const cr = useColor("roots");
  const cs = useColor("shape");
  const w = useEmphasis();
  const [a, setA] = useState(-0.5);
  const [h, setH] = useState(1);
  const [k, setK] = useState(4.5);
  const f = (x: number) => a * (x - h) ** 2 + k;
  // the same parabola in standard form y = ax² + bx + c
  const b = -2 * a * h;
  const c = a * h * h + k;
  const disc = b * b - 4 * a * c; // works out to −4ak
  let roots: number[] = [];
  if (a !== 0) {
    if (Math.abs(disc) < 1e-9) roots = [h];
    else if (disc > 0) {
      const s = Math.sqrt(-k / a);
      roots = [h - s, h + s];
    }
  }
  const rootText = a === 0 ? "not a parabola" : roots.length === 0 ? "none" : roots.length === 1 ? `one, at x = ${n2(h)}` : `${n2(roots[0])} and ${n2(roots[1])}`;
  usePublish({ a, h, k, b: n2(b), c: n2(c), disc: n2(disc), roots: rootText, count: roots.length, opens: a > 0 ? "upward" : a < 0 ? "downward" : "flat" });

  return (
    <Panel
      controls={
        <>
          <Slider label="shape a" value={a} min={-2} max={2} step={0.25} onChange={setA} color={cs} />
          <Slider label="turning point across h" value={h} min={-4} max={4} step={0.5} onChange={setH} color={cv} />
          <Slider label="turning point height k" value={k} min={-5} max={7} step={0.5} onChange={setK} color={cv} />
          <p className="text-sm text-[#4d5047]">Or drag the turning point itself.</p>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "vertex form", value: `y = ${n2(a)}(x ${h < 0 ? "+" : "−"} ${n2(Math.abs(h))})² ${k < 0 ? "−" : "+"} ${n2(Math.abs(k))}` },
            { label: "standard form", value: `y = ${n2(a)}x² ${b < 0 ? "−" : "+"} ${n2(Math.abs(b))}x ${c < 0 ? "−" : "+"} ${n2(Math.abs(c))}` },
            { label: "b² − 4ac", value: n2(disc) },
            { label: "roots", value: rootText, color: cr },
          ]}
        />
      }
    >
      <Stage frame={frameQ} label="A parabola with its turning point and roots">
        <Seg x1={h} y1={frameQ.y0} x2={h} y2={frameQ.y1} color={cv} width={1} dash="4 5" />
        <Plot f={f} color={cs} width={w("shape", 3)} />
        {roots.map((r) => (
          <circle key={r} cx={frameQ.X(r)} cy={frameQ.Y(0)} r={w("roots", 5.5)} fill={cr} />
        ))}
        <Handle
          x={h}
          y={k}
          color={cv}
          label="turning point (vertex)"
          onMove={(x, y) => {
            setH(x);
            setK(y);
          }}
          constrain={(x, y) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]}
          r={w("vertex", 7)}
        />
        <Label x={h} y={k} dy={a <= 0 ? -18 : 26} color={cv}>
          vertex ({n2(h)}, {n2(k)})
        </Label>
        {a === 0 && (
          <Label x={0} y={7} color={MUTED}>
            a = 0: no x² left, so it's a flat line
          </Label>
        )}
      </Stage>
    </Panel>
  );
}

/* ---------- Exponentials: adding vs multiplying, and the log that counts the steps ---------- */

const frameG = makeFrame(0, 10, 0, 100, 560, 400, 32);

export function GrowthRace() {
  const cg = useColor("growth");
  const cl = useColor("linear");
  const clog = useColor("log");
  const w = useEmphasis();
  const [base, setBase] = useState(2);
  const [target, setTarget] = useState(64);
  const exp = (x: number) => base ** x;
  const lin = (x: number) => 1 + (base - 1) * x;
  const steps = Math.log(target) / Math.log(base);
  usePublish({
    base,
    target,
    steps: +steps.toFixed(2),
    exp10: Math.round(base ** 10),
    lin10: +lin(10).toFixed(1),
    step1: +(base - 1).toFixed(2),
  });
  const ints = Array.from({ length: 11 }, (_, i) => i).filter((i) => exp(i) <= frameG.y1);
  return (
    <Panel
      controls={
        <>
          <Slider label="growth factor b (× each step)" value={base} min={1.1} max={3} step={0.05} onChange={setBase} color={cg} />
          <Slider label="target" value={target} min={2} max={100} step={1} onChange={setTarget} color={clog} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "after 10 steps (×b)", value: Math.round(base ** 10).toLocaleString(), color: cg },
            { label: "after 10 steps (+)", value: n2(lin(10), 1), color: cl },
            { label: `steps to reach ${target}`, value: n2(steps), color: clog },
          ]}
        />
      }
    >
      <Stage frame={frameG} step={1} stepY={10} label="Exponential growth racing linear growth">
        <Plot f={lin} color={cl} width={w("linear", 2.5)} from={0} />
        <Plot f={exp} color={cg} width={w("growth", 3)} from={0} />
        {ints.map((i) => (
          <circle key={i} cx={frameG.X(i)} cy={frameG.Y(exp(i))} r={3.5} fill={cg} />
        ))}
        <Seg x1={0} y1={target} x2={Math.min(steps, 10)} y2={target} color={clog} width={w("log", 1.5)} dash="5 4" />
        {steps <= 10 && (
          <>
            <Seg x1={steps} y1={target} x2={steps} y2={0} color={clog} width={w("log", 2)} arrow />
            <Label x={steps} y={0} dy={-8} anchor="start" color={clog}>
              {"  "}log
              <tspan fontSize={9} dy={3}>
                {n2(base)}
              </tspan>
              <tspan dy={-3}>
                ({target}) = {n2(steps)}
              </tspan>
            </Label>
          </>
        )}
        <Label x={9.6} y={Math.min(lin(9.6), 96) + 4} anchor="end" color={cl}>
          add {n2(base - 1)} each step
        </Label>
        {steps > 10 && (
          <Label x={5} y={92} color={MUTED}>
            Reaching {target} takes {n2(steps)} steps: off the chart
          </Label>
        )}
      </Stage>
    </Panel>
  );
}

/* ---------- Sequences & series: the terms, and the running total ---------- */

export function SeriesStack() {
  const ct = useColor("term");
  const cs = useColor("sum");
  const w = useEmphasis();
  const [mode, setMode] = useState<"add" | "multiply">("multiply");
  const [d, setD] = useState(2);
  const [r, setR] = useState(0.5);
  const [n, setN] = useState(6);
  const term = (i: number) => (mode === "add" ? 1 + (i - 1) * d : r ** (i - 1));
  const terms = Array.from({ length: n }, (_, i) => term(i + 1));
  const sums = terms.reduce<number[]>((acc, t) => [...acc, (acc[acc.length - 1] ?? 0) + t], []);
  const S = sums[n - 1];
  const limit = mode === "multiply" && r < 1 ? 1 / (1 - r) : null;
  usePublish({
    n,
    term: +terms[n - 1].toFixed(4),
    sum: +S.toFixed(4),
    limit: limit === null ? "none: it grows forever" : +limit.toFixed(3),
    gap: limit === null ? "—" : +(limit - S).toFixed(4),
    d,
    r,
  });
  const top = Math.max(4, (limit ?? 0) * 1.15, S * 1.12);
  const frame = makeFrame(0, 12.5, 0, top, 560, 380, 32);
  return (
    <Panel
      controls={
        <>
          <div className="flex gap-2">
            <Btn active={mode === "add"} onClick={() => setMode("add")}>
              Add a step
            </Btn>
            <Btn active={mode === "multiply"} onClick={() => setMode("multiply")}>
              Multiply
            </Btn>
          </div>
          {mode === "add" ? (
            <Slider label="common difference d" value={d} min={0} max={3} step={0.5} onChange={setD} color={ct} />
          ) : (
            <Slider label="common ratio r" value={r} min={0.1} max={1.5} step={0.05} onChange={setR} color={ct} />
          )}
          <Slider label="number of terms n" value={n} min={1} max={12} step={1} onChange={setN} color={cs} format={(v) => String(v)} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: `term ${n}`, value: n2(terms[n - 1], 4), color: ct },
            { label: `sum of ${n} terms`, value: n2(S, 4), color: cs },
            { label: "where the sum heads", value: limit === null ? "∞" : n2(limit, 3) },
          ]}
        />
      }
    >
      <Stage frame={frame} step={1} stepY={niceStep(top)} label="Bars for the terms of a sequence, dots for the running total">
        {limit !== null && (
          <>
            <Seg x1={0} y1={limit} x2={12.5} y2={limit} color={INK} width={1.5} dash="6 4" />
            <Label x={12.4} y={limit} dy={-6} anchor="end" color={INK}>
              limit {n2(limit, 3)}
            </Label>
          </>
        )}
        {terms.map((t, i) => (
          <rect
            key={i}
            x={frame.X(i + 1) - 11}
            y={frame.Y(t)}
            width={22}
            height={Math.max(0, frame.Y(0) - frame.Y(t))}
            fill={ct}
            opacity={0.75}
            stroke={ct}
            strokeWidth={w("term", 0) }
          />
        ))}
        <polyline
          points={sums.map((s, i) => `${frame.X(i + 1)},${frame.Y(s)}`).join(" ")}
          fill="none"
          stroke={cs}
          strokeWidth={w("sum", 2)}
        />
        {sums.map((s, i) => (
          <circle key={i} cx={frame.X(i + 1)} cy={frame.Y(s)} r={4.5} fill={cs} />
        ))}
        <Label x={n} y={S} dy={-12} color={cs}>
          {n2(S, 3)}
        </Label>
        <Label x={6.25} y={top} dy={16} color={MUTED} size={11}>
          bars: the terms · dots: the running total
        </Label>
      </Stage>
    </Panel>
  );
}
