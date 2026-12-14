/**
 * Instruments for Algebra & Trigonometry, Chapter 7 (The Unit Circle: Sine and Cosine Functions).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const TAU = 2 * Math.PI;
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

/* ---------- pure helpers (tested) ---------- */

/** "5π/6"-style text for a radian measure that is a multiple of π/12, else a decimal. */
export function piText(r: number): string {
  const k = r / (Math.PI / 12);
  if (Math.abs(k - Math.round(k)) > 1e-6) return n2(r, 3);
  let num = Math.round(k);
  let den = 12;
  if (num === 0) return "0";
  const g = (a: number, b: number): number => (b ? g(b, a % b) : Math.abs(a));
  const d = g(num, den);
  num /= d;
  den /= d;
  const top = num === 1 ? "π" : num === -1 ? "−π" : `${n2(num)}π`;
  return den === 1 ? top : `${top}/${den}`;
}

/** Angle in [0, 360). */
export const coterminal = (d: number) => ((d % 360) + 360) % 360;

/** Reference angle (degrees) of any angle. */
export function referenceAngle(d: number): number {
  const a = coterminal(d);
  if (a <= 90) return a;
  if (a <= 180) return 180 - a;
  if (a <= 270) return a - 180;
  return 360 - a;
}

export const quadrant = (d: number) => {
  const a = coterminal(d);
  if (a % 90 === 0) return 0;
  return Math.floor(a / 90) + 1;
};

/* ================= 7.1 Angles: degrees, radians, arcs ================= */

const frameAD = makeFrame(-1.5, 1.5, -1.3, 1.3, 560, 480);

export function AngleDial() {
  const cang = useColor("angle");
  const carc = useColor("arc");
  const cr = useColor("radius");
  const [theta, setTheta] = useState(rad(150));
  const [r, setR] = useState(5);
  const [spin, setSpin] = useState(0);
  const total = theta + spin * TAU;
  const d = deg(total);
  const arc = r * Math.abs(total);
  usePublish({ deg: n2(d, 1), rad: piText(total), radDec: n2(total, 3), cot: n2(coterminal(d), 1), arc: n2(arc, 3), r, turns: spin, q: quadrant(d) || "on an axis" });

  // Arc path from 0 to total (up to a few turns, drawn as a spiral for clarity)
  const pts: string[] = [];
  const steps = Math.max(24, Math.ceil(Math.abs(total) / 0.05));
  for (let i = 0; i <= steps; i++) {
    const t = (total * i) / steps;
    const rr = 0.35 + (0.05 * Math.abs(t)) / TAU;
    pts.push(`${i ? "L" : "M"}${frameAD.X(rr * Math.cos(t)).toFixed(1)} ${frameAD.Y(rr * Math.sin(t)).toFixed(1)}`);
  }

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "degrees", value: `${n2(d, 1)}°`, color: cang },
            { label: "radians", value: `${piText(total)}${piText(total).includes("π") ? ` ≈ ${n2(total, 3)}` : ""}`, color: cang },
            { label: "coterminal in [0°, 360°)", value: `${n2(coterminal(d), 1)}°` },
            { label: `arc length on radius ${r}`, value: n2(arc, 3), color: carc },
          ]}
        />
      }
      controls={
        <>
          <Slider label="extra full turns" value={spin} min={-2} max={2} step={1} onChange={setSpin} color={cang} />
          <Slider label="radius r" value={r} min={1} max={10} step={1} onChange={setR} color={cr} />
          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 90, 135, 180, 270, 300].map((a) => (
              <Btn key={a} active={Math.abs(deg(theta) - a) < 1e-6} onClick={() => setTheta(rad(a))}>
                {a}°
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameAD} grid={false} step={0.5} label={`Angle of ${n2(d, 1)} degrees, ${piText(total)} radians`}>
        <circle cx={frameAD.X(0)} cy={frameAD.Y(0)} r={frameAD.X(1) - frameAD.X(0)} fill="none" style={{ stroke: "var(--lab-line)" }} strokeWidth={1.5} />
        <path d={pts.join("")} fill="none" stroke={cang} strokeWidth={2.5} />
        <path
          d={`M${frameAD.X(Math.cos(theta))} ${frameAD.Y(Math.sin(theta))} A ${frameAD.X(1) - frameAD.X(0)} ${frameAD.X(1) - frameAD.X(0)} 0 ${((theta % TAU) + TAU) % TAU > Math.PI ? 1 : 0} 1 ${frameAD.X(1)} ${frameAD.Y(0)}`}
          fill="none"
          stroke={carc}
          strokeWidth={4}
        />
        <Seg x1={0} y1={0} x2={1} y2={0} color={cr} width={2.5} />
        <Seg x1={0} y1={0} x2={Math.cos(theta)} y2={Math.sin(theta)} color={cr} width={2.5} />
        <Label x={0.5} y={0} dy={16} color={cr}>
          initial side
        </Label>
        <Handle
          x={Math.cos(theta)}
          y={Math.sin(theta)}
          color={cang}
          label="terminal side"
          onMove={(x, y) => {
            const a = Math.atan2(y, x);
            const snapped = Math.round(deg(a < 0 ? a + TAU : a) / 15) * 15;
            setTheta(rad(snapped));
          }}
        />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        One radian is the angle whose arc equals the radius. A full turn is 2π radians = 360°, and arc length is s = rθ (θ in radians).
      </div>
    </Panel>
  );
}

