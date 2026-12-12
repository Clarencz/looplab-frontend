import { useMemo, useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/* ---------- Probability as long-run frequency ---------- */

export function CoinRuns() {
  const cp = useColor("p");
  const cf = useColor("freq");
  const [p, setP] = useState(0.5);
  const [flips, setFlips] = useState<number[]>([]); // running count of heads after each flip
  const heads = flips.length ? flips[flips.length - 1] : 0;
  const n = flips.length;
  const freq = n ? heads / n : NaN;
  usePublish({ n, heads, freq: n ? +freq.toFixed(3) : "—", p });

  const flip = (k: number) =>
    setFlips((f) => {
      const out = [...f];
      let h = out.length ? out[out.length - 1] : 0;
      for (let i = 0; i < k && out.length < 5000; i++) {
        if (Math.random() < p) h++;
        out.push(h);
      }
      return out;
    });

  const N = Math.max(20, n);
  const frame = makeFrame(0, N, 0, 1, 560, 320, 32);
  let d = "";
  const stride = Math.max(1, Math.floor(n / 600));
  for (let i = 0; i < n; i += stride) d += `${i ? "L" : "M"}${frame.X(i + 1)} ${frame.Y(flips[i] / (i + 1))}`;
  return (
    <Panel
      controls={
        <>
          <Slider
            label="chance of heads p"
            value={p}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={(v) => {
              setP(v);
              setFlips([]);
            }}
            color={cp}
          />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => flip(1)}>Flip 1</Btn>
            <Btn onClick={() => flip(10)}>Flip 10</Btn>
            <Btn onClick={() => flip(100)}>Flip 100</Btn>
            <Btn onClick={() => flip(1000)}>Flip 1000</Btn>
            <Btn onClick={() => setFlips([])}>Start over</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "flips", value: n },
            { label: "heads", value: heads },
            { label: "fraction heads", value: n ? freq.toFixed(3) : "—", color: cf },
            { label: "p", value: p.toFixed(2), color: cp },
          ]}
        />
      }
    >
      <Stage frame={frame} step={N / 10} stepY={0.25} label="Fraction of heads after each flip">
        <Seg x1={0} y1={p} x2={N} y2={p} color={cp} width={2} dash="6 4" />
        <path d={d} fill="none" stroke={cf} strokeWidth={2} />
        {n === 0 && (
          <Label x={N / 2} y={0.75} color={MUTED}>
            Press a flip button
          </Label>
        )}
      </Stage>
    </Panel>
  );
}

/* ---------- Bayes: a crowd of 1000 people ---------- */

export function PeopleGrid() {
  const csick = useColor("sick");
  const cfp = useColor("falsepos");
  const w = useEmphasis();
  const [prev, setPrev] = useState(0.02);
  const [sens, setSens] = useState(0.9);
  const [fpr, setFpr] = useState(0.05);
  const N = 1000;
  const sick = Math.round(N * prev);
  const tp = Math.round(sick * sens);
  const fp = Math.round((N - sick) * fpr);
  const ppv = tp + fp ? tp / (tp + fp) : 0;
  usePublish({ sick, tp, fp, positives: tp + fp, ppv: +(ppv * 100).toFixed(1) });
  const cols = 40;
  const size = 12;
  return (
    <Panel
      controls={
        <>
          <Slider label="how common the illness is" value={prev} min={0.001} max={0.3} step={0.001} onChange={setPrev} color={csick} format={(v) => `${(v * 100).toFixed(1)}%`} />
          <Slider label="test catches the ill" value={sens} min={0.5} max={1} step={0.01} onChange={setSens} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="false alarms on the healthy" value={fpr} min={0} max={0.2} step={0.005} onChange={setFpr} color={cfp} format={(v) => `${(v * 100).toFixed(1)}%`} />
        </>
      }
      readout={
        <Readout
          items={[
            { label: "ill & positive", value: tp, color: csick },
            { label: "healthy & positive", value: fp, color: cfp },
            { label: "chance you're ill if positive", value: `${(ppv * 100).toFixed(1)}%` },
          ]}
        />
      }
    >
      <svg viewBox={`0 0 ${cols * size + 8} ${(N / cols) * size + 8}`} className="h-auto w-full bg-[#fbfaf5]" role="img" aria-label={`1000 people: ${sick} ill, ${tp + fp} test positive`}>
        {Array.from({ length: N }, (_, i) => {
          const isSick = i < sick;
          const pos = isSick ? i < tp : i - sick < fp;
          const x = 4 + (i % cols) * size;
          const y = 4 + Math.floor(i / cols) * size;
          const color = isSick ? csick : pos ? cfp : "#cfcbbf";
          return pos ? (
            <rect key={i} x={x + 1} y={y + 1} width={size - 2} height={size - 2} fill={color} stroke={INK} strokeWidth={isSick ? w("sick", 1) : w("falsepos", 1)} />
          ) : (
            <circle key={i} cx={x + size / 2} cy={y + size / 2} r={size / 2 - 2.5} fill={isSick ? `${color}66` : color} />
          );
        })}
      </svg>
      <p className="border-t border-[#191b17]/10 bg-[#f4f1e8] px-3 py-2 text-xs text-[#4d5047]">
        Squares tested positive. Coloured red: actually ill. Orange: healthy people the test flagged by mistake.
      </p>
    </Panel>
  );
}

/* ---------- Mean as a balance point, spread as typical distance ---------- */

const frameB = makeFrame(0, 10, -1.4, 2.2, 560, 260, 24);

