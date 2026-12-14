/**
 * Instruments for Algebra & Trigonometry, Chapter 12 (Analytic Geometry: the conic sections).
 * Theme colours come from CSS variables (--lab-*), so they read on paper and on the terminal.
 */
import { useMemo, useState } from "react";
import { useColor, usePublish } from "@/learn/LessonContext";
import { Btn, Handle, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2, type Frame } from "@/learn/kit";

const dim = "text-[color:var(--lab-dim)]";
const foot = `border-t border-[color:var(--lab-line)] px-3 py-2 font-mono text-[0.78rem] ${dim}`;
const PI = Math.PI;
type P = [number, number];
const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/* ---------- pure helpers (tested) ---------- */

/** Classify Ax² + Bxy + Cy² + … = 0 by its discriminant (non-degenerate case). */
export function classifyConic(A: number, B: number, C: number): "ellipse" | "circle" | "parabola" | "hyperbola" {
  const d = B * B - 4 * A * C;
  if (Math.abs(d) < 1e-12) return "parabola";
  if (d > 0) return "hyperbola";
  return Math.abs(B) < 1e-12 && Math.abs(A - C) < 1e-12 ? "circle" : "ellipse";
}

/** An angle θ that removes the xy term: cot 2θ = (A − C)/B, i.e. 2θ = atan2(B, A − C). */
export const rotationAngle = (A: number, B: number, C: number) => (Math.abs(B) < 1e-12 ? 0 : Math.atan2(B, A - C) / 2);

/** Line segments approximating F(x, y) = 0 inside the frame (marching squares). */
function contour(F: (x: number, y: number) => number, f: Frame, n = 90): string {
  const dx = (f.x1 - f.x0) / n;
  const dy = (f.y1 - f.y0) / n;
  let d = "";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = f.x0 + i * dx;
      const y = f.y0 + j * dy;
      const v = [F(x, y), F(x + dx, y), F(x + dx, y + dy), F(x, y + dy)];
      const corners: P[] = [
        [x, y],
        [x + dx, y],
        [x + dx, y + dy],
        [x, y + dy],
      ];
      const pts: P[] = [];
      for (let k = 0; k < 4; k++) {
        const a = v[k];
        const b = v[(k + 1) % 4];
        if ((a < 0) !== (b < 0)) {
          const t = a / (a - b);
          const [p, q] = [corners[k], corners[(k + 1) % 4]];
          pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
        }
      }
      for (let k = 0; k + 1 < pts.length; k += 2) d += `M${f.X(pts[k][0]).toFixed(1)} ${f.Y(pts[k][1]).toFixed(1)}L${f.X(pts[k + 1][0]).toFixed(1)} ${f.Y(pts[k + 1][1]).toFixed(1)}`;
    }
  return d;
}

const frameC = makeFrame(-8, 8, -6, 6, 560, 420);
/** "(x − 2)" or plain "x" when the shift is 0. */
const shifted = (v: string, s: number) => (s ? `(${v} ${s > 0 ? "−" : "+"} ${Math.abs(s)})` : v);
const path = (pts: P[], f: Frame) => pts.map(([x, y], i) => `${i ? "L" : "M"}${f.X(x).toFixed(1)} ${f.Y(y).toFixed(1)}`).join("");

/* ================= 12.1 Ellipse: the string-and-pins curve ================= */

