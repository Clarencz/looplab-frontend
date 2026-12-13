/**
 * A small kit for interactive maths pictures: a coordinate frame, axes, curves,
 * draggable points, sliders and live readouts. Pictures are plain SVG so they
 * stay crisp, accessible and fast.
 */
import { PointerEvent as ReactPointerEvent, ReactNode, createContext, useContext, useMemo, useRef } from "react";
import { GRID, INK, MUTED, PAPER } from "./palette";

export interface Frame {
  w: number;
  h: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  /** pixel → maths */
  ix: (px: number) => number;
  iy: (py: number) => number;
}

export function makeFrame(x0: number, x1: number, y0: number, y1: number, w = 560, h = 360, pad = 28): Frame {
  const sx = (w - 2 * pad) / (x1 - x0);
  const sy = (h - 2 * pad) / (y1 - y0);
  return {
    w,
    h,
    x0,
    x1,
    y0,
    y1,
    X: (x) => pad + (x - x0) * sx,
    Y: (y) => h - pad - (y - y0) * sy,
    ix: (px) => x0 + (px - pad) / sx,
    iy: (py) => y0 + (h - pad - py) / sy,
  };
}

const FrameCtx = createContext<{ frame: Frame; svg: React.RefObject<SVGSVGElement | null> } | null>(null);

export function useFrame(): Frame {
  const ctx = useContext(FrameCtx);
  if (!ctx) throw new Error("useFrame outside <Stage>");
  return ctx.frame;
}

