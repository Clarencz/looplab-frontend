import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/** A cyclist's distance from home (km) after t hours: speeds up, coasts, speeds up. */
const ride = (t: number) => 0.12 * t ** 3 - 1.1 * t ** 2 + 3.6 * t;
const rideSpeed = (t: number) => 0.36 * t ** 2 - 2.2 * t + 3.6;

/* ---------- Average rate of change ---------- */

const frameAR = makeFrame(0, 7, 0, 13, 560, 400);

export function CurveSecant() {
  const crun = useColor("run");
  const crise = useColor("rise");
  const crate = useColor("rate");
  const w = useEmphasis();
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(4);
  const run = b - a;
  const rise = ride(b) - ride(a);
  const rate = rise / run;
  usePublish({ a: +a.toFixed(2), b: +b.toFixed(2), run: +run.toFixed(2), rise: +rise.toFixed(2), rate: +rate.toFixed(2) });
  const onCurve = (x: number): [number, number] => [x, ride(x)];
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "time passed", value: `${n2(run)} h`, color: crun },
            { label: "distance gained", value: `${n2(rise)} km`, color: crise },
            { label: "average speed", value: `${n2(rate)} km/h`, color: crate },
          ]}
        />
      }
      controls={<p className="text-sm text-[#4d5047]">Drag the two points along the ride. The straight line through them is the steady pace that would cover the same ground in the same time.</p>}
    >
      <Stage frame={frameAR} label="Distance from home over time, with a straight line between two moments">
        <Plot f={ride} color={INK} width={3} />
        {Math.abs(run) > 0.01 && <Plot f={(x) => ride(a) + rate * (x - a)} color={crate} width={w("rate", 2)} dash="6 4" />}
        <Seg x1={a} y1={ride(a)} x2={b} y2={ride(a)} color={crun} width={w("run", 3)} />
        <Seg x1={b} y1={ride(a)} x2={b} y2={ride(b)} color={crise} width={w("rise", 3)} />
        <Handle x={a} y={ride(a)} label="first moment" onMove={(x) => setA(x)} constrain={onCurve} />
        <Handle x={b} y={ride(b)} label="second moment" onMove={(x) => setB(x)} constrain={onCurve} />
        <Label x={6.9} y={0.4} anchor="end" color={MUTED} size={11}>
          time (hours)
        </Label>
        <Label x={0.1} y={12.4} anchor="start" color={MUTED} size={11}>
          distance (km)
        </Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Limits: zoom in and the curve turns into a line ---------- */

const frameZfull = makeFrame(0, 7, 0, 13, 360, 300, 22);

