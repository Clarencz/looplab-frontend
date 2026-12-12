import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const PRESETS = [0, 30, 45, 60, 90, 135, 180, 270];

export function UnitCircleLab() {
  const [deg, setDeg] = useState<number>(45);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    let frameId: number;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setDeg((prev) => (prev + dt * 42) % 360);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing]);

  const rad = (deg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);
  const tanVal = Math.abs(cosVal) < 1e-4 ? Infinity : sinVal / cosVal;

  // Unit circle SVG coordinates
  const cx = 150;
  const cy = 150;
  const r = 108;
  const px = cx + r * cosVal;
  const py = cy - r * sinVal;

  // Wave SVG coordinates
  const waveW = 340;
  const waveH = 300;
  const wavePadX = 20;
  const waveSpan = waveW - wavePadX * 2;
  const waveCy = waveH / 2;
  const waveAmp = 108;

  const { sinPath, cosPath } = useMemo(() => {
    const steps = 120;
    let sPath = "";
    let cPath = "";
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const x = wavePadX + (i / steps) * waveSpan;
      const sy = waveCy - Math.sin(t) * waveAmp;
      const cyVal = waveCy - Math.cos(t) * waveAmp;
      sPath += i === 0 ? `M ${x.toFixed(1)} ${sy.toFixed(1)}` : ` L ${x.toFixed(1)} ${sy.toFixed(1)}`;
      cPath += i === 0 ? `M ${x.toFixed(1)} ${cyVal.toFixed(1)}` : ` L ${x.toFixed(1)} ${cyVal.toFixed(1)}`;
    }
    return { sinPath: sPath, cosPath: cPath };
  }, [waveSpan, waveCy]);

  const cursorX = wavePadX + (deg / 360) * waveSpan;
  const cursorSinY = waveCy - sinVal * waveAmp;
  const cursorCosY = waveCy - cosVal * waveAmp;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="border border-[#191b17]/20 bg-[#121510] p-4 text-[#f4f1e8] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#aeb0a6]">
          <span>Unit Circle → Wave Projection</span>
          <span className="text-[#b7eb2d]">
            θ = {deg.toFixed(0)}° ({(rad / Math.PI).toFixed(2)}π rad)
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-[300px_1fr]">
          {/* Unit Circle */}
          <svg
            viewBox="0 0 300 300"
            className="h-auto w-full border border-white/10 bg-[#171a14]"
            role="img"
            aria-label={`Unit circle at ${deg.toFixed(0)} degrees`}
          >
            <line x1={20} y1={cy} x2={280} y2={cy} stroke="rgba(244,241,232,0.25)" strokeWidth="1" />
            <line x1={cx} y1={20} x2={cx} y2={280} stroke="rgba(244,241,232,0.25)" strokeWidth="1" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(244,241,232,0.45)" strokeWidth="1.5" />

            {/* Cosine horizontal leg */}
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#38bdf8" strokeWidth="3" />
            {/* Sine vertical leg */}
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#b7eb2d" strokeWidth="3" />
            {/* Radius vector */}
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#f4f1e8" strokeWidth="2" />

            {/* Right angle marker */}
            <circle cx={px} cy={py} r="6" fill="#b7eb2d" stroke="#121510" strokeWidth="2" />
            <circle cx={cx} cy={cy} r="3.5" fill="#f4f1e8" />

            <text x={265} y={cy - 8} fill="rgba(244,241,232,0.5)" fontSize="10">
              +1
            </text>
            <text x={cx + 6} y={32} fill="rgba(244,241,232,0.5)" fontSize="10">
              +1
            </text>
          </svg>

          {/* Sine & Cosine Waves */}
          <svg
            viewBox={`0 0 ${waveW} ${waveH}`}
            className="h-auto w-full border border-white/10 bg-[#171a14]"
            role="img"
            aria-label="Synchronized sine and cosine wave plots"
          >
            <line x1={wavePadX} y1={waveCy} x2={waveW - wavePadX} y2={waveCy} stroke="rgba(244,241,232,0.25)" strokeWidth="1" />
            <line x1={wavePadX} y1={waveCy - waveAmp} x2={waveW - wavePadX} y2={waveCy - waveAmp} stroke="rgba(244,241,232,0.08)" strokeDasharray="4 4" />
            <line x1={wavePadX} y1={waveCy + waveAmp} x2={waveW - wavePadX} y2={waveCy + waveAmp} stroke="rgba(244,241,232,0.08)" strokeDasharray="4 4" />

            {/* Cosine & Sine curves */}
            <path d={cosPath} fill="none" stroke="#38bdf8" strokeWidth="1.8" opacity="0.7" />
            <path d={sinPath} fill="none" stroke="#b7eb2d" strokeWidth="2.4" />

            {/* Synced vertical cursor */}
            <line x1={cursorX} y1={24} x2={cursorX} y2={waveH - 24} stroke="rgba(244,241,232,0.4)" strokeDasharray="3 3" />
            <circle cx={cursorX} cy={cursorCosY} r="4.5" fill="#38bdf8" />
            <circle cx={cursorX} cy={cursorSinY} r="5.5" fill="#b7eb2d" stroke="#121510" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-[0.72rem] text-[#d9d9d0]">
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 bg-[#b7eb2d]" /> sin(θ) — vertical height
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 bg-[#38bdf8]" /> cos(θ) — horizontal projection
          </span>
        </div>
      </div>

      {/* Controls & Readouts */}
      <div className="flex flex-col justify-between gap-6 border border-[#191b17]/20 bg-[#f4f1e8] p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              Angle Control
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 border border-[#191b17] bg-[#b7eb2d] px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#15170f]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Animate"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setDeg(45);
                }}
                className="inline-flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[#191b17] hover:text-[#557609]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <label className="mt-5 block">
            <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.1em]">
              <span>Angle θ</span>
              <span className="font-mono">{deg.toFixed(0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={deg}
              onChange={(e) => {
                setPlaying(false);
                setDeg(parseFloat(e.target.value));
              }}
              className="mt-2 w-full accent-[#191b17]"
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setDeg(preset);
                }}
                className={`border px-2.5 py-1 text-xs font-semibold ${
                  Math.round(deg) === preset
                    ? "border-[#191b17] bg-[#191b17] text-[#b7eb2d]"
                    : "border-[#191b17]/20 bg-[#e7e4da] text-[#191b17] hover:border-[#191b17]"
                }`}
              >
                {preset}°
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#191b17]/15 pt-5">
          <div className="grid grid-cols-3 gap-2">
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">sin(θ)</div>
              <div className="mt-1 font-display text-lg font-semibold">{sinVal.toFixed(3)}</div>
            </div>
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">cos(θ)</div>
              <div className="mt-1 font-display text-lg font-semibold">{cosVal.toFixed(3)}</div>
            </div>
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">tan(θ)</div>
              <div className="mt-1 font-display text-lg font-semibold">
                {Number.isFinite(tanVal) ? tanVal.toFixed(2) : "∞"}
              </div>
            </div>
          </div>

          <div className="mt-3 border border-[#191b17] bg-[#191b17] p-3 text-xs text-[#f4f1e8]">
            <span className="font-semibold uppercase tracking-[0.12em] text-[#b7eb2d]">Pythagorean Identity: </span>
            <span className="font-mono">
              sin²(θ) + cos²(θ) = {(sinVal * sinVal + cosVal * cosVal).toFixed(3)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
