import { useEffect, useState } from "react";
import { isPrime, primeFactors } from "@shared/math/engine";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/* ---------- Radians: how many radii fit along the arc ---------- */

const frameR = makeFrame(-2.2, 2.2, -2.2, 2.2, 460, 460, 16);

export function RadianWrap() {
  const cr = useColor("radius");
  const ca = useColor("arc");
  const w = useEmphasis();
  const [theta, setTheta] = useState(1);
  const [r, setR] = useState(1.5);
  const deg = (theta * 180) / Math.PI;
  usePublish({ theta: +theta.toFixed(2), deg: +deg.toFixed(1), arc: +(r * theta).toFixed(2), r });

  const arc = (from: number, to: number, rad: number) => {
    const steps = Math.max(2, Math.ceil(((to - from) / (2 * Math.PI)) * 120));
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = from + ((to - from) * i) / steps;
      d += `${i ? "L" : "M"}${frameR.X(rad * Math.cos(t))} ${frameR.Y(rad * Math.sin(t))}`;
    }
    return d;
  };

  return (
    <Panel
      controls={
        <>
          <Slider label="angle θ (radians)" value={theta} min={0} max={2 * Math.PI} step={0.01} onChange={setTheta} color={ca} />
          <Slider label="radius r" value={r} min={0.6} max={2} step={0.05} onChange={setR} color={cr} />
          <div className="flex flex-wrap gap-2">
            {[
              ["1 rad", 1],
              ["π/2", Math.PI / 2],
              ["π", Math.PI],
              ["2π", 2 * Math.PI],
            ].map(([l, v]) => (
              <Btn key={l} onClick={() => setTheta(v as number)} active={Math.abs(theta - (v as number)) < 0.005}>
                {l}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "θ in radians", value: n2(theta), color: ca },
            { label: "θ in degrees", value: `${n2(deg, 1)}°` },
            { label: "arc length", value: n2(r * theta), color: ca },
            { label: "arc ÷ radius", value: n2(theta) },
          ]}
        />
      }
    >
      <Stage frame={frameR} grid={false} axes={false} label="A circle with an arc measured in radius lengths">
        <circle cx={frameR.X(0)} cy={frameR.Y(0)} r={frameR.X(r) - frameR.X(0)} fill="none" stroke={MUTED} strokeWidth={1.5} />
        {/* one-radius marks around the circle */}
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <g key={k}>
            <circle cx={frameR.X(r * Math.cos(k))} cy={frameR.Y(r * Math.sin(k))} r={3} fill={INK} />
            <Label x={(r + 0.22) * Math.cos(k)} y={(r + 0.22) * Math.sin(k)} dy={4} size={11} color={MUTED}>
              {k}r
            </Label>
          </g>
        ))}
        <path d={arc(0, theta, r)} fill="none" stroke={ca} strokeWidth={w("arc", 6)} strokeLinecap="round" />
        <path d={arc(0, theta, 0.32)} fill="none" stroke={INK} strokeWidth={1.5} />
        <Seg x1={0} y1={0} x2={r} y2={0} color={cr} width={w("radius", 3)} />
        <Seg x1={0} y1={0} x2={r * Math.cos(theta)} y2={r * Math.sin(theta)} color={cr} width={w("radius", 3)} />
        <Label x={r / 2} y={0} dy={16} color={cr}>
          r
        </Label>
        <Label x={0.5 * Math.cos(theta / 2)} y={0.5 * Math.sin(theta / 2)} dy={4} size={13}>
          θ
        </Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Counterexamples: a pattern that holds for 40 steps, then breaks ---------- */

export function PrimePattern() {
  const cp = useColor("prime");
  const cc = useColor("composite");
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(false);
  const val = n * n + n + 41;
  const prime = isPrime(val);
  usePublish({ n, value: val, verdict: prime ? "prime" : `composite (${primeFactors(val).join(" × ")})` });

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setN((k) => {
        if (k >= 45) {
          setPlaying(false);
          return k;
        }
        return k + 1;
      });
    }, 160);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <Panel
      controls={
        <>
          <Slider label="n" value={n} min={0} max={45} step={1} onChange={setN} />
          <div className="flex gap-2">
            <Btn onClick={() => setPlaying((p) => !p)} active={playing}>
              {playing ? "Pause" : "Run through n"}
            </Btn>
            <Btn onClick={() => setN(0)}>Reset</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "n", value: n },
            { label: "n² + n + 41", value: val },
            { label: "verdict", value: prime ? "prime" : primeFactors(val).join(" × "), color: prime ? cp : cc },
          ]}
        />
      }
    >
      <div className="grid grid-cols-8 gap-1 bg-[#fbfaf5] p-3 sm:grid-cols-12" role="img" aria-label="n squared plus n plus 41 for n from 0 to 45, coloured prime or composite">
        {Array.from({ length: 46 }, (_, k) => {
          const v = k * k + k + 41;
          const p = isPrime(v);
          const shown = k <= n;
          return (
            <button
              type="button"
              key={k}
              onClick={() => setN(k)}
              className={`flex aspect-square flex-col items-center justify-center border text-[0.62rem] leading-tight transition-all ${k === n ? "scale-110 shadow-md" : ""}`}
              style={{
                borderColor: shown ? (p ? cp : cc) : "#d8d4c8",
                background: shown ? (p ? `${cp}1f` : cc) : "transparent",
                color: shown && !p ? "#fff" : INK,
              }}
              aria-label={`n = ${k}`}
            >
              <span className="font-mono text-[0.58rem] opacity-60">{k}</span>
              <span className="font-mono">{shown ? v : "?"}</span>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}

/* ---------- Induction: odd numbers build squares ---------- */

const frameO = makeFrame(0, 10, 0, 10, 420, 420, 14);

export function OddSquares() {
  const cnew = useColor("step");
  const cold = useColor("before");
  const [n, setN] = useState(4);
  usePublish({ n, sum: n * n, odd: 2 * n - 1, prev: (n - 1) * (n - 1) });
  const cell = frameO.X(1) - frameO.X(0);
  return (
    <Panel
      controls={<Slider label="n (layers)" value={n} min={1} max={10} step={1} onChange={setN} color={cnew} />}
      readout={
        <Readout
          items={[
            { label: "sum", value: Array.from({ length: n }, (_, k) => 2 * k + 1).join(" + ") },
            { label: "square", value: `${n} × ${n} = ${n * n}` },
            { label: "new layer", value: `2·${n} − 1 = ${2 * n - 1}`, color: cnew },
          ]}
        />
      }
    >
      <Stage frame={frameO} grid={false} axes={false} label="Odd numbers stacked as L-shapes forming a square">
        {Array.from({ length: n }, (_, k) =>
          Array.from({ length: 2 * k + 1 }, (_, j) => {
            // L-shaped layer k: cells (k, 0..k) and (0..k-1, k)
            const [cx, cy] = j <= k ? [k, j] : [j - k - 1, k];
            const isNew = k === n - 1;
            return (
              <rect
                key={`${k}-${j}`}
                x={frameO.X(cx) + 1}
                y={frameO.Y(cy + 1) + 1}
                width={cell - 2}
                height={cell - 2}
                fill={isNew ? cnew : cold}
                opacity={isNew ? 0.9 : 0.25 + (0.35 * k) / Math.max(1, n - 1)}
              />
            );
          })
        )}
        <rect x={frameO.X(0)} y={frameO.Y(n)} width={cell * n} height={cell * n} fill="none" stroke={INK} strokeWidth={2} />
      </Stage>
    </Panel>
  );
}
