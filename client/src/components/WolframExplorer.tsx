import { useMemo, useState } from "react";
import { BookOpen, Sigma, Sparkles } from "lucide-react";
import { WOLFRAM_CONCEPTS, WolframConcept } from "@/data/dojoAndWolframData";
import {
  evaluateExpression,
  numericalDerivative,
  numericalIntegral,
} from "@/lib/mathEngine";

const SVG_W = 580;
const SVG_H = 340;

export function WolframExplorer() {
  const [activeConcept, setActiveConcept] = useState<WolframConcept>(WOLFRAM_CONCEPTS[0]);
  const [expr, setExpr] = useState<string>(WOLFRAM_CONCEPTS[0].defaultExpr);
  const [xMin, setXMin] = useState<number>(WOLFRAM_CONCEPTS[0].domain[0]);
  const [xMax, setXMax] = useState<number>(WOLFRAM_CONCEPTS[0].domain[1]);
  const [probeX, setProbeX] = useState<number>(1);
  const [intA, setIntA] = useState<number>(WOLFRAM_CONCEPTS[0].integralBounds[0]);
  const [intB, setIntB] = useState<number>(WOLFRAM_CONCEPTS[0].integralBounds[1]);
  const [showDeriv, setShowDeriv] = useState<boolean>(true);
  const [showIntegral, setShowIntegral] = useState<boolean>(true);

  const loadConcept = (concept: WolframConcept) => {
    setActiveConcept(concept);
    setExpr(concept.defaultExpr);
    setXMin(concept.domain[0]);
    setXMax(concept.domain[1]);
    setIntA(concept.integralBounds[0]);
    setIntB(concept.integralBounds[1]);
    setProbeX(Number(((concept.domain[0] + concept.domain[1]) / 2 + 0.8).toFixed(2)));
  };

  const analysis = useMemo(() => {
    const samples = 180;
    const pts: { x: number; y: number; dy: number }[] = [];
    let parseError: string | null = null;

    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      try {
        const y = evaluateExpression(expr, { x });
        const dy = numericalDerivative(expr, x);
        if (Number.isFinite(y) && Math.abs(y) < 1e4) {
          pts.push({ x, y, dy: Number.isFinite(dy) ? dy : 0 });
        }
      } catch (err) {
        parseError = err instanceof Error ? err.message : "Invalid expression";
        break;
      }
    }

    if (parseError || pts.length === 0) {
      return {
        error: parseError ?? "Unable to evaluate expression",
        fPath: "",
        dfPath: "",
        areaPath: "",
        yMin: -4,
        yMax: 4,
        valAtProbe: NaN,
        derivAtProbe: NaN,
        integralVal: NaN,
        roots: [] as number[],
      };
    }

    const allY = pts.flatMap((p) => (showDeriv ? [p.y, p.dy] : [p.y]));
    let yMin = Math.min(...allY, -1);
    let yMax = Math.max(...allY, 1);
    const pad = Math.max(0.5, (yMax - yMin) * 0.12);
    yMin -= pad;
    yMax += pad;

    const toSx = (x: number) => ((x - xMin) / (xMax - xMin)) * SVG_W;
    const toSy = (y: number) => SVG_H - ((y - yMin) / (yMax - yMin)) * SVG_H;

    let fPath = "";
    let dfPath = "";
    pts.forEach((p, idx) => {
      const sx = toSx(p.x).toFixed(1);
      const sy = toSy(p.y).toFixed(1);
      const dsy = toSy(p.dy).toFixed(1);
      fPath += idx === 0 ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
      dfPath += idx === 0 ? `M ${sx} ${dsy}` : ` L ${sx} ${dsy}`;
    });

    // Definite integral shaded polygon between intA and intB
    const aClamped = Math.max(xMin, Math.min(xMax, Math.min(intA, intB)));
    const bClamped = Math.max(xMin, Math.min(xMax, Math.max(intA, intB)));
    let areaPath = "";
    const areaPts = pts.filter((p) => p.x >= aClamped && p.x <= bClamped);
    if (areaPts.length > 1) {
      const zeroY = toSy(0).toFixed(1);
      areaPath = `M ${toSx(areaPts[0].x).toFixed(1)} ${zeroY}`;
      for (const p of areaPts) {
        areaPath += ` L ${toSx(p.x).toFixed(1)} ${toSy(p.y).toFixed(1)}`;
      }
      areaPath += ` L ${toSx(areaPts[areaPts.length - 1].x).toFixed(1)} ${zeroY} Z`;
    }

    // Approximate sign-change roots
    const roots: number[] = [];
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      if (prev.y === 0) roots.push(prev.x);
      else if ((prev.y < 0 && curr.y > 0) || (prev.y > 0 && curr.y < 0)) {
        const t = Math.abs(prev.y) / (Math.abs(prev.y) + Math.abs(curr.y));
        roots.push(prev.x + t * (curr.x - prev.x));
      }
    }

    const valAtProbe = evaluateExpression(expr, { x: probeX });
    const derivAtProbe = numericalDerivative(expr, probeX);
    const integralVal = numericalIntegral(expr, intA, intB);

    return {
      error: null,
      fPath,
      dfPath,
      areaPath,
      yMin,
      yMax,
      valAtProbe,
      derivAtProbe,
      integralVal,
      roots: roots.slice(0, 5),
    };
  }, [expr, xMin, xMax, probeX, intA, intB, showDeriv]);

  const toSx = (x: number) => ((x - xMin) / (xMax - xMin)) * SVG_W;
  const toSy = (y: number) =>
    SVG_H - ((y - analysis.yMin) / (analysis.yMax - analysis.yMin)) * SVG_H;

  return (
    <div className="space-y-8">
      {/* Concept Selector Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WOLFRAM_CONCEPTS.map((c) => {
          const active = c.id === activeConcept.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => loadConcept(c)}
              className={`border p-4 text-left transition-colors ${
                active
                  ? "border-[#191b17] bg-[#191b17] text-[#f4f1e8]"
                  : "border-[#191b17]/20 bg-[#f4f1e8] text-[#191b17] hover:border-[#191b17]"
              }`}
            >
              <span
                className={`block text-[0.62rem] font-bold uppercase tracking-[0.13em] ${
                  active ? "text-[#b7eb2d]" : "text-[#5c6055]"
                }`}
              >
                {c.category}
              </span>
              <span className="mt-1.5 block font-display text-base font-semibold leading-snug">
                {c.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Wolfram Notebook Grid */}
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left: Computational Input + Plot */}
        <div className="border border-[#191b17]/20 bg-[#121510] p-4 text-[#f4f1e8] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">
              <Sigma className="h-4 w-4" /> Computational Plotter
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowDeriv((v) => !v)}
                className={`border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.1em] ${
                  showDeriv
                    ? "border-[#38bdf8] bg-[#38bdf8]/15 text-[#38bdf8]"
                    : "border-white/20 text-[#aeb0a6]"
                }`}
              >
                f&apos;(x) Derivative
              </button>
              <button
                type="button"
                onClick={() => setShowIntegral((v) => !v)}
                className={`border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.1em] ${
                  showIntegral
                    ? "border-[#b7eb2d] bg-[#b7eb2d]/15 text-[#b7eb2d]"
                    : "border-white/20 text-[#aeb0a6]"
                }`}
              >
                ∫ Area [a, b]
              </button>
            </div>
          </div>

          {/* Expression Input */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="font-mono text-sm font-bold text-[#b7eb2d]">f(x) =</span>
            <input
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              aria-label="Mathematical expression in terms of x"
              placeholder="e.g. sin(x) + 0.5*cos(3*x)"
              className="w-full border border-white/20 bg-[#171a14] px-3 py-2 font-mono text-sm text-[#f4f1e8] outline-none focus:border-[#b7eb2d]"
            />
          </div>

          {analysis.error ? (
            <div className="mt-4 border border-red-400/50 bg-red-500/10 p-4 font-mono text-xs text-red-200">
              Syntax error: {analysis.error}
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="mt-4 h-auto w-full border border-white/10 bg-[#171a14]"
              role="img"
              aria-label={`Plot of ${expr}`}
            >
              {/* Zero axes */}
              {analysis.yMin <= 0 && analysis.yMax >= 0 && (
                <line
                  x1={0}
                  y1={toSy(0)}
                  x2={SVG_W}
                  y2={toSy(0)}
                  stroke="rgba(244,241,232,0.28)"
                  strokeWidth="1"
                />
              )}
              {xMin <= 0 && xMax >= 0 && (
                <line
                  x1={toSx(0)}
                  y1={0}
                  x2={toSx(0)}
                  y2={SVG_H}
                  stroke="rgba(244,241,232,0.28)"
                  strokeWidth="1"
                />
              )}

              {/* Definite integral shaded area */}
              {showIntegral && analysis.areaPath && (
                <path d={analysis.areaPath} fill="rgba(183,235,45,0.2)" />
              )}

              {/* Derivative curve */}
              {showDeriv && analysis.dfPath && (
                <path
                  d={analysis.dfPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
              )}

              {/* Primary function curve */}
              {analysis.fPath && (
                <path d={analysis.fPath} fill="none" stroke="#f4f1e8" strokeWidth="2.4" />
              )}

              {/* Probe point */}
              {Number.isFinite(analysis.valAtProbe) && (
                <>
                  <line
                    x1={toSx(probeX)}
                    y1={0}
                    x2={toSx(probeX)}
                    y2={SVG_H}
                    stroke="rgba(183,235,45,0.3)"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={toSx(probeX)}
                    cy={toSy(analysis.valAtProbe)}
                    r="5.5"
                    fill="#b7eb2d"
                    stroke="#121510"
                    strokeWidth="1.8"
                  />
                </>
              )}
            </svg>
          )}

          {/* Sliders for Probe & Integral Bounds */}
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-xs">
              <div className="flex justify-between text-[#aeb0a6]">
                <span>Probe x₀</span>
                <span className="font-mono text-[#f4f1e8]">{probeX.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={xMin}
                max={xMax}
                step={0.05}
                value={probeX}
                onChange={(e) => setProbeX(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-[#b7eb2d]"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between text-[#aeb0a6]">
                <span>Lower bound a</span>
                <span className="font-mono text-[#f4f1e8]">{intA.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={xMin}
                max={xMax}
                step={0.1}
                value={intA}
                onChange={(e) => setIntA(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-[#b7eb2d]"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between text-[#aeb0a6]">
                <span>Upper bound b</span>
                <span className="font-mono text-[#f4f1e8]">{intB.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={xMin}
                max={xMax}
                step={0.1}
                value={intB}
                onChange={(e) => setIntB(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-[#b7eb2d]"
              />
            </label>
          </div>
        </div>

        {/* Right: Wolfram MathWorld Concept Card & Computed Properties */}
        <div className="flex flex-col justify-between gap-6 border border-[#191b17]/20 bg-[#f4f1e8] p-5 sm:p-7">
          <div>
            <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#557609]">
              <BookOpen className="h-4 w-4" /> Concept Reference
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.04em]">
              {activeConcept.title}
            </h3>
            <p className="mt-3 font-serif text-[1.02rem] leading-relaxed text-[#4d5047]">
              {activeConcept.definition}
            </p>

            <div className="mt-4 border border-[#191b17]/20 bg-[#e7e4da] p-3 font-mono text-xs text-[#191b17]">
              {activeConcept.formula}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {activeConcept.related.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#191b17]/20 bg-white/50 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-[#4d5047]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Live Computed Properties */}
          <div className="border-t border-[#191b17]/15 pt-5">
            <div className="mb-3 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              <Sparkles className="h-3.5 w-3.5" /> Computed Properties
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
                <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">
                  f({probeX.toFixed(2)})
                </div>
                <div className="mt-1 font-display text-lg font-semibold">
                  {Number.isFinite(analysis.valAtProbe) ? analysis.valAtProbe.toFixed(4) : "—"}
                </div>
              </div>
              <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
                <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">
                  f&apos;({probeX.toFixed(2)})
                </div>
                <div className="mt-1 font-display text-lg font-semibold">
                  {Number.isFinite(analysis.derivAtProbe) ? analysis.derivAtProbe.toFixed(4) : "—"}
                </div>
              </div>
              <div className="border border-[#191b17] bg-[#191b17] p-3 text-[#f4f1e8]">
                <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">
                  ∫[{intA.toFixed(1)}, {intB.toFixed(1)}] f(x) dx
                </div>
                <div className="mt-1 font-display text-lg font-semibold text-[#b7eb2d]">
                  {Number.isFinite(analysis.integralVal) ? analysis.integralVal.toFixed(4) : "—"}
                </div>
              </div>
              <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
                <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">
                  Detected Roots
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-[#191b17]">
                  {analysis.roots.length > 0
                    ? analysis.roots.map((r) => r.toFixed(2)).join(", ")
                    : "None in domain"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