/* ================= 7.2 Right-triangle ratios ================= */

const frameRT = makeFrame(-0.5, 10.5, -0.8, 7.5, 560, 420);

export function RightTriangle() {
  const co = useColor("opp");
  const ca = useColor("adj");
  const ch = useColor("hyp");
  const cth = useColor("theta");
  const [th, setTh] = useState(35);
  const [H, setH] = useState(8);
  const t = rad(th);
  const adj = H * Math.cos(t);
  const opp = H * Math.sin(t);
  const fit = Math.min(1, 10 / adj, 7 / opp);
  const [A, O] = [adj * fit, opp * fit];
  usePublish({ th, comp: 90 - th, opp: n2(opp, 3), adj: n2(adj, 3), hyp: H, sin: n2(Math.sin(t), 4), cos: n2(Math.cos(t), 4), tan: n2(Math.tan(t), 4), cosComp: n2(Math.cos(rad(90 - th)), 4) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "sin θ = opp/hyp", value: n2(Math.sin(t), 4), color: co },
            { label: "cos θ = adj/hyp", value: n2(Math.cos(t), 4), color: ca },
            { label: "tan θ = opp/adj", value: n2(Math.tan(t), 4), color: cth },
            { label: `cos(90° − θ) = cos ${90 - th}°`, value: n2(Math.cos(rad(90 - th)), 4), color: co },
          ]}
        />
      }
      controls={
        <>
          <Slider label="angle θ (degrees)" value={th} min={5} max={85} step={1} onChange={setTh} color={cth} />
          <Slider label="hypotenuse (scale)" value={H} min={2} max={12} step={0.5} onChange={setH} color={ch} />
          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 60].map((a) => (
              <Btn key={a} active={th === a} onClick={() => setTh(a)}>
                {a}°
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameRT} grid={false} axes={false} label={`Right triangle with angle ${th} degrees: opposite ${n2(opp, 2)}, adjacent ${n2(adj, 2)}, hypotenuse ${H}`}>
        <Seg x1={0} y1={0} x2={A} y2={0} color={ca} width={4} />
        <Seg x1={A} y1={0} x2={A} y2={O} color={co} width={4} />
        <Seg x1={0} y1={0} x2={A} y2={O} color={ch} width={4} />
        <rect x={frameRT.X(A) - 14} y={frameRT.Y(0) - 14} width={14} height={14} fill="none" style={{ stroke: "var(--lab-dim)" }} />
        <path
          d={`M${frameRT.X(1.2)} ${frameRT.Y(0)} A ${frameRT.X(1.2) - frameRT.X(0)} ${frameRT.X(1.2) - frameRT.X(0)} 0 0 0 ${frameRT.X(1.2 * Math.cos(t))} ${frameRT.Y(1.2 * Math.sin(t))}`}
          fill="none"
          stroke={cth}
          strokeWidth={2.5}
        />
        <Label x={1.6} y={0.35} color={cth} anchor="start">
          θ = {th}°
        </Label>
        <Label x={A / 2} y={0} dy={20} color={ca}>
          adjacent {n2(adj, 2)}
        </Label>
        <Label x={A} y={O / 2} dy={4} anchor="start" color={co}>
          {"  "}opposite {n2(opp, 2)}
        </Label>
        <Label x={A / 2 - 0.4} y={O / 2 + 0.4} anchor="end" color={ch}>
          hypotenuse {n2(H, 2)}
        </Label>
        <Label x={A - 0.3} y={O - 0.7} anchor="end" color="var(--lab-dim)" size={11}>
          {90 - th}°
        </Label>
        {fit < 1 && <Label x={10} y={7.2} anchor="end" color="var(--lab-dim)" size={11}>{`drawn at ${Math.round(fit * 100)}% scale`}</Label>}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Scale the triangle: every side changes, but the ratios don&apos;t. They depend only on the angle, which is why sin, cos and tan are functions of θ.
      </div>
    </Panel>
  );
}

