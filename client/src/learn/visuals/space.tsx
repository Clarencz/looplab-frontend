import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

const frameV = makeFrame(-6, 6, -6, 6, 480, 480);
const snapHalf = (x: number, y: number): [number, number] => [Math.round(x * 2) / 2, Math.round(y * 2) / 2];
const vec = (v: [number, number]) => `(${n2(v[0])}, ${n2(v[1])})`;

/* ---------- Vectors: moves you can add ---------- */

export function VectorAdd() {
  const cu = useColor("u");
  const cv = useColor("v");
  const cs = useColor("sum");
  const w = useEmphasis();
  const [u, setU] = useState<[number, number]>([3, 1]);
  const [v, setV] = useState<[number, number]>([1, 3]);
  const s: [number, number] = [u[0] + v[0], u[1] + v[1]];
  usePublish({ u: vec(u), v: vec(v), sum: vec(s), len: +Math.hypot(...s).toFixed(2) });
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "u", value: vec(u), color: cu },
            { label: "v", value: vec(v), color: cv },
            { label: "u + v", value: vec(s), color: cs },
          ]}
        />
      }
      controls={<p className="text-sm text-[#4d5047]">Drag the tips of u and v. The faded copy of v starts where u ends: walking u then v lands you at u + v.</p>}
    >
      <Stage frame={frameV} label="Two vectors and their sum drawn tip to tail">
        <Seg x1={u[0]} y1={u[1]} x2={s[0]} y2={s[1]} color={cv} width={2} dash="6 4" arrow />
        <Seg x1={v[0]} y1={v[1]} x2={s[0]} y2={s[1]} color={cu} width={1.5} dash="2 5" />
        <Seg x1={0} y1={0} x2={s[0]} y2={s[1]} color={cs} width={w("sum", 3.5)} arrow />
        <Seg x1={0} y1={0} x2={u[0]} y2={u[1]} color={cu} width={w("u", 3)} arrow />
        <Seg x1={0} y1={0} x2={v[0]} y2={v[1]} color={cv} width={w("v", 3)} arrow />
        <Handle x={u[0]} y={u[1]} color={cu} label="tip of u" onMove={(x, y) => setU([x, y])} constrain={snapHalf} r={6} />
        <Handle x={v[0]} y={v[1]} color={cv} label="tip of v" onMove={(x, y) => setV([x, y])} constrain={snapHalf} r={6} />
        <Label x={u[0]} y={u[1]} dy={-14} color={cu}>u</Label>
        <Label x={v[0]} y={v[1]} dy={-14} color={cv}>v</Label>
        <Label x={s[0]} y={s[1]} dy={-14} color={cs}>u + v</Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Dot product: how much one arrow goes along another ---------- */

