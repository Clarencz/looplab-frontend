import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/* ---------- Functions: the graph remembers every input you try ---------- */

const RULES = [
  { id: "double", name: "double it, add 1", f: (x: number) => 2 * x + 1, expr: "2x + 1" },
  { id: "square", name: "square it", f: (x: number) => x * x, expr: "x²" },
  { id: "half", name: "halve it, take 2", f: (x: number) => x / 2 - 2, expr: "x/2 − 2" },
  { id: "abs", name: "distance from 0", f: (x: number) => Math.abs(x), expr: "|x|" },
];

const frameFM = makeFrame(-4, 4, -4, 9, 560, 380);

export function FunctionMachine() {
  const cin = useColor("input");
  const cout = useColor("output");
  const [ruleId, setRuleId] = useState("double");
  const [x, setX] = useState(1);
  const [tried, setTried] = useState<number[]>([1]);
  const [all, setAll] = useState(false);
  const rule = RULES.find((r) => r.id === ruleId)!;
  const y = rule.f(x);
  usePublish({ x: +x.toFixed(2), y: +y.toFixed(2), rule: rule.expr, tried: tried.length });

  const feed = (v: number) => {
    setX(v);
    setTried((t) => (t.some((u) => Math.abs(u - v) < 0.05) ? t : [...t, v]));
  };

  return (
    <Panel
      controls={
        <>
          <Slider label="input x" value={x} min={-3.5} max={3.5} step={0.25} onChange={feed} color={cin} />
          <div className="flex flex-wrap gap-2">
            {RULES.map((r) => (
              <Btn
                key={r.id}
                active={r.id === ruleId}
                onClick={() => {
                  setRuleId(r.id);
                  setTried([x]);
                  setAll(false);
                }}
              >
                {r.name}
              </Btn>
            ))}
          </div>
          <div className="flex gap-2">
            <Btn onClick={() => setAll((a) => !a)} active={all}>
              {all ? "Hide" : "Feed it every"} input
            </Btn>
            <Btn onClick={() => setTried([x])}>Forget</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "in", value: n2(x), color: cin },
            { label: "out", value: n2(y), color: cout },
            { label: "inputs tried", value: tried.length },
          ]}
        />
      }
    >
      <div className="flex items-center justify-center gap-3 border-b border-[#191b17]/10 bg-[#f4f1e8] px-4 py-3 font-mono text-sm">
        <span className="border-2 px-3 py-1.5" style={{ borderColor: cin, color: cin }}>
          {n2(x)}
        </span>
        <span aria-hidden>→</span>
        <span className="border-2 border-dashed border-[#191b17] bg-[#191b17] px-3 py-1.5 text-[#f4f1e8]">f(x) = {rule.expr}</span>
        <span aria-hidden>→</span>
        <span className="border-2 px-3 py-1.5" style={{ borderColor: cout, color: cout }}>
          {n2(y)}
        </span>
      </div>
      <Stage frame={frameFM} label="Graph of the inputs tried and their outputs">
        {all && <Plot f={rule.f} color={INK} width={2} opacity={0.35} />}
        {tried.map((t) => (
          <circle key={t} cx={frameFM.X(t)} cy={frameFM.Y(rule.f(t))} r={4.5} fill={INK} opacity={0.55} />
        ))}
        <Seg x1={x} y1={0} x2={x} y2={y} color={cin} dash="4 4" />
        <Seg x1={0} y1={y} x2={x} y2={y} color={cout} dash="4 4" />
        <Handle x={x} y={y} color={INK} label="input point (drag left or right)" onMove={(nx) => feed(Math.round(nx * 4) / 4)} />
        <Label x={x} y={y} dy={-16}>
          ({n2(x)}, {n2(y)})
        </Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Slope: rise over run, as a number you can feel ---------- */

const frameS = makeFrame(-1, 9, -1, 7, 560, 420);

