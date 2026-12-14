/**
 * Instruments for Calculus Volume 1, Chapter 1 (Functions and Graphs).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;

/** First integer x > 1 after which bˣ stays above xᵖ (b > 1, p > 0). */
export function crossover(b: number, p: number): number {
  for (let x = 2; x < 2000; x++) if (x * Math.log(b) > p * Math.log(x)) {
    let ok = true;
    for (let y = x; y < x + 50; y++) if (y * Math.log(b) <= p * Math.log(y)) ok = false;
    if (ok) return x;
  }
  return NaN;
}

/* ================= Power vs exponential: who wins? ================= */

export function PowerRace() {
  const cp = useColor("power");
  const ce = useColor("exp");
  const cx = useColor("cross");
  const [p, setP] = useState(4);
  const [b, setB] = useState(2);
  const [W, setW] = useState(20);
  const X = crossover(b, p);
  // Compare on a log scale so both fit: plot ln(xᵖ) = p ln x and ln(bˣ) = x ln b.
  const yMax = Math.max(W * Math.log(b), p * Math.log(W)) * 1.1;
  const frame = useMemo(() => makeFrame(0, W, 0, yMax, 560, 380), [W, yMax]);
  usePublish({ p, b, cross: Number.isFinite(X) ? X : "beyond 2000", W });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "power", value: `x^${p}`, color: cp },
            { label: "exponential", value: `${b}^x`, color: ce },
            { label: "exponential wins for good from x =", value: Number.isFinite(X) ? X : "beyond 2000", color: cx },
          ]}
        />
      }
      controls={
        <>
          <Slider label="power p in xᵖ" value={p} min={1} max={12} step={1} onChange={setP} color={cp} />
          <Slider label="base b in bˣ" value={b} min={1.1} max={4} step={0.1} onChange={setB} color={ce} />
          <Slider label="window: x up to" value={W} min={5} max={120} step={5} onChange={setW} />
        </>
      }
    >
      <Stage frame={frame} step={W > 60 ? 20 : W > 20 ? 5 : 1} stepY={Math.max(1, Math.round(yMax / 6))} label={`ln of x^${p} and ${b}^x up to x = ${W}`}>
        <Plot f={(x) => (x <= 0 ? NaN : p * Math.log(x))} from={0.05} color={cp} width={3} />
        <Plot f={(x) => x * Math.log(b)} color={ce} width={3} />
        {Number.isFinite(X) && X <= W && (
          <>
            <Seg x1={X} y1={0} x2={X} y2={X * Math.log(b)} color={cx} width={1.4} dash="4 4" />
            <Label x={X} y={X * Math.log(b)} dy={-12} color={cx}>
              x = {X}
            </Label>
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Heights are logarithms (ln of each function) so both fit on screen. The exponential&apos;s log is a straight line; the power&apos;s log only grows like ln x. Any bˣ with b &gt; 1 eventually wins.
      </div>
    </Panel>
  );
}

/* ================= Hyperbolic functions ================= */

const frameHY = makeFrame(-3, 3, -4, 5, 560, 420);

export function Hyperbolic() {
  const cc = useColor("cosh");
  const cs = useColor("sinh");
  const ct = useColor("tanh");
  const [x, setX] = useState(1);
  const [show, setShow] = useState<"all" | "chain">("all");
  const [ch, sh] = [Math.cosh(x), Math.sinh(x)];
  usePublish({ x: n2(x, 2), cosh: n2(ch, 4), sinh: n2(sh, 4), tanh: n2(Math.tanh(x), 4), id: n2(ch * ch - sh * sh, 6) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "cosh x = (eˣ + e⁻ˣ)/2", value: n2(ch, 4), color: cc },
            { label: "sinh x = (eˣ − e⁻ˣ)/2", value: n2(sh, 4), color: cs },
            { label: "tanh x = sinh/cosh", value: n2(Math.tanh(x), 4), color: ct },
            { label: "cosh²x − sinh²x", value: n2(ch * ch - sh * sh, 6) },
          ]}
        />
      }
      controls={
        <>
          <Slider label="x" value={x} min={-2.5} max={2.5} step={0.05} onChange={setX} format={(v) => v.toFixed(2)} />
          <div className="flex flex-wrap gap-1.5">
            <Btn active={show === "all"} onClick={() => setShow("all")}>
              cosh, sinh, tanh
            </Btn>
            <Btn active={show === "chain"} onClick={() => setShow("chain")}>
              hanging chain vs parabola
            </Btn>
          </div>
        </>
      }
    >
      <Stage frame={frameHY} label="Hyperbolic functions">
        {show === "all" ? (
          <>
            <Plot f={(t) => Math.exp(t) / 2} color="var(--lab-dim)" width={1.2} dash="3 4" />
            <Plot f={(t) => Math.exp(-t) / 2} color="var(--lab-dim)" width={1.2} dash="3 4" />
            <Plot f={Math.cosh} color={cc} width={3} />
            <Plot f={Math.sinh} color={cs} width={3} />
            <Plot f={Math.tanh} color={ct} width={2.5} />
            <circle cx={frameHY.X(x)} cy={frameHY.Y(ch)} r={6} fill={cc} />
            <circle cx={frameHY.X(x)} cy={frameHY.Y(sh)} r={6} fill={cs} />
          </>
        ) : (
          <>
            <Plot f={Math.cosh} color={cc} width={3.5} />
            <Plot f={(t) => 1 + (t * t * (Math.cosh(2.5) - 1)) / 6.25} color={cs} width={2} dash="6 5" />
            <Label x={2.4} y={Math.cosh(2.4)} dy={-10} anchor="end" color={cc}>
              chain: cosh x
            </Label>
            <Label x={-2.2} y={4.3} anchor="start" color={cs}>
              parabola through the same ends
            </Label>
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        {show === "all"
          ? "cosh is the average of eˣ and e⁻ˣ (dotted); sinh is half their difference. Like cos² + sin² = 1, they satisfy cosh² − sinh² = 1: they trace a hyperbola instead of a circle."
          : "A chain hanging under its own weight takes the shape of cosh (a catenary), not a parabola: close, but flatter at the bottom and steeper at the ends."}
      </div>
    </Panel>
  );
}