/* ================= 7.3 The unit circle and the sine wave ================= */

// Equal x and y scales (504 px / 5.9 units ≈ 231 px / 2.7 units), so the circle is round.
const frameUC = makeFrame(-1.3, 4.6, -1.35, 1.35, 560, 287);

export function UnitCircle() {
  const cc = useColor("cos");
  const cs = useColor("sin");
  const cref = useColor("ref");
  const [th, setTh] = useState(150);
  const t = rad(th);
  const [x, y] = [Math.cos(t), Math.sin(t)];
  const ref = referenceAngle(th);
  const q = quadrant(th);
  const W0 = 1.55; // where the unrolled wave starts
  const scale = 2.95 / TAU;
  usePublish({ th, rad: piText(t), cos: n2(x, 4), sin: n2(y, 4), ref, q: q || "axis", signs: `${x >= 0 ? "+" : "−"}, ${y >= 0 ? "+" : "−"}` });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "angle", value: `${th}° = ${piText(t)}` },
            { label: "cos θ (x)", value: n2(x, 4), color: cc },
            { label: "sin θ (y)", value: n2(y, 4), color: cs },
            { label: "reference angle", value: `${ref}°`, color: cref },
          ]}
        />
      }
      controls={
        <>
          <Slider label="θ (degrees)" value={th} min={0} max={360} step={5} onChange={setTh} />
          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330].map((a) => (
              <Btn key={a} active={th === a} onClick={() => setTh(a)}>
                {a}°
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameUC} grid={false} axes={false} label={`Unit circle at ${th} degrees: cos ${n2(x, 3)}, sin ${n2(y, 3)}`}>
        <line x1={frameUC.X(-1.3)} x2={frameUC.X(1.3)} y1={frameUC.Y(0)} y2={frameUC.Y(0)} style={{ stroke: "var(--lab-dim)" }} />
        <line x1={frameUC.X(0)} x2={frameUC.X(0)} y1={frameUC.Y(-1.3)} y2={frameUC.Y(1.3)} style={{ stroke: "var(--lab-dim)" }} />
        <circle cx={frameUC.X(0)} cy={frameUC.Y(0)} r={frameUC.X(1) - frameUC.X(0)} fill="none" style={{ stroke: "var(--lab-line)" }} strokeWidth={1.5} />
        {/* reference angle wedge, measured from the nearest x-axis */}
        {q > 0 && (
          <Seg x1={0} y1={0} x2={x >= 0 ? 0.45 : -0.45} y2={0} color={cref} width={5} />
        )}
        <Seg x1={0} y1={0} x2={x} y2={y} color="var(--lab-ink)" width={2} />
        <Seg x1={0} y1={0} x2={x} y2={0} color={cc} width={4} />
        <Seg x1={x} y1={0} x2={x} y2={y} color={cs} width={4} />
        <circle cx={frameUC.X(x)} cy={frameUC.Y(y)} r={6} fill="var(--lab-ink)" />
        <Label x={x} y={y} dy={y >= 0 ? -12 : 22} color="var(--lab-ink)" size={11}>
          ({n2(x, 3)}, {n2(y, 3)})
        </Label>
        {/* unrolled sine wave */}
        <line x1={frameUC.X(W0)} x2={frameUC.X(W0 + 3)} y1={frameUC.Y(0)} y2={frameUC.Y(0)} style={{ stroke: "var(--lab-dim)" }} />
        <Plot f={(u) => (u < W0 ? NaN : Math.sin((u - W0) / scale))} from={W0} to={W0 + 2.95} color={cs} width={2.5} />
        <Plot f={(u) => (u < W0 ? NaN : Math.cos((u - W0) / scale))} from={W0} to={W0 + 2.95} color={cc} width={1.6} dash="5 5" />
        <Seg x1={x} y1={y} x2={W0 + t * scale} y2={y} color={cs} width={1} dash="3 4" />
        <circle cx={frameUC.X(W0 + t * scale)} cy={frameUC.Y(y)} r={5.5} fill={cs} />
        {[90, 180, 270, 360].map((a) => (
          <text key={a} x={frameUC.X(W0 + rad(a) * scale)} y={frameUC.Y(0) + 14} textAnchor="middle" fontSize={10} style={{ fill: "var(--lab-dim)" }} fontFamily="IBM Plex Mono, monospace">
            {a}°
          </text>
        ))}
        <Handle x={x} y={y} color={cs} label="point on the unit circle" onMove={(px, py) => setTh(Math.round(((deg(Math.atan2(py, px)) + 360) % 360) / 5) * 5)} constrain={(px, py) => {
          const a = Math.atan2(py, px);
          return [Math.cos(a), Math.sin(a)];
        }} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        On the unit circle, the point at angle θ is (cos θ, sin θ). Unrolled, its height traces the sine wave (solid) and its x-coordinate the cosine (dashed).
      </div>
    </Panel>
  );
}