/** Convert a pointer event to SVG user units. */
function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): { x: number; y: number } {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

export function Stage({
  frame,
  children,
  grid = true,
  axes = true,
  step = 1,
  stepY,
  label,
  className = "",
}: {
  frame: Frame;
  children: ReactNode;
  grid?: boolean;
  axes?: boolean;
  step?: number;
  stepY?: number;
  label: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const ctx = useMemo(() => ({ frame, svg }), [frame]);
  return (
    <FrameCtx.Provider value={ctx}>
      <svg
        ref={svg}
        viewBox={`0 0 ${frame.w} ${frame.h}`}
        role="img"
        aria-label={label}
        className={`kit-stage h-auto w-full touch-none select-none ${className}`}
        style={{ background: PAPER }}
      >
        {grid && <Grid step={step} stepY={stepY ?? step} />}
        {axes && <Axes step={step} stepY={stepY ?? step} />}
        {children}
      </svg>
    </FrameCtx.Provider>
  );
}

function ticks(a: number, b: number, step: number): number[] {
  const out: number[] = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(6));
  return out;
}

function Grid({ step, stepY }: { step: number; stepY: number }) {
  const f = useFrame();
  return (
    <g className="kit-grid" stroke={GRID} strokeWidth={1}>
      {ticks(f.x0, f.x1, step).map((x) => (
        <line key={`x${x}`} x1={f.X(x)} x2={f.X(x)} y1={f.Y(f.y0)} y2={f.Y(f.y1)} />
      ))}
      {ticks(f.y0, f.y1, stepY).map((y) => (
        <line key={`y${y}`} y1={f.Y(y)} y2={f.Y(y)} x1={f.X(f.x0)} x2={f.X(f.x1)} />
      ))}
    </g>
  );
}

function Axes({ step, stepY }: { step: number; stepY: number }) {
  const f = useFrame();
  const ax = Math.min(Math.max(0, f.x0), f.x1);
  const ay = Math.min(Math.max(0, f.y0), f.y1);
  const fmt = (v: number) => String(+v.toFixed(2)).replace("-", "−");
  return (
    <g className="kit-axes" fontFamily="Space Grotesk, sans-serif" fontSize={10} fill={MUTED}>
      <line x1={f.X(f.x0)} x2={f.X(f.x1)} y1={f.Y(ay)} y2={f.Y(ay)} stroke={INK} strokeOpacity={0.55} />
      <line y1={f.Y(f.y0)} y2={f.Y(f.y1)} x1={f.X(ax)} x2={f.X(ax)} stroke={INK} strokeOpacity={0.55} />
      {ticks(f.x0, f.x1, step)
        .filter((x) => Math.abs(x - ax) > 1e-9)
        .map((x) => (
          <text key={`tx${x}`} x={f.X(x)} y={f.Y(ay) + 13} textAnchor="middle">
            {fmt(x)}
          </text>
        ))}
      {ticks(f.y0, f.y1, stepY)
        .filter((y) => Math.abs(y - ay) > 1e-9)
        .map((y) => (
          <text key={`ty${y}`} x={f.X(ax) - 5} y={f.Y(y) + 3} textAnchor="end">
            {fmt(y)}
          </text>
        ))}
    </g>
  );
}

/** A function curve, sampled finely, broken where it blows up. */
export function Plot({
  f: fn,
  color = INK,
  width = 2.5,
  dash,
  from,
  to,
  opacity = 1,
}: {
  f: (x: number) => number;
  color?: string;
  width?: number;
  dash?: string;
  from?: number;
  to?: number;
  opacity?: number;
}) {
  const f = useFrame();
  const a = from ?? f.x0;
  const b = to ?? f.x1;
  const n = 240;
  let d = "";
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    const y = fn(x);
    if (!Number.isFinite(y) || y < f.y0 - (f.y1 - f.y0) || y > f.y1 + (f.y1 - f.y0)) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${f.X(x).toFixed(1)} ${f.Y(y).toFixed(1)}`;
    pen = true;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" opacity={opacity} />;
}

/** A point the reader can drag. `constrain` maps a raw position to an allowed one. */
export function Handle({
  x,
  y,
  color = INK,
  label,
  onMove,
  constrain,
  r = 8,
}: {
  x: number;
  y: number;
  color?: string;
  label: string;
  onMove: (x: number, y: number) => void;
  constrain?: (x: number, y: number) => [number, number];
  r?: number;
}) {
  const ctx = useContext(FrameCtx)!;
  const { frame: f, svg } = ctx;
  const move = (e: ReactPointerEvent) => {
    if (!svg.current) return;
    const p = svgPoint(svg.current, e.clientX, e.clientY);
    let mx = Math.min(f.x1, Math.max(f.x0, f.ix(p.x)));
    let my = Math.min(f.y1, Math.max(f.y0, f.iy(p.y)));
    if (constrain) [mx, my] = constrain(mx, my);
    onMove(mx, my);
  };
  return (
    <g
      role="slider"
      aria-label={label}
      aria-valuetext={`(${x.toFixed(2)}, ${y.toFixed(2)})`}
      tabIndex={0}
      className="cursor-grab outline-none active:cursor-grabbing"
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if ((e.target as Element).hasPointerCapture(e.pointerId)) move(e);
      }}
      onKeyDown={(e) => {
        const step = (f.x1 - f.x0) / 100;
        const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
        if (d[e.key]) {
          e.preventDefault();
          let [nx, ny] = [x + d[e.key][0], y + d[e.key][1]];
          if (constrain) [nx, ny] = constrain(nx, ny);
          onMove(nx, ny);
        }
      }}
    >
      <circle cx={f.X(x)} cy={f.Y(y)} r={r * 2.4} fill={color} opacity={0.12} />
      <circle className="kit-handle" cx={f.X(x)} cy={f.Y(y)} r={r} fill={PAPER} stroke={color} strokeWidth={3} />
    </g>
  );
}

/** Text placed in maths coordinates, with a paper halo so it reads over lines. */
export function Label({ x, y, children, color = INK, anchor = "middle", dy = 0, size = 12, weight = 600 }: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: "start" | "middle" | "end";
  dy?: number;
  size?: number;
  weight?: number;
}) {
  const f = useFrame();
  return (
    <text
      className="kit-label"
      x={f.X(x)}
      y={f.Y(y) + dy}
      textAnchor={anchor}
      fill={color}
      fontSize={size}
      fontWeight={weight}
      fontFamily="Space Grotesk, sans-serif"
      stroke={PAPER}
      strokeWidth={4}
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

export function Seg({ x1, y1, x2, y2, color = INK, width = 2, dash, arrow }: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  dash?: string;
  arrow?: boolean;
}) {
  const f = useFrame();
  const [px1, py1, px2, py2] = [f.X(x1), f.Y(y1), f.X(x2), f.Y(y2)];
  const ang = Math.atan2(py2 - py1, px2 - px1);
  const head = 9;
  return (
    <g stroke={color} strokeWidth={width} strokeLinecap="round">
      <line x1={px1} y1={py1} x2={px2} y2={py2} strokeDasharray={dash} />
      {arrow && Math.hypot(px2 - px1, py2 - py1) > head && (
        <path
          d={`M${px2} ${py2} L${px2 - head * Math.cos(ang - 0.42)} ${py2 - head * Math.sin(ang - 0.42)} M${px2} ${py2} L${px2 - head * Math.cos(ang + 0.42)} ${py2 - head * Math.sin(ang + 0.42)}`}
          fill="none"
        />
      )}
    </g>
  );
}

/* ---------- controls around the picture ---------- */

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  color = "var(--lab-ink)",
  format = (v: number) => String(+v.toFixed(2)),
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  color?: string;
  format?: (v: number) => string;
}) {
  return (
    <label className="kit-slider block">
      <span className="flex items-baseline justify-between text-[0.8rem] font-semibold tracking-[0.01em]" style={{ color }}>
        <span>{label}</span>
        <span className="font-mono text-sm normal-case tracking-normal tabular-nums">{format(value).replace("-", "−")}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full"
        style={{ accentColor: color }}
      />
    </label>
  );
}

export function Readout({ items }: { items: { label: ReactNode; value: ReactNode; color?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-[repeat(auto-fit,minmax(110px,1fr))]">
      {items.map((it, i) => (
        <div key={i} className="border-l-2 pl-2.5" style={{ borderColor: it.color ?? "var(--lab-ink)" }}>
          <dt className="kit-dt text-[0.74rem] font-medium tracking-[0.01em] text-[#6b6e64]">{it.label}</dt>
          <dd className="kit-dd font-mono text-[0.98rem] tabular-nums" style={{ color: it.color ?? "var(--lab-ink)" }}>
            {it.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Layout for a picture with its controls and readout. */
export function Panel({ children, controls, readout }: { children: ReactNode; controls?: ReactNode; readout?: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(220px,0.8fr)]">
      <div className="kit-panel min-w-0 border border-[#191b17]/15">{children}</div>
      {(controls || readout) && (
        <div className="flex flex-col gap-5">
          {readout}
          {controls && <div className="space-y-4">{controls}</div>}
        </div>
      )}
    </div>
  );
}

export function Btn({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`kit-btn border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors ${
        active ? "kit-btn-on border-[#191b17] bg-[#191b17] text-[#f4f1e8]" : "border-[#191b17]/25 hover:border-[#191b17]"
      }`}
    >
      {children}
    </button>
  );
}

export const n2 = (v: number, d = 2) => String(+v.toFixed(d)).replace("-", "−");