export function ZoomLens() {
  const crate = useColor("rate");
  const ch = useColor("gap");
  const [a, setA] = useState(2);
  const [logh, setLogh] = useState(0.3); // h = 10^logh
  const h = 10 ** logh;
  const slope = (ride(a + h) - ride(a)) / h;
  usePublish({ h: +h.toPrecision(3), slope: +slope.toFixed(4), a });
  // Zoomed window: width 3h around a, same aspect as the slope near a.
  const half = Math.max(1.5 * h, 0.0008);
  const ya = ride(a);
  const span = half * Math.max(1.2, Math.abs(rideSpeed(a)) + 0.6);
  const frameZ = makeFrame(a - half, a + half, ya - span, ya + span, 360, 300, 22);

  return (
    <Panel
      controls={
        <>
          <Slider label="moment t" value={a} min={0.5} max={6} step={0.1} onChange={setA} />
          <Slider label="gap h" value={logh} min={-3} max={0.5} step={0.01} onChange={setLogh} color={ch} format={() => h.toPrecision(3)} />
          <div className="flex flex-wrap gap-2">
            {[0.5, -1, -2, -3].map((v) => (
              <Btn key={v} onClick={() => setLogh(v)} active={Math.abs(logh - v) < 0.005}>
                h = {(10 ** v).toPrecision(2)}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "gap h", value: `${h.toPrecision(3)} h`, color: ch },
            { label: "average speed over the gap", value: `${slope.toFixed(4)} km/h`, color: crate },
          ]}
        />
      }
    >
      <div className="grid gap-px bg-[#191b17]/10 sm:grid-cols-2">
        <div>
          <div className="bg-[#f4f1e8] px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#6b6e64]">Whole ride</div>
          <Stage frame={frameZfull} step={1} stepY={2} label="The whole curve with the zoom window marked">
            <Plot f={ride} color={INK} width={2.5} />
            <rect
              x={frameZfull.X(a - half)}
              y={frameZfull.Y(ya + span)}
              width={Math.max(3, frameZfull.X(a + half) - frameZfull.X(a - half))}
              height={Math.max(3, frameZfull.Y(ya - span) - frameZfull.Y(ya + span))}
              fill="none"
              stroke={ch}
              strokeWidth={1.5}
            />
            <circle cx={frameZfull.X(a)} cy={frameZfull.Y(ya)} r={4} fill={INK} />
          </Stage>
        </div>
        <div>
          <div className="bg-[#f4f1e8] px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#6b6e64]">
            Through the lens (×{n2(7 / (2 * half), 0)})
          </div>
          <Stage frame={frameZ} grid={false} axes={false} label="Zoomed view of the curve near the chosen moment">
            <Plot f={ride} color={INK} width={3} />
            <Plot f={(x) => ya + slope * (x - a)} color={crate} width={2} dash="6 4" />
            <circle cx={frameZ.X(a)} cy={frameZ.Y(ya)} r={5} fill={INK} />
            <circle cx={frameZ.X(a + h)} cy={frameZ.Y(ride(a + h))} r={5} fill={ch} />
          </Stage>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- Optimisation: fold a box from a sheet ---------- */

const S = 12;
const vol = (x: number) => x * (S - 2 * x) ** 2;
const frameV = makeFrame(0, 6, 0, 140, 400, 320, 30);

export function BoxFold() {
  const cx = useColor("cut");
  const cv = useColor("volume");
  const cs = useColor("slope");
  const [x, setX] = useState(1);
  const v = vol(x);
  const dv = (S - 2 * x) * (S - 6 * x);
  usePublish({ x: +x.toFixed(2), V: +v.toFixed(1), dV: +dv.toFixed(1), base: +(S - 2 * x).toFixed(2) });
  const px = 200 / S; // sheet drawing scale
  return (
    <Panel
      controls={<Slider label="cut size x (cm)" value={x} min={0} max={6} step={0.05} onChange={setX} color={cx} />}
      readout={
        <Readout
          items={[
            { label: "box", value: `${n2(S - 2 * x)} × ${n2(S - 2 * x)} × ${n2(x)}` },
            { label: "volume", value: `${n2(v, 1)} cm³`, color: cv },
            { label: "slope of V here", value: n2(dv, 1), color: cs },
          ]}
        />
      }
    >
      <div className="grid gap-px bg-[#191b17]/10 sm:grid-cols-[0.8fr_1.2fr]">
        <svg viewBox="0 0 240 240" className="h-auto w-full bg-[#fbfaf5]" role="img" aria-label="A 12 cm square sheet with squares cut from each corner">
          <g transform="translate(20 20)">
            <rect width={200} height={200} fill="#e9e5d8" stroke={INK} />
            {[
              [0, 0],
              [200 - x * px, 0],
              [0, 200 - x * px],
              [200 - x * px, 200 - x * px],
            ].map(([a, b], i) => (
              <rect key={i} x={a} y={b} width={x * px} height={x * px} fill="#fbfaf5" stroke={cx} strokeWidth={2} />
            ))}
            <rect x={x * px} y={x * px} width={Math.max(0, 200 - 2 * x * px)} height={Math.max(0, 200 - 2 * x * px)} fill="none" stroke={INK} strokeDasharray="4 3" />
            <text x={100} y={100} textAnchor="middle" fontSize={11} fill={INK} fontFamily="Space Grotesk">
              base
            </text>
            <text x={(x * px) / 2} y={(x * px) / 2 + 4} textAnchor="middle" fontSize={10} fill={cx} fontFamily="Space Grotesk">
              {x > 0.6 ? "x" : ""}
            </text>
          </g>
        </svg>
        <Stage frame={frameV} step={1} stepY={20} label="Volume of the box for each cut size">
          <Plot f={vol} color={cv} width={3} />
          <Plot f={(t) => v + dv * (t - x)} color={cs} width={1.5} dash="5 4" from={Math.max(0, x - 0.8)} to={Math.min(6, x + 0.8)} />
          <Seg x1={x} y1={0} x2={x} y2={v} color={cx} dash="3 3" />
          <Handle x={x} y={v} color={cv} label="cut size on the volume curve" onMove={(t) => setX(Math.round(t * 20) / 20)} constrain={(t) => [t, vol(t)]} />
        </Stage>
      </div>
    </Panel>
  );
}

/* ---------- Area: rectangles that add up to a curve ---------- */

const g = (x: number) => 0.25 * x * x + 0.5;
const EXACT = 64 / 12 + 2; // ∫0^4 (x²/4 + 1/2) dx
const frameA = makeFrame(0, 4.4, 0, 5, 560, 380);

export function AreaSum() {
  const cr = useColor("rects");
  const ce = useColor("exact");
  const [n, setN] = useState(4);
  const [rule, setRule] = useState<"left" | "mid" | "right">("left");
  const dx = 4 / n;
  const sample = (i: number) => (rule === "left" ? i * dx : rule === "right" ? (i + 1) * dx : (i + 0.5) * dx);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += g(sample(i)) * dx;
  usePublish({ n, approx: +sum.toFixed(4), exact: +EXACT.toFixed(4), error: +(sum - EXACT).toFixed(4) });
  return (
    <Panel
      controls={
        <>
          <Slider label="rectangles n" value={n} min={1} max={64} step={1} onChange={setN} color={cr} />
          <div className="flex gap-2">
            {(["left", "mid", "right"] as const).map((r) => (
              <Btn key={r} onClick={() => setRule(r)} active={rule === r}>
                {r}
              </Btn>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "rectangles", value: n4(sum), color: cr },
            { label: "true area", value: n4(EXACT), color: ce },
            { label: "error", value: n4(sum - EXACT) },
          ]}
        />
      }
    >
      <Stage frame={frameA} step={1} label="Area under a curve approximated by rectangles">
        {Array.from({ length: n }, (_, i) => {
          const h = g(sample(i));
          return (
            <rect
              key={i}
              x={frameA.X(i * dx)}
              y={frameA.Y(h)}
              width={frameA.X(dx) - frameA.X(0)}
              height={frameA.Y(0) - frameA.Y(h)}
              fill={cr}
              fillOpacity={0.22}
              stroke={cr}
              strokeWidth={n > 40 ? 0.5 : 1}
            />
          );
        })}
        <Plot f={g} color={ce} width={3} from={0} to={4.3} />
        <Seg x1={4} y1={0} x2={4} y2={g(4)} color={MUTED} dash="3 3" />
      </Stage>
    </Panel>
  );
}

const n4 = (v: number) => v.toFixed(4).replace("-", "−");
