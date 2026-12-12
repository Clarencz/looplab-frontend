import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";

function binomialCoeff(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

function binomialPmf(n: number, p: number, k: number): number {
  return binomialCoeff(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

const SVG_W = 560;
const SVG_H = 340;
const PAD_L = 42;
const PAD_R = 16;
const PAD_T = 24;
const PAD_B = 34;

export function ProbabilityLab() {
  const [n, setN] = useState<number>(12);
  const [p, setP] = useState<number>(0.5);
  const [counts, setCounts] = useState<number[]>(() => Array(25).fill(0));
  const [totalRuns, setTotalRuns] = useState<number>(0);

  const theoretical = useMemo(() => {
    return Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, p, k));
  }, [n, p]);

  const maxProb = useMemo(() => {
    const maxTheo = Math.max(...theoretical, 0.05);
    const maxEmp =
      totalRuns > 0
        ? Math.max(...counts.slice(0, n + 1).map((c) => c / totalRuns), 0)
        : 0;
    return Math.max(maxTheo, maxEmp) * 1.15;
  }, [theoretical, counts, n, totalRuns]);

  const runSimulation = (trials: number) => {
    setCounts((prev) => {
      const next = [...prev];
      for (let t = 0; t < trials; t++) {
        let successes = 0;
        for (let i = 0; i < n; i++) {
          if (Math.random() < p) successes++;
        }
        next[successes] = (next[successes] ?? 0) + 1;
      }
      return next;
    });
    setTotalRuns((prev) => prev + trials);
  };

  const resetSim = () => {
    setCounts(Array(25).fill(0));
    setTotalRuns(0);
  };

  const handleNChange = (newN: number) => {
    setN(newN);
    resetSim();
  };

  const handlePChange = (newP: number) => {
    setP(newP);
    resetSim();
  };

  const theoreticalMean = n * p;
  const stdDev = Math.sqrt(n * p * (1 - p));
  const empiricalMean = useMemo(() => {
    if (totalRuns === 0) return null;
    let sum = 0;
    for (let k = 0; k <= n; k++) {
      sum += k * (counts[k] ?? 0);
    }
    return sum / totalRuns;
  }, [counts, n, totalRuns]);

  const plotW = SVG_W - PAD_L - PAD_R;
  const plotH = SVG_H - PAD_T - PAD_B;
  const slotW = plotW / (n + 1);
  const barW = Math.max(4, slotW * 0.72);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="border border-[#191b17]/20 bg-[#121510] p-4 text-[#f4f1e8] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#aeb0a6]">
          <span>Binomial(n={n}, p={p.toFixed(2)}) — Theory vs. Simulation</span>
          <span className="text-[#b7eb2d]">{totalRuns.toLocaleString()} experiments</span>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full border border-white/10 bg-[#171a14]"
          role="img"
          aria-label={`Binomial distribution chart for n=${n} and p=${p.toFixed(2)}`}
        >
          {/* Baseline */}
          <line
            x1={PAD_L}
            y1={SVG_H - PAD_B}
            x2={SVG_W - PAD_R}
            y2={SVG_H - PAD_B}
            stroke="rgba(244,241,232,0.35)"
            strokeWidth="1.2"
          />

          {/* Y-axis max label */}
          <text x={PAD_L - 6} y={PAD_T + 8} textAnchor="end" fill="rgba(244,241,232,0.5)" fontSize="10">
            {(maxProb * 100).toFixed(0)}%
          </text>
          <text x={PAD_L - 6} y={SVG_H - PAD_B} textAnchor="end" fill="rgba(244,241,232,0.5)" fontSize="10">
            0%
          </text>

          {theoretical.map((prob, k) => {
            const x = PAD_L + k * slotW + (slotW - barW) / 2;
            const theoH = (prob / maxProb) * plotH;
            const theoY = SVG_H - PAD_B - theoH;

            const empProb = totalRuns > 0 ? (counts[k] ?? 0) / totalRuns : 0;
            const empH = (empProb / maxProb) * plotH;
            const empY = SVG_H - PAD_B - empH;

            const showLabel = n <= 14 || k % 2 === 0;

            return (
              <g key={k}>
                {/* Empirical simulated bar */}
                {totalRuns > 0 && (
                  <rect
                    x={x}
                    y={empY}
                    width={barW}
                    height={empH}
                    fill="rgba(183,235,45,0.75)"
                  />
                )}

                {/* Theoretical PMF outline */}
                <rect
                  x={x}
                  y={theoY}
                  width={barW}
                  height={theoH}
                  fill="none"
                  stroke="#f4f1e8"
                  strokeWidth="1.4"
                />

                {showLabel && (
                  <text
                    x={x + barW / 2}
                    y={SVG_H - PAD_B + 15}
                    textAnchor="middle"
                    fill="rgba(244,241,232,0.6)"
                    fontSize="10"
                  >
                    {k}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-[0.72rem] text-[#d9d9d0]">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 border border-[#f4f1e8]" /> Theoretical PMF P(X = k)
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 bg-[#b7eb2d]" /> Simulated Empirical Frequency
          </span>
        </div>
      </div>

      {/* Controls & Statistics */}
      <div className="flex flex-col justify-between gap-6 border border-[#191b17]/20 bg-[#f4f1e8] p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              Distribution Parameters
            </span>
            <button
              type="button"
              onClick={resetSim}
              className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#191b17] hover:text-[#557609]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear Runs
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <label className="block">
              <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.1em]">
                <span>Trials per experiment (n)</span>
                <span className="font-mono">{n}</span>
              </div>
              <input
                type="range"
                min={2}
                max={24}
                step={1}
                value={n}
                onChange={(e) => handleNChange(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-[#191b17]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.1em]">
                <span>Success probability (p)</span>
                <span className="font-mono">{p.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={p}
                onChange={(e) => handlePChange(parseFloat(e.target.value))}
                className="mt-2 w-full accent-[#191b17]"
              />
            </label>
          </div>

          <div className="mt-6">
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
              Run Live Simulation
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[1, 100, 1000].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => runSimulation(count)}
                  className="inline-flex items-center justify-center gap-1.5 border border-[#191b17] bg-[#b7eb2d] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#15170f] transition-transform hover:-translate-y-0.5 hover:bg-[#d2f776]"
                >
                  <Play className="h-3 w-3" /> +{count}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-[#191b17]/15 pt-5">
          <div className="grid grid-cols-3 gap-2">
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">E[X] = np</div>
              <div className="mt-1 font-display text-lg font-semibold">{theoreticalMean.toFixed(2)}</div>
            </div>
            <div className="border border-[#191b17]/15 bg-[#e7e4da] p-3">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#5c6055]">Std Dev σ</div>
              <div className="mt-1 font-display text-lg font-semibold">{stdDev.toFixed(2)}</div>
            </div>
            <div className="border border-[#191b17] bg-[#191b17] p-3 text-[#f4f1e8]">
              <div className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">Sample Mean</div>
              <div className="mt-1 font-display text-lg font-semibold text-[#b7eb2d]">
                {empiricalMean !== null ? empiricalMean.toFixed(2) : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