/* ================= 7.4 All six functions as lengths ================= */

const frameSF = makeFrame(-2.6, 2.6, -2.2, 2.2, 560, 480);

export function SixFunctions() {
  const cs = useColor("sin");
  const cc = useColor("cos");
  const ct = useColor("tan");
  const csec = useColor("sec");
  const [th, setTh] = useState(40);
  const t = rad(th);
  const [x, y] = [Math.cos(t), Math.sin(t)];
  const tan = y / x;
  const sec = 1 / x;
  const fmt = (v: number) => (Math.abs(v) > 1e6 || !Number.isFinite(v) ? "undefined" : n2(v, 4));
  const vals = { sin: y, cos: x, tan, cot: x / y, sec, csc: 1 / y };
  usePublish(Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, fmt(v)])) as Record<string, string>);
  const tanOk = Math.abs(tan) < 2.1 && Math.abs(x) > 1e-9;

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "sin θ", value: fmt(y), color: cs },
            { label: "cos θ", value: fmt(x), color: cc },
            { label: "tan θ = sin/cos", value: fmt(tan), color: ct },
            { label: "sec θ = 1/cos", value: fmt(sec), color: csec },
            { label: "csc θ = 1/sin", value: fmt(1 / y) },
            { label: "cot θ = cos/sin", value: fmt(x / y) },
          ]}
        />
      }
      controls={
        <>
          <Slider label="θ (degrees)" value={th} min={0} max={360} step={5} onChange={setTh} />
          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 60, 90, 120, 135, 150, 210, 300].map((a) => (
              <Btn key={a} active={th === a} onClick={() => setTh(a)}>
                {a}°
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={frameSF} grid={false} step={1} label={`Six trig functions of ${th} degrees`}>
        <circle cx={frameSF.X(0)} cy={frameSF.Y(0)} r={frameSF.X(1) - frameSF.X(0)} fill="none" style={{ stroke: "var(--lab-line)" }} strokeWidth={1.5} />
        <Seg x1={1} y1={-2.2} x2={1} y2={2.2} color="var(--lab-dim)" width={1} dash="3 4" />
        <Seg x1={0} y1={0} x2={x} y2={0} color={cc} width={4} />
        <Seg x1={x} y1={0} x2={x} y2={y} color={cs} width={4} />
        {tanOk && (
          <>
            <Seg x1={0} y1={0} x2={1} y2={tan} color={csec} width={2.5} />
            <Seg x1={1} y1={0} x2={1} y2={tan} color={ct} width={4} />
            <Label x={1} y={tan} dy={4} anchor="start" color={ct}>
              {"  "}tan = {n2(tan, 2)}
            </Label>
          </>
        )}
        <Seg x1={0} y1={0} x2={x} y2={y} color="var(--lab-ink)" width={2} />
        <circle cx={frameSF.X(x)} cy={frameSF.Y(y)} r={6} fill="var(--lab-ink)" />
        <Handle x={x} y={y} color={cs} label="angle" onMove={(px, py) => setTh(Math.round(((deg(Math.atan2(py, px)) + 360) % 360) / 5) * 5)} constrain={(px, py) => {
          const a = Math.atan2(py, px);
          return [Math.cos(a), Math.sin(a)];
        }} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Extend the radius to the tangent line x = 1: the height reached is <span style={{ color: ct }}>tan θ</span>, and the length of that extended radius is{" "}
        <span style={{ color: csec }}>sec θ</span>. At 90° the line never meets x = 1: tan and sec are undefined.
      </div>
    </Panel>
  );
}