export function Ellipse() {
  const ce = useColor("curve");
  const cf = useColor("focus");
  const cd = useColor("sum");
  const [a, setA] = useState(5);
  const [b, setB] = useState(3);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [t, setT] = useState(1);
  const horiz = a >= b;
  const c = Math.sqrt(Math.abs(a * a - b * b));
  const F1: P = horiz ? [h - c, k] : [h, k - c];
  const F2: P = horiz ? [h + c, k] : [h, k + c];
  const P0: P = [h + a * Math.cos(t), k + b * Math.sin(t)];
  const [d1, d2] = [dist(P0, F1), dist(P0, F2)];
  const pts = Array.from({ length: 181 }, (_, i) => [h + a * Math.cos((i * 2 * PI) / 180), k + b * Math.sin((i * 2 * PI) / 180)] as P);
  const eq = `${shifted("x", h)}²/${a * a} + ${shifted("y", k)}²/${b * b} = 1`;
  usePublish({ eq, c: n2(c, 3), d1: n2(d1, 3), d2: n2(d2, 3), sum: n2(d1 + d2, 3), major: n2(2 * Math.max(a, b), 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: eq, color: ce },
            { label: "foci", value: `(${n2(F1[0], 2)}, ${n2(F1[1], 2)}), (${n2(F2[0], 2)}, ${n2(F2[1], 2)})`, color: cf },
            { label: "d₁ + d₂", value: `${n2(d1, 3)} + ${n2(d2, 3)} = ${n2(d1 + d2, 3)}`, color: cd },
            { label: "major axis 2a", value: n2(2 * Math.max(a, b), 3), color: cd },
          ]}
        />
      }
      controls={
        <>
          <Slider label="a (horizontal half-width)" value={a} min={1} max={7} step={0.5} onChange={setA} color={ce} />
          <Slider label="b (vertical half-height)" value={b} min={1} max={5.5} step={0.5} onChange={setB} color={ce} />
          <Slider label="centre h" value={h} min={-3} max={3} step={1} onChange={setH} />
          <Slider label="centre k" value={k} min={-2} max={2} step={1} onChange={setK} />
        </>
      }
    >
      <Stage frame={frameC} label={`Ellipse ${eq}`}>
        <path d={path(pts, frameC)} fill="none" stroke={ce} strokeWidth={3} />
        <Seg x1={F1[0]} y1={F1[1]} x2={P0[0]} y2={P0[1]} color={cd} width={2} />
        <Seg x1={F2[0]} y1={F2[1]} x2={P0[0]} y2={P0[1]} color={cd} width={2} />
        {[F1, F2].map((F, i) => (
          <circle key={i} cx={frameC.X(F[0])} cy={frameC.Y(F[1])} r={6} fill={cf} />
        ))}
        <Handle
          x={P0[0]}
          y={P0[1]}
          color={cd}
          label="point on the ellipse"
          onMove={(x, y) => setT(Math.atan2((y - k) / b, (x - h) / a))}
          constrain={(x, y) => {
            const tt = Math.atan2((y - k) / b, (x - h) / a);
            return [h + a * Math.cos(tt), k + b * Math.sin(tt)];
          }}
        />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Drag the point around: the two distances to the foci change, but their sum is always 2a. That&apos;s the pins-and-string definition of an ellipse; c² = a² − b².
      </div>
    </Panel>
  );
}

/* ================= 12.2 Hyperbola ================= */