export function BalanceBeam() {
  const cm = useColor("mean");
  const csd = useColor("spread");
  const w = useEmphasis();
  const [xs, setXs] = useState([1.5, 3, 3.5, 5, 6.5, 8]);
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (xs.length - 1));
  const left = xs.filter((x) => x < mean).reduce((a, x) => a + (mean - x), 0);
  usePublish({ mean: +mean.toFixed(2), sd: +sd.toFixed(2), pull: +left.toFixed(2) });
  return (
    <Panel
      readout={
        <Readout
          items={[
            { label: "mean", value: n2(mean), color: cm },
            { label: "standard deviation", value: n2(sd), color: csd },
            { label: "pull left = pull right", value: n2(left) },
          ]}
        />
      }
      controls={
        <>
          <p className="text-sm text-[#4d5047]">Drag the weights along the beam. The triangle always sits where the beam balances.</p>
          <Btn onClick={() => setXs([4.5, 4.8, 5, 5.2, 5.5, 5])}>Bunch them up</Btn>
          <Btn onClick={() => setXs([0.5, 1, 5, 9, 9.5, 5])}>Spread them out</Btn>
        </>
      }
    >
      <Stage frame={frameB} grid={false} axes={false} label="Data points as weights on a beam balanced at the mean">
        <Seg x1={0} y1={0} x2={10} y2={0} color={INK} width={4} />
        {Array.from({ length: 11 }, (_, k) => (
          <Label key={k} x={k} y={0} dy={16} color={MUTED} size={10} weight={400}>
            {k}
          </Label>
        ))}
        <path d={`M${frameB.X(mean)} ${frameB.Y(0) + 3} l-14 26 h28 z`} fill={cm} />
        <rect x={frameB.X(mean - sd)} y={frameB.Y(-0.95)} width={frameB.X(mean + sd) - frameB.X(mean - sd)} height={6} fill={csd} opacity={w("spread", 1) > 1 ? 0.9 : 0.55} />
        <Label x={mean} y={-1.25} color={csd} size={11}>
          ±1 standard deviation
        </Label>
        {xs.map((x, i) => (
          <g key={i}>
            <Seg x1={mean} y1={0.35 + i * 0.26} x2={x} y2={0.35 + i * 0.26} color={x < mean ? "#be123c" : "#0284c7"} width={1.5} />
            <Handle x={x} y={0.35 + i * 0.26} r={6} label={`data point ${i + 1}`} onMove={(nx) => setXs((a) => a.map((v, j) => (j === i ? Math.round(nx * 10) / 10 : v)))} constrain={(nx) => [nx, 0.35 + i * 0.26]} />
          </g>
        ))}
      </Stage>
    </Panel>
  );
}

/* ---------- Least squares: literally squares ---------- */

const frameLS = makeFrame(0, 10, 0, 10, 460, 460, 20);

export function ResidualSquares() {
  const cl = useColor("line");
  const cs = useColor("squares");
  const [pts, setPts] = useState<[number, number][]>([
    [1, 2],
    [3, 3.5],
    [4.5, 3],
    [6, 6],
    [8.5, 7],
  ]);
  const best = useMemo(() => {
    const n = pts.length;
    const mx = pts.reduce((a, p) => a + p[0], 0) / n;
    const my = pts.reduce((a, p) => a + p[1], 0) / n;
    const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
    const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
    const m = sxx ? sxy / sxx : 0;
    return { m, b: my - m * mx };
  }, [pts]);
  const [mode, setMode] = useState<"mine" | "best">("mine");
  const [m, setM] = useState(0.4);
  const [b, setB] = useState(2.5);
  const line = mode === "best" ? best : { m, b };
  const sse = pts.reduce((a, p) => a + (p[1] - (line.m * p[0] + line.b)) ** 2, 0);
  const bestSse = pts.reduce((a, p) => a + (p[1] - (best.m * p[0] + best.b)) ** 2, 0);
  usePublish({ sse: +sse.toFixed(2), best: +bestSse.toFixed(2), m: +line.m.toFixed(2), b: +line.b.toFixed(2) });
  return (
    <Panel
      controls={
        <>
          <div className="flex gap-2">
            <Btn active={mode === "mine"} onClick={() => setMode("mine")}>
              My line
            </Btn>
            <Btn active={mode === "best"} onClick={() => setMode("best")}>
              Best line
            </Btn>
          </div>
          {mode === "mine" && (
            <>
              <Slider label="slope" value={m} min={-1} max={2} step={0.01} onChange={setM} color={cl} />
              <Slider label="intercept" value={b} min={-3} max={8} step={0.05} onChange={setB} color={cl} />
            </>
          )}
          <p className="text-sm text-[#4d5047]">Drag the data points too.</p>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "total square area", value: n2(sse), color: cs },
            { label: "smallest possible", value: n2(bestSse) },
          ]}
        />
      }
    >
      <Stage frame={frameLS} step={1} label="Data points, a line, and squares built on each vertical miss">
        {pts.map(([x, y], i) => {
          const r = y - (line.m * x + line.b);
          const side = frameLS.X(Math.abs(r)) - frameLS.X(0);
          const top = Math.max(y, y - r);
          return (
            <rect key={`s${i}`} x={frameLS.X(x)} y={frameLS.Y(top)} width={side} height={side} fill={cs} fillOpacity={0.18} stroke={cs} strokeWidth={1} />
          );
        })}
        <Plot f={(x) => line.m * x + line.b} color={cl} width={2.5} />
        {pts.map(([x, y], i) => (
          <Seg key={`r${i}`} x1={x} y1={y} x2={x} y2={line.m * x + line.b} color={cs} width={2} />
        ))}
        {pts.map(([x, y], i) => (
          <Handle key={i} x={x} y={y} r={6} label={`data point ${i + 1}`} onMove={(nx, ny) => setPts((a) => a.map((p, j) => (j === i ? [nx, ny] : p)))} />
        ))}
      </Stage>
    </Panel>
  );
}
