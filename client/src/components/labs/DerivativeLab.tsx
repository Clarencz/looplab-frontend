import { useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

type FnKey = "quadratic" | "sine" | "cubic" | "exp";

interface MathFunction {
  id: FnKey;
  label: string;
  formula: string;
  derivativeFormula: string;
  f: (x: number) => number;
  df: (x: number) => number;
}

const FUNCTIONS: Record<FnKey, MathFunction> = {
  quadratic: {
    id: "quadratic",
    label: "x²",
    formula: "f(x) = x²",
    derivativeFormula: "f'(x) = 2x",
    f: (x) => x * x,
    df: (x) => 2 * x,
  },
  cubic: {
    id: "cubic",
    label: "x³ − 3x",
    formula: "f(x) = x³ − 3x",
    derivativeFormula: "f'(x) = 3x² − 3",
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
  },
  sine: {
    id: "sine",
    label: "2 sin(x)",
    formula: "f(x) = 2 sin(x)",
    derivativeFormula: "f'(x) = 2 cos(x)",
    f: (x) => 2 * Math.sin(x),
    df: (x) => 2 * Math.cos(x),
  },
  exp: {
    id: "exp",
    label: "e^(0.4x)",
    formula: "f(x) = e^(0.4x)",
    derivativeFormula: "f'(x) = 0.4 e^(0.4x)",
    f: (x) => Math.exp(0.4 * x),
    df: (x) => 0.4 * Math.exp(0.4 * x),
  },
};

const SVG_W = 560;
const SVG_H = 380;
const X_MIN = -4;
const X_MAX = 4;
const Y_MIN = -4;
const Y_MAX = 4;

function toSvgX(x: number): number {
  return ((x - X_MIN) / (X_MAX - X_MIN)) * SVG_W;
}

function toSvgY(y: number): number {
  return SVG_H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * SVG_H;
}

function fromSvgX(px: number): number {
  return X_MIN + (px / SVG_W) * (X_MAX - X_MIN);
}

export function DerivativeLab() {
  const [fnKey, setFnKey] = useState<FnKey>("cubic");
  const [x0, setX0] = useState<number>(0.5);
  const [h, setH] = useState<number>(1.2);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeFn = FUNCTIONS[fnKey];
  const y0 = activeFn.f(x0);
  const x1 = x0 + h;
  const y1 = activeFn.f(x1);
  const exactSlope = activeFn.df(x0);
  const secantSlope = h > 0.001 ? (y1 - y0) / h : exactSlope;

  const curvePath = useMemo(() => {
    const samples = 180;
    let d = "";
    for (let i = 0; i <= samples; i++) {
      const x = X_MIN + (i / samples) * (X_MAX - X_MIN);
      const y = activeFn.f(x);
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      d += i === 0 ? `M ${sx.toFixed(2)} ${sy.toFixed(2)}` : ` L ${sx.toFixed(2)} ${sy.toFixed(2)}`;
    }
    return d;
  }, [activeFn]);

  // Tangent line segment across x0 ± 2.2
  const tangentCoords = useMemo(() => {
    const dx = 2.2;
    return {
      xA: x0 - dx,
      yA: y0 - exactSlope * dx,
      xB: x0 + dx,
      yB: y0 + exactSlope * dx,
    };
  }, [x0, y0, exactSlope]);

  // Secant line extended slightly past x0 and x1
  const secantCoords = useMemo(() => {
    const dx = 1.1;
    return {
      xA: x0 - dx,
      yA: y0 - secantSlope * dx,
      xB: x1 + dx,
      yB: y1 + secantSlope * dx,
    };
  }, [x0, y0, x1, y1, secantSlope]);

  const updateXFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * SVG_W;
    const clamped = Math.max(-3.2, Math.min(3.2, fromSvgX(relX)));
    setX0(Math.round(clamped * 20) / 20);
  };

  const slopeInsight =
    Math.abs(exactSlope) < 0.08
      ? "Near a stationary point: instantaneous rate of change is almost zero."
      : exactSlope > 0
      ? `Function is rising at ${exactSlope.toFixed(2)} units of y per unit of x.`
      : `Function is falling at ${Math.abs(exactSlope).toFixed(2)} units of y per unit of x.`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="border border-[#191b17]/20 bg-[#121510] p-4 text-[#f4f1e8] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#aeb0a6]">
          <span>Interactive Plane — Drag point x₀ horizontally</span>
          <span className="text-[#b7eb2d]">{activeFn.formula}</span>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full touch-none select-none border border-white/10 bg-[#171a14]"
          role="img"
          aria-label={`Graph of ${activeFn.formula} showing tangent and secant lines at x0 equals ${x0.toFixed(2)}`}
          onPointerDown={(e) => {
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            updateXFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) updateXFromPointer(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          {/* Grid lines */}
          {[-3, -2, -1, 1, 2, 3].map((v) => (
            <g key={v}>
              <line
                x1={toSvgX(v)}
                y1={0}
                x2={toSvgX(v)}
                y2={SVG_H}
                stroke="rgba(244,241,232,0.08)"
                strokeWidth="1"
              />
              <line
                x1={0}
                y1={toSvgY(v)}
                x2={SVG_W}
                y2={toSvgY(v)}
                stroke="rgba(244,241,232,0.08)"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Main Axes */}
          <line x1={0} y1={toSvgY(0)} x2={SVG_W} y2={toSvgY(0)} stroke="rgba(244,241,232,0.35)" strokeWidth="1.2" />
          <line x1={toSvgX(0)} y1={0} x2={toSvgX(0)} y2={SVG_H} stroke="rgba(244,241,232,0.35)" strokeWidth="1.2" />

          {/* Axis ticks */}
          {[-3, -2, -1, 1, 2, 3].map((v) => (
            <text
              key={`tx-${v}`}
              x={toSvgX(v)}
              y={toSvgY(0) + 14}
              textAnchor="middle"
              fill="rgba(244,241,232,0.45)"
              fontSize="10"
            >
              {v}
            </text>
          ))}

          {/* Function curve */}
          <path d={curvePath} fill="none" stroke="#f4f1e8" strokeWidth="2.5" />

          {/* Rise / Run triangle for secant */}
          {h > 0.05 && (
            <g>
              <line
                x1={toSvgX(x0)}
                y1={toSvgY(y0)}
                x2={toSvgX(x1)}
                y2={toSvgY(y0)}
                stroke="#d9d9d0"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <line
                x1={toSvgX(x1)}
                y1={toSvgY(y0)}
                x2={toSvgX(x1)}
                y2={toSvgY(y1)}
                stroke="#d9d9d0"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Secant line */}
          {h > 0.05 && (
            <line
              x1={toSvgX(secantCoords.xA)}
              y1={toSvgY(secantCoords.yA)}
              x2={toSvgX(secantCoords.xB)}
              y2={toSvgY(secantCoords.yB)}
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
          )}

          {/* Exact tangent line */}
          <line
            x1={toSvgX(tangentCoords.xA)}
            y1={toSvgY(tangentCoords.yA)}
            x2={toSvgX(tangentCoords.xB)}
            y2={toSvgY(tangentCoords.yB)}
            stroke="#b7eb2d"
            strokeWidth="2.4"
          />

          {/* Second point (x0 + h, f(x0 + h)) */}
          {h > 0.05 && (
            <circle cx={toSvgX(x1)} cy={toSvgY(y1)} r="5" fill="#f59e0b" stroke="#121510" strokeWidth="1.5" />
          )}

          {/* Primary point (x0, f(x0)) */}
          <circle cx={toSvgX(x0)} cy={toSvgY(y0)} r="7" fill="#b7eb2d" stroke="#121510" strokeWidth="2" />
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-[0.72rem] text-[#d9d9d0]">
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 bg-[#b7eb2d]" /> Exact Tangent f&apos;(x₀)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 border-b-2 border-dashed border-[#f59e0b]" /> Secant (step h)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#b7eb2d]" /> Draggable x₀
          </span>
        </div>
      </div>

      {/* Controls & Live Readout */}
      <div className="flex flex-col justify-between gap-6 border border-[#191b17]/20 bg-[#f4f1e8] p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              Function & Parameters
            </span>
            <button
              type="button"
              onClick={() => {
                setFnKey("cubic");
                setX0(0.5);
                setH(1.2);
              }}
              className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#191b17] hover:text-[#557609]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {(Object.keys(FUNCTIONS) as FnKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFnKey(key)}
                className={`border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  fnKey === key
                    ? "border-[#191b17] bg-[#191b17] text-[#b7eb2d]"
                    : "border-[#191b17]/20 bg-[#e7e4da] text-[#191b17] hover:border-[#191b17]"
                }`}
              >
                {FUNCTIONS[key].label}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-5">
            <label className="block">
              <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.1em]">
                <span>Point x₀</span>
                <span className="font-mono">{x0.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.05}
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#191b17]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.1em]">
                <span>Step size h (secant → tangent)</span>
                <span className="font-mono">{h.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={2}
                step={0.01}
                value={h}
                onChange={(e) => setH(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#191b17]"
              />
            </label>
          </div>
        </div>

        {/* Live Telemetry */}
        <div className="border-t border-[#191b17]/15 pt-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">
                Secant Slope
              </div>
              <div className="mt-1 font-display text-xl font-semibold">
                {secantSlope.toFixed(3)}
              </div>
              <div className="text-[0.7rem] text-[#5c6055]">[f(x₀+h) − f(x₀)] / h</div>
            </div>
            <div className="border border-[#191b17] bg-[#191b17] p-3 text-[#f4f1e8]">
              <div className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">
                Exact Derivative
              </div>
              <div className="mt-1 font-display text-xl font-semibold text-[#b7eb2d]">
                {exactSlope.toFixed(3)}
              </div>
              <div className="text-[0.7rem] text-[#d9d9d0]">{activeFn.derivativeFormula}</div>
            </div>
          </div>

          <p className="mt-4 border-l-2 border-[#557609] pl-3 font-serif text-[0.98rem] leading-snug text-[#4d5047]">
            {slopeInsight}
          </p>
        </div>
      </div>
    </div>
  );
}