export function Hyperbola() {
  const ch = useColor("curve");
  const cf = useColor("focus");
  const ca = useColor("asym");
  const cd = useColor("diff");
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [vert, setVert] = useState(false);
  const [t, setT] = useState(0.6);
  const c = Math.hypot(a, b);
  const F1: P = vert ? [h, k - c] : [h - c, k];
  const F2: P = vert ? [h, k + c] : [h + c, k];
  const pt = (u: number, sgn: number): P => (vert ? [h + b * Math.sinh(u), k + sgn * a * Math.cosh(u)] : [h + sgn * a * Math.cosh(u), k + b * Math.sinh(u)]);
  const uOf = (x: number, y: number) => Math.asinh(vert ? (x - h) / b : (y - k) / b);
  const branch = (sgn: number) => path(Array.from({ length: 121 }, (_, i) => pt(-2.6 + (i * 5.2) / 120, sgn)), frameC);
  const P0 = pt(t, 1);
  const [d1, d2] = [dist(P0, F1), dist(P0, F2)];
  const slope = vert ? a / b : b / a;
  const eq = vert ? `${shifted("y", k)}²/${a * a} − ${shifted("x", h)}²/${b * b} = 1` : `${shifted("x", h)}²/${a * a} − ${shifted("y", k)}²/${b * b} = 1`;
  usePublish({ eq, c: n2(c, 3), slope: n2(slope, 3), diff: n2(Math.abs(d1 - d2), 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: eq, color: ch },
            { label: "foci (c² = a² + b²)", value: `c = ${n2(c, 3)}`, color: cf },
            { label: "asymptote slopes", value: `±${n2(slope, 3)}`, color: ca },
            { label: "|d₁ − d₂|", value: `${n2(Math.abs(d1 - d2), 3)} = 2a`, color: cd },
          ]}
        />
      }
      controls={
        <>
          <Btn active={vert} onClick={() => setVert(!vert)}>
            {vert ? "opens up/down" : "opens left/right"}
          </Btn>
          <Slider label="a (centre to vertex)" value={a} min={1} max={5} step={0.5} onChange={setA} color={ch} />
          <Slider label="b" value={b} min={1} max={5} step={0.5} onChange={setB} color={ca} />
          <Slider label="centre h" value={h} min={-3} max={3} step={1} onChange={setH} />
          <Slider label="centre k" value={k} min={-2} max={2} step={1} onChange={setK} />
        </>
      }
    >
      <Stage frame={frameC} label={`Hyperbola ${eq}`}>
        <rect
          x={frameC.X(h - (vert ? b : a))}
          y={frameC.Y(k + (vert ? a : b))}
          width={frameC.X(h + (vert ? b : a)) - frameC.X(h - (vert ? b : a))}
          height={frameC.Y(k - (vert ? a : b)) - frameC.Y(k + (vert ? a : b))}
          fill="none"
          stroke={ca}
          strokeDasharray="3 4"
        />
        <Seg x1={h - 8} y1={k - 8 * slope} x2={h + 8} y2={k + 8 * slope} color={ca} width={1.4} dash="6 5" />
        <Seg x1={h - 8} y1={k + 8 * slope} x2={h + 8} y2={k - 8 * slope} color={ca} width={1.4} dash="6 5" />
        <path d={branch(1)} fill="none" stroke={ch} strokeWidth={3} />
        <path d={branch(-1)} fill="none" stroke={ch} strokeWidth={3} />
        <Seg x1={F1[0]} y1={F1[1]} x2={P0[0]} y2={P0[1]} color={cd} width={1.6} />
        <Seg x1={F2[0]} y1={F2[1]} x2={P0[0]} y2={P0[1]} color={cd} width={1.6} />
        {[F1, F2].map((F, i) => (
          <circle key={i} cx={frameC.X(F[0])} cy={frameC.Y(F[1])} r={6} fill={cf} />
        ))}
        <Handle x={P0[0]} y={P0[1]} color={cd} label="point on the hyperbola" onMove={(x, y) => setT(uOf(x, y))} constrain={(x, y) => pt(uOf(x, y), 1)} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The difference of the distances to the foci is always 2a. The dashed box (2a by 2b) gives the asymptotes through its corners, which the branches approach far out.
      </div>
    </Panel>
  );
}

/* ================= 12.3 Parabola: focus and directrix ================= */

export function ParabolaFocus() {
  const cp = useColor("curve");
  const cf = useColor("focus");
  const cdx = useColor("directrix");
  const cr = useColor("ray");
  const [p, setP] = useState(1.5);
  const [h, setH] = useState(0);
  const [k, setK] = useState(-3);
  const [x0, setX0] = useState(3);
  const [rays, setRays] = useState(true);
  const y = (x: number) => k + (x - h) ** 2 / (4 * p);
  const F: P = [h, k + p];
  const P0: P = [x0, y(x0)];
  const dF = dist(P0, F);
  const dD = P0[1] - (k - p);
  const pts = Array.from({ length: 161 }, (_, i) => [-8 + i * 0.1, y(-8 + i * 0.1)] as P);
  const eq = `${shifted("x", h)}² = ${n2(4 * p)}${k ? shifted("y", k) : "y"}`;
  usePublish({ eq, p, focus: `(${n2(F[0])}, ${n2(F[1])})`, directrix: `y = ${n2(k - p)}`, dF: n2(dF, 3), dD: n2(dD, 3) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: eq, color: cp },
            { label: "focus", value: `(${n2(F[0])}, ${n2(F[1])})`, color: cf },
            { label: "directrix", value: `y = ${n2(k - p)}`, color: cdx },
            { label: "to focus / to directrix", value: `${n2(dF, 3)} / ${n2(dD, 3)}`, color: cr },
          ]}
        />
      }
      controls={
        <>
          <Slider label="p (vertex to focus)" value={p} min={-3} max={3} step={0.25} onChange={(v) => setP(v === 0 ? (p > 0 ? -0.25 : 0.25) : v)} color={cf} />
          <Slider label="vertex h" value={h} min={-3} max={3} step={1} onChange={setH} />
          <Slider label="vertex k" value={k} min={-4} max={4} step={1} onChange={setK} />
          <Btn active={rays} onClick={() => setRays(!rays)}>
            {rays ? "hide" : "show"} incoming rays
          </Btn>
        </>
      }
    >
      <Stage frame={frameC} label={`Parabola ${eq}, focus (${n2(F[0])}, ${n2(F[1])})`}>
        <Seg x1={-8} y1={k - p} x2={8} y2={k - p} color={cdx} width={2} dash="7 5" />
        {rays &&
          [-3, -1.8, -0.8, 0.8, 1.8, 3].map((dx) => {
            const xx = h + dx;
            return (
              <g key={dx}>
                <Seg x1={xx} y1={p > 0 ? 6 : -6} x2={xx} y2={y(xx)} color={cr} width={1} />
                <Seg x1={xx} y1={y(xx)} x2={F[0]} y2={F[1]} color={cr} width={1} dash="3 3" />
              </g>
            );
          })}
        <path d={path(pts, frameC)} fill="none" stroke={cp} strokeWidth={3} />
        <Seg x1={P0[0]} y1={P0[1]} x2={F[0]} y2={F[1]} color={cf} width={2} />
        <Seg x1={P0[0]} y1={P0[1]} x2={P0[0]} y2={k - p} color={cdx} width={2} />
        <circle cx={frameC.X(F[0])} cy={frameC.Y(F[1])} r={6} fill={cf} />
        <Label x={F[0]} y={F[1]} dy={p > 0 ? 20 : -10} color={cf}>
          focus
        </Label>
        <Handle x={P0[0]} y={P0[1]} color={cp} label="point on the parabola" onMove={(x) => setX0(Math.round(x * 4) / 4)} constrain={(x) => [x, y(x)]} />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Every point is as far from the focus as from the directrix. That&apos;s also why rays parallel to the axis all bounce to the focus: satellite dishes and torches use exactly this.
      </div>
    </Panel>
  );
}

