import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface MatrixPreset {
  label: string;
  a: number;
  b: number;
  c: number;
  d: number;
}

const PRESETS: MatrixPreset[] = [
  { label: "Identity", a: 1, b: 0, c: 0, d: 1 },
  { label: "Rotate 45°", a: 0.7, b: -0.7, c: 0.7, d: 0.7 },
  { label: "Shear", a: 1, b: 0.8, c: 0, d: 1 },
  { label: "Scale 1.5×", a: 1.5, b: 0, c: 0, d: 1.5 },
  { label: "Reflect X", a: 1, b: 0, c: 0, d: -1 },
  { label: "Singular Collapse", a: 1.2, b: 0.6, c: 0.6, d: 0.3 },
];

const SVG_W = 520;
const SVG_H = 380;
const SCALE = 58; // pixels per 1 unit
const CX = SVG_W / 2;
const CY = SVG_H / 2;

function toPx(x: number, y: number): [number, number] {
  return [CX + x * SCALE, CY - y * SCALE];
}

export function MatrixLab() {
  const [a, setA] = useState(1.2);
  const [b, setB] = useState(0.5);
  const [c, setC] = useState(0.2);
  const [d, setD] = useState(1.1);

  const det = a * d - b * c;
  const trace = a + d;

  const transform = (x: number, y: number): [number, number] => [a * x + b * y, c * x + d * y];

  const gridLines = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; key: string }[] = [];
    for (let k = -4; k <= 4; k++) {
      // Vertical line x = k from y = -4 to 4
      const [vx1, vy1] = toPx(...transform(k, -4));
      const [vx2, vy2] = toPx(...transform(k, 4));
      lines.push({ x1: vx1, y1: vy1, x2: vx2, y2: vy2, key: `v-${k}` });

      // Horizontal line y = k from x = -4 to 4
      const [hx1, hy1] = toPx(...transform(-4, k));
      const [hx2, hy2] = toPx(...transform(4, k));
      lines.push({ x1: hx1, y1: hy1, x2: hx2, y2: hy2, key: `h-${k}` });
    }
    return lines;
  }, [a, b, c, d]);

  const p0 = toPx(0, 0);
  const pi = toPx(...transform(1, 0));
  const pj = toPx(...transform(0, 1));
  const pij = toPx(...transform(1, 1));

  const orientationText =
    Math.abs(det) < 0.05
      ? "Collapsed (singular): 2D area squashed to 0."
      : det > 0
      ? `Orientation preserved; area scaled by ${det.toFixed(2)}×.`
      : `Orientation flipped (reflected); area scaled by ${Math.abs(det).toFixed(2)}×.`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="border border-[#191b17]/20 bg-[#121510] p-4 text-[#f4f1e8] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#aeb0a6]">
          <span>Linear Transformation T(v) = A·v</span>
          <span className="text-[#b7eb2d]">det(A) = {det.toFixed(2)}</span>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full border border-white/10 bg-[#171a14]"
          role="img"
          aria-label="2D linear transformation grid showing transformed unit square and basis vectors"
        >
          {/* Original faint reference grid */}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => {
            const [vx1, vy1] = toPx(k, -4);
            const [vx2, vy2] = toPx(k, 4);
            const [hx1, hy1] = toPx(-4, k);
            const [hx2, hy2] = toPx(4, k);
            return (
              <g key={`ref-${k}`}>
                <line x1={vx1} y1={vy1} x2={vx2} y2={vy2} stroke="rgba(244,241,232,0.06)" strokeWidth="1" />
                <line x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke="rgba(244,241,232,0.06)" strokeWidth="1" />
              </g>
            );
          })}

          {/* Transformed grid */}
          {gridLines.map((l) => (
            <line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke="rgba(183,235,45,0.2)"
              strokeWidth="1"
            />
          ))}

          {/* Transformed unit parallelogram */}
          <polygon
            points={`${p0[0]},${p0[1]} ${pi[0]},${pi[1]} ${pij[0]},${pij[1]} ${pj[0]},${pj[1]}`}
            fill={det >= 0 ? "rgba(183,235,45,0.22)" : "rgba(245,158,11,0.22)"}
            stroke={det >= 0 ? "#b7eb2d" : "#f59e0b"}
            strokeWidth="1.8"
          />

          {/* Basis vector T(i) */}
          <line x1={p0[0]} y1={p0[1]} x2={pi[0]} y2={pi[1]} stroke="#b7eb2d" strokeWidth="3" />
          <circle cx={pi[0]} cy={pi[1]} r="4.5" fill="#b7eb2d" />
          <text x={pi[0] + 8} y={pi[1] - 6} fill="#b7eb2d" fontSize="11" fontWeight="700">
            T(î) ({a.toFixed(1)}, {c.toFixed(1)})
          </text>

          {/* Basis vector T(j) */}
          <line x1={p0[0]} y1={p0[1]} x2={pj[0]} y2={pj[1]} stroke="#38bdf8" strokeWidth="3" />
          <circle cx={pj[0]} cy={pj[1]} r="4.5" fill="#38bdf8" />
          <text x={pj[0] + 8} y={pj[1] - 6} fill="#38bdf8" fontSize="11" fontWeight="700">
            T(ĵ) ({b.toFixed(1)}, {d.toFixed(1)})
          </text>

          {/* Origin */}
          <circle cx={p0[0]} cy={p0[1]} r="4" fill="#f4f1e8" />
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-[0.72rem] text-[#d9d9d0]">
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 bg-[#b7eb2d]" /> T(î) = (a, c)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 bg-[#38bdf8]" /> T(ĵ) = (b, d)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 border border-[#b7eb2d] bg-[#b7eb2d]/25" /> Unit Area = |det(A)|
          </span>
        </div>
      </div>

      {/* Matrix Controls */}
      <div className="flex flex-col justify-between gap-6 border border-[#191b17]/20 bg-[#f4f1e8] p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              Matrix Entries & Presets
            </span>
            <button
              type="button"
              onClick={() => {
                setA(1);
                setB(0);
                setC(0);
                setD(1);
              }}
              className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#191b17] hover:text-[#557609]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Identity
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setA(preset.a);
                  setB(preset.b);
                  setC(preset.c);
                  setD(preset.d);
                }}
                className="border border-[#191b17]/25 bg-[#e7e4da] px-2.5 py-1.5 text-xs font-semibold text-[#191b17] transition-colors hover:border-[#191b17] hover:bg-[#191b17] hover:text-[#b7eb2d]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border border-[#191b17]/20 bg-[#e7e4da] p-4">
            {[
              { label: "a (î_x)", value: a, setter: setA },
              { label: "b (ĵ_x)", value: b, setter: setB },
              { label: "c (î_y)", value: c, setter: setC },
              { label: "d (ĵ_y)", value: d, setter: setD },
            ].map((entry) => (
              <label key={entry.label} className="block">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{entry.label}</span>
                  <span className="font-mono">{entry.value.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={entry.value}
                  onChange={(e) => entry.setter(parseFloat(e.target.value))}
                  className="mt-1.5 w-full accent-[#191b17]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-[#191b17]/15 pt-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-[#191b17] bg-[#191b17] p-3 text-[#f4f1e8]">
              <div className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">
                Determinant
              </div>
              <div className="mt-1 font-display text-xl font-semibold text-[#b7eb2d]">
                {det.toFixed(2)}
              </div>
              <div className="text-[0.7rem] text-[#d9d9d0]">ad − bc</div>
            </div>
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">
                Trace
              </div>
              <div className="mt-1 font-display text-xl font-semibold">{trace.toFixed(2)}</div>
              <div className="text-[0.7rem] text-[#5c6055]">a + d</div>
            </div>
          </div>

          <p className="mt-4 border-l-2 border-[#557609] pl-3 font-serif text-[0.98rem] leading-snug text-[#4d5047]">
            {orientationText}
          </p>
        </div>
      </div>
    </div>
  );
}