export function DotShadow() {
  const cu = useColor("u");
  const cv = useColor("v");
  const csh = useColor("shadow");
  const w = useEmphasis();
  const [u, setU] = useState<[number, number]>([4, 1]);
  const [v, setV] = useState<[number, number]>([2, 3]);
  const lu = Math.hypot(...u);
  const lv = Math.hypot(...v);
  const dot = u[0] * v[0] + u[1] * v[1];
  const shadow = lu === 0 ? 0 : dot / lu; // signed length of v's shadow on u
  const angle = lu && lv ? (Math.acos(Math.max(-1, Math.min(1, dot / (lu * lv)))) * 180) / Math.PI : 0;
  const ux = lu ? [u[0] / lu, u[1] / lu] : [1, 0];
  const foot: [number, number] = [ux[0] * shadow, ux[1] * shadow];
  usePublish({ dot: +dot.toFixed(2), angle: +angle.toFixed(1), shadow: +shadow.toFixed(2), lu: +lu.toFixed(2), lv: +lv.toFixed(2) });
  const ext = 7;
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "u · v", value: n2(dot), color: dot > 0.001 ? csh : dot < -0.001 ? "#be123c" : INK },
            { label: "angle", value: `${n2(angle, 1)}°` },
            { label: "shadow of v on u", value: n2(shadow), color: csh },
            { label: "|u| × shadow", value: n2(lu * shadow) },
          ]}
        />
      }
      controls={<p className="text-sm text-[#4d5047]">Shine a light straight down onto u's line. The dot product is the length of v's shadow times the length of u. It's negative when the shadow points backwards.</p>}
    >
      <Stage frame={frameV} label="Two vectors with the shadow of one projected onto the other">
        <Seg x1={-ext * ux[0]} y1={-ext * ux[1]} x2={ext * ux[0]} y2={ext * ux[1]} color={MUTED} width={1} dash="4 4" />
        <Seg x1={v[0]} y1={v[1]} x2={foot[0]} y2={foot[1]} color={MUTED} width={1.5} dash="3 3" />
        <Seg x1={0} y1={0} x2={foot[0]} y2={foot[1]} color={dot < 0 ? "#be123c" : csh} width={w("shadow", 7)} />
        <Seg x1={0} y1={0} x2={u[0]} y2={u[1]} color={cu} width={w("u", 3)} arrow />
        <Seg x1={0} y1={0} x2={v[0]} y2={v[1]} color={cv} width={w("v", 3)} arrow />
        <Handle x={u[0]} y={u[1]} color={cu} label="tip of u" onMove={(x, y) => setU([x, y])} constrain={snapHalf} r={6} />
        <Handle x={v[0]} y={v[1]} color={cv} label="tip of v" onMove={(x, y) => setV([x, y])} constrain={snapHalf} r={6} />
        <Label x={u[0]} y={u[1]} dy={-14} color={cu}>u</Label>
        <Label x={v[0]} y={v[1]} dy={-14} color={cv}>v</Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Eigenvectors: the directions a matrix doesn't turn ---------- */

const MATS: { name: string; m: [number, number, number, number] }[] = [
  { name: "stretch", m: [2, 1, 1, 2] },
  { name: "shear", m: [1, 1, 0, 1] },
  { name: "flip", m: [1, 0, 0, -1] },
  { name: "rotate", m: [0, -1, 1, 0] },
];
const frameE = makeFrame(-4, 4, -4, 4, 460, 460);

export function EigenSpin() {
  const cv = useColor("v");
  const cav = useColor("Av");
  const [mi, setMi] = useState(0);
  const [deg, setDeg] = useState(20);
  const [a, b, c, d] = MATS[mi].m;
  const t = (deg * Math.PI) / 180;
  const v = [Math.cos(t), Math.sin(t)];
  const av = [a * v[0] + b * v[1], c * v[0] + d * v[1]];
  const cross = v[0] * av[1] - v[1] * av[0];
  const lam = v[0] * av[0] + v[1] * av[1];
  const aligned = Math.abs(cross) < 0.03;
  usePublish({ deg, lambda: aligned ? +lam.toFixed(2) : "not yet", turn: +((Math.asin(Math.max(-1, Math.min(1, cross / Math.hypot(av[0], av[1]) || 0))) * 180) / Math.PI).toFixed(1) });
  // Image of the unit circle under A, for context.
  let ell = "";
  for (let i = 0; i <= 120; i++) {
    const s = (i / 120) * 2 * Math.PI;
    const p = [a * Math.cos(s) + b * Math.sin(s), c * Math.cos(s) + d * Math.sin(s)];
    ell += `${i ? "L" : "M"}${frameE.X(p[0])} ${frameE.Y(p[1])}`;
  }
  return (
    <Panel
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            {MATS.map((m, i) => (
              <Btn key={m.name} active={i === mi} onClick={() => setMi(i)}>
                {m.name}
              </Btn>
            ))}
          </div>
          <Slider label="direction of v" value={deg} min={0} max={180} step={0.5} onChange={setDeg} color={cv} format={(x) => `${x}°`} />
          <p className={`border-l-4 p-2 text-sm ${aligned ? "border-[#4d7c0f] bg-[#b7eb2d]/20" : "border-[#191b17]/20"}`}>
            {aligned ? `Eigenvector! A only stretches v, by λ = ${n2(lam)}.` : "A turns v off its line. Keep turning v."}
          </p>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "A", value: `[[${a}, ${b}], [${c}, ${d}]]` },
            { label: "v", value: `(${n2(v[0])}, ${n2(v[1])})`, color: cv },
            { label: "Av", value: `(${n2(av[0])}, ${n2(av[1])})`, color: cav },
          ]}
        />
      }
    >
      <Stage frame={frameE} label="A vector v and its image Av under a matrix">
        <path d={ell} fill="none" stroke={MUTED} strokeWidth={1} strokeDasharray="3 4" />
        <circle cx={frameE.X(0)} cy={frameE.Y(0)} r={frameE.X(1) - frameE.X(0)} fill="none" stroke={MUTED} strokeWidth={0.8} />
        <Seg x1={-5 * v[0]} y1={-5 * v[1]} x2={5 * v[0]} y2={5 * v[1]} color={aligned ? "#4d7c0f" : MUTED} width={aligned ? 2 : 1} dash="6 4" />
        <Seg x1={0} y1={0} x2={av[0]} y2={av[1]} color={cav} width={3.5} arrow />
        <Seg x1={0} y1={0} x2={v[0]} y2={v[1]} color={cv} width={3.5} arrow />
        <Label x={v[0]} y={v[1]} dy={-12} color={cv}>v</Label>
        <Label x={av[0]} y={av[1]} dy={-12} color={cav}>Av</Label>
      </Stage>
    </Panel>
  );
}