/* ================= 12.4 Rotated conics ================= */

const frameR = makeFrame(-6, 6, -6, 6, 500, 500);

export function RotatedConic() {
  const cc = useColor("curve");
  const cx = useColor("axes");
  const ck = useColor("kind");
  const [A, setA] = useState(1);
  const [B, setB] = useState(1);
  const [C, setC] = useState(1);
  const [F, setF] = useState(-6);
  const kind = classifyConic(A, B, C);
  const th = rotationAngle(A, B, C);
  const d = useMemo(() => contour((x, y) => A * x * x + B * x * y + C * y * y + F, frameR), [A, B, C, F]);
  const disc = B * B - 4 * A * C;
  usePublish({ eq: `${n2(A)}x² + ${n2(B)}xy + ${n2(C)}y² ${F < 0 ? "−" : "+"} ${n2(Math.abs(F))} = 0`, disc: n2(disc), kind, theta: n2((th * 180) / PI, 2) });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "B² − 4AC", value: n2(disc), color: ck },
            { label: "type", value: d ? kind : `${kind} (no real points)`, color: ck },
            { label: "rotation that removes xy", value: `θ = ${n2((th * 180) / PI, 2)}°`, color: cx },
          ]}
        />
      }
      controls={
        <>
          <Slider label="A (x²)" value={A} min={-3} max={3} step={0.5} onChange={setA} color={cc} />
          <Slider label="B (xy)" value={B} min={-4} max={4} step={0.5} onChange={setB} color={cx} />
          <Slider label="C (y²)" value={C} min={-3} max={3} step={0.5} onChange={setC} color={cc} />
          <Slider label="F (constant)" value={F} min={-12} max={12} step={1} onChange={setF} />
        </>
      }
    >
      <Stage frame={frameR} label={`Conic ${A}x² + ${B}xy + ${C}y² + ${F} = 0: ${kind}`}>
        <Seg x1={-6 * Math.cos(th)} y1={-6 * Math.sin(th)} x2={6 * Math.cos(th)} y2={6 * Math.sin(th)} color={cx} width={1.6} dash="6 5" />
        <Seg x1={6 * Math.sin(th)} y1={-6 * Math.cos(th)} x2={-6 * Math.sin(th)} y2={6 * Math.cos(th)} color={cx} width={1.6} dash="6 5" />
        <Label x={5.4 * Math.cos(th)} y={5.4 * Math.sin(th)} dy={-8} color={cx}>
          x′
        </Label>
        <Label x={-5.4 * Math.sin(th)} y={5.4 * Math.cos(th)} dy={-8} color={cx}>
          y′
        </Label>
        <path d={d} fill="none" stroke={cc} strokeWidth={3} strokeLinecap="round" />
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        The xy term tilts the conic. Along the dashed x′ and y′ axes (rotated by θ, with cot 2θ = (A − C)/B) it is an ordinary, untilted conic. B² − 4AC tells you which kind without rotating at all.
      </div>
    </Panel>
  );
}