export function SlopeTriangle() {
  const crun = useColor("run");
  const crise = useColor("rise");
  const cslope = useColor("slope");
  const w = useEmphasis();
  const [p, setP] = useState<[number, number]>([1, 1]);
  const [q, setQ] = useState<[number, number]>([6, 4]);
  const run = q[0] - p[0];
  const rise = q[1] - p[1];
  const slope = run === 0 ? NaN : rise / run;
  usePublish({ run, rise, slope: run === 0 ? "undefined" : +slope.toFixed(3) });
  const snap = (x: number, y: number): [number, number] => [Math.round(x), Math.round(y)];
  const line = (x: number) => p[1] + slope * (x - p[0]);

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "run", value: run, color: crun },
            { label: "rise", value: rise, color: crise },
            { label: "slope", value: run === 0 ? "undefined" : n2(slope, 3), color: cslope },
          ]}
        />
      }
      controls={<p className="text-sm text-[#4d5047]">Drag either point. They snap to whole squares so you can count.</p>}
    >
      <Stage frame={frameS} label="Two points, the line through them, and its rise and run">
        {run !== 0 && <Plot f={line} color={cslope} width={w("slope", 2.5)} />}
        {run !== 0 && (
          <>
            {/* one-step staircase from P: 1 across, slope up */}
            <Seg x1={p[0]} y1={p[1]} x2={p[0] + 1} y2={p[1]} color={crun} width={1.5} dash="3 3" />
            <Seg x1={p[0] + 1} y1={p[1]} x2={p[0] + 1} y2={p[1] + slope} color={crise} width={1.5} dash="3 3" />
          </>
        )}
        <Seg x1={p[0]} y1={p[1]} x2={q[0]} y2={p[1]} color={crun} width={w("run", 4)} />
        <Seg x1={q[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={crise} width={w("rise", 4)} />
        <Label x={(p[0] + q[0]) / 2} y={p[1]} dy={rise >= 0 ? 18 : -10} color={crun}>
          run {run}
        </Label>
        <Label x={q[0]} y={(p[1] + q[1]) / 2} dy={4} anchor={run >= 0 ? "start" : "end"} color={crise}>
          {"  "}rise {rise}{"  "}
        </Label>
        <Handle x={p[0]} y={p[1]} label="point P" onMove={(x, y) => setP([x, y])} constrain={snap} />
        <Handle x={q[0]} y={q[1]} label="point Q" onMove={(x, y) => setQ([x, y])} constrain={snap} />
        <Label x={p[0]} y={p[1]} dy={-16}>P</Label>
        <Label x={q[0]} y={q[1]} dy={-16}>Q</Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Lines: two numbers control every straight line ---------- */

const frameL = makeFrame(-6, 6, -6, 6, 520, 460);

export function LineFamily() {
  const cm = useColor("slope");
  const cb = useColor("intercept");
  const w = useEmphasis();
  const [m, setM] = useState(0.5);
  const [b, setB] = useState(1);
  const xi = m === 0 ? null : -b / m;
  usePublish({ m, b, xint: xi === null ? "none" : +xi.toFixed(2) });
  return (
    <Panel
      controls={
        <>
          <Slider label="slope m" value={m} min={-3} max={3} step={0.25} onChange={setM} color={cm} />
          <Slider label="intercept b" value={b} min={-5} max={5} step={0.5} onChange={setB} color={cb} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "equation", value: `y = ${n2(m)}x ${b < 0 ? "−" : "+"} ${n2(Math.abs(b))}` },
            { label: "crosses y-axis", value: `(0, ${n2(b)})`, color: cb },
            { label: "crosses x-axis", value: xi === null ? "never" : `(${n2(xi)}, 0)` },
          ]}
        />
      }
    >
      <Stage frame={frameL} label="A straight line controlled by slope and intercept">
        <Plot f={(x) => x} color={MUTED} width={1} dash="5 5" />
        <Plot f={(x) => m * x + b} color={cm} width={w("slope", 3)} />
        <Seg x1={0} y1={b} x2={1} y2={b} color={INK} width={1.5} />
        <Seg x1={1} y1={b} x2={1} y2={b + m} color={cm} width={w("slope", 2)} />
        <Label x={1} y={b + m / 2} anchor="start" dy={4} color={cm}>
          {"  "}m = {n2(m)}
        </Label>
        <circle cx={frameL.X(0)} cy={frameL.Y(b)} r={w("intercept", 5)} fill={cb} />
        <Label x={0} y={b} anchor="end" dy={-8} color={cb}>
          b = {n2(b)}{"  "}
        </Label>
      </Stage>
    </Panel>
  );
}