/* ================= 12.5 Conics in polar form ================= */

const framePC = makeFrame(-8, 8, -6, 6, 560, 420);

export function PolarConic() {
  const cc = useColor("curve");
  const cf = useColor("focus");
  const cd = useColor("directrix");
  const [e, setE] = useState(0.6);
  const [p, setP] = useState(3);
  const [th, setTh] = useState(2);
  const r = (t: number) => (e * p) / (1 - e * Math.cos(t));
  const kind = Math.abs(e - 1) < 1e-9 ? "parabola" : e < 1 ? "ellipse" : "hyperbola";
  // Directrix x = −p (for r = ep/(1 − e cos θ)).
  const pts: string[] = [];
  let pen = false;
  for (let i = 0; i <= 720; i++) {
    const t = (i * 2 * PI) / 720;
    const rr = r(t);
    if (!Number.isFinite(rr) || rr < 0 || rr > 40) {
      pen = false;
      continue;
    }
    pts.push(`${pen ? "L" : "M"}${framePC.X(rr * Math.cos(t)).toFixed(1)} ${framePC.Y(rr * Math.sin(t)).toFixed(1)}`);
    pen = true;
  }
  const rr = r(th);
  const P0: P = [rr * Math.cos(th), rr * Math.sin(th)];
  const ok = Number.isFinite(rr) && rr > 0;
  const PF = Math.hypot(P0[0], P0[1]);
  const PD = P0[0] + p;
  usePublish({ e, p, kind, eq: `r = ${n2(e * p, 3)}/(1 − ${n2(e)} cos θ)`, ratio: ok ? n2(PF / PD, 3) : "—" });

  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "equation", value: `r = ${n2(e * p, 3)} / (1 − ${n2(e)} cos θ)`, color: cc },
            { label: "eccentricity e", value: `${n2(e)}: ${kind}`, color: cc },
            { label: "PF / PD", value: ok ? n2(PF / PD, 3) : "point not on the curve", color: cf },
          ]}
        />
      }
      controls={
        <>
          <Slider label="eccentricity e" value={e} min={0.1} max={2} step={0.05} onChange={setE} color={cc} />
          <Slider label="focus–directrix distance p" value={p} min={1} max={5} step={0.5} onChange={setP} color={cd} />
          <Slider label="θ for the test point" value={th} min={0} max={2 * PI} step={0.05} onChange={setTh} color={cf} format={(v) => v.toFixed(2)} />
          <div className="flex flex-wrap gap-1.5">
            {[0.5, 1, 1.5].map((v) => (
              <Btn key={v} active={Math.abs(e - v) < 1e-9} onClick={() => setE(v)}>
                e = {v}
              </Btn>
            ))}
          </div>
        </>
      }
    >
      <Stage frame={framePC} label={`Polar conic with eccentricity ${e}: ${kind}`}>
        <Seg x1={-p} y1={-6} x2={-p} y2={6} color={cd} width={2} dash="7 5" />
        <path d={pts.join("")} fill="none" stroke={cc} strokeWidth={3} />
        <circle cx={framePC.X(0)} cy={framePC.Y(0)} r={6} fill={cf} />
        {ok && Math.abs(P0[0]) < 8 && Math.abs(P0[1]) < 6 && (
          <>
            <Seg x1={0} y1={0} x2={P0[0]} y2={P0[1]} color={cf} width={2} />
            <Seg x1={P0[0]} y1={P0[1]} x2={-p} y2={P0[1]} color={cd} width={2} />
            <circle cx={framePC.X(P0[0])} cy={framePC.Y(P0[1])} r={6} fill={cc} />
          </>
        )}
      </Stage>
      <div className={foot} style={{ background: "var(--lab-paper)" }}>
        Every conic is the set of points whose distance to the focus is e times their distance to the directrix. e &lt; 1: ellipse; e = 1: parabola; e &gt; 1: hyperbola.
      </div>
    </Panel>
  );
}
