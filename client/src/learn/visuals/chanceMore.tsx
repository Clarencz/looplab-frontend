import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { MUTED } from "../palette";

/* ---------- Counting: fill k slots from n things ---------- */

const LETTERS = "ABCDEF";

function arrangements(items: string[], k: number): string[] {
  if (k === 0) return [""];
  const out: string[] = [];
  items.forEach((it, i) => {
    const rest = items.filter((_, j) => j !== i);
    for (const tail of arrangements(rest, k - 1)) out.push(it + tail);
  });
  return out;
}

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

export function Arrangements() {
  const cp = useColor("perm");
  const cc = useColor("comb");
  const ck = useColor("kfact");
  const [n, setN] = useState(4);
  const [k, setK] = useState(2);
  const [ordered, setOrdered] = useState(true);
  const kk = Math.min(k, n);
  const items = LETTERS.slice(0, n).split("");
  const perms = arrangements(items, kk);
  const groups = new Map<string, string[]>();
  for (const p of perms) {
    const key = p.split("").sort().join("");
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const P = perms.length;
  const C = groups.size;
  usePublish({ n, k: kk, perms: P, combos: C, kfact: fact(kk), mode: ordered ? "order matters" : "order doesn't matter" });
  const SHOW = 60;
  return (
    <Panel
      controls={
        <>
          <Slider label="things to choose from n" value={n} min={2} max={6} step={1} onChange={(v) => { setN(v); setK((x) => Math.min(x, v)); }} format={(v) => String(v)} />
          <Slider label="slots to fill k" value={kk} min={1} max={n} step={1} onChange={setK} format={(v) => String(v)} />
          <div className="flex gap-2">
            <Btn active={ordered} onClick={() => setOrdered(true)}>
              Order matters
            </Btn>
            <Btn active={!ordered} onClick={() => setOrdered(false)}>
              Order doesn't
            </Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "arrangements", value: P, color: cp },
            { label: "orders of one group", value: `${kk}! = ${fact(kk)}`, color: ck },
            { label: "groups", value: C, color: cc },
          ]}
        />
      }
    >
      <div className="space-y-4 bg-[#fbfaf5] p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-2 font-mono">
          {Array.from({ length: kk }, (_, i) => (
            <div key={i} className="flex items-end gap-2">
              {i > 0 && <span className="pb-2 text-[#6b6e64]">×</span>}
              <div className="text-center">
                <div className="grid h-12 w-12 place-items-center border-2 text-lg font-bold" style={{ borderColor: cp, color: cp }}>
                  {n - i}
                </div>
                <div className="mt-1 text-[0.6rem] uppercase tracking-[0.1em] text-[#6b6e64]">slot {i + 1}</div>
              </div>
            </div>
          ))}
          <span className="pb-6 text-lg">
            = <strong style={{ color: cp }}>{P}</strong>
          </span>
          {!ordered && (
            <span className="pb-6 text-lg">
              ÷ <strong style={{ color: ck }}>{fact(kk)}</strong> = <strong style={{ color: cc }}>{C}</strong>
            </span>
          )}
        </div>
        {ordered ? (
          <ul className="flex flex-wrap gap-1.5 font-mono text-sm">
            {perms.slice(0, SHOW).map((p) => (
              <li key={p} className="border px-1.5 py-0.5" style={{ borderColor: `${cp}55` }}>
                {p}
              </li>
            ))}
            {P > SHOW && <li className="px-1.5 py-0.5 text-[#6b6e64]">+ {P - SHOW} more</li>}
          </ul>
        ) : (
          <ul className="grid gap-1.5 font-mono text-sm sm:grid-cols-2">
            {Array.from(groups.entries())
              .slice(0, 20)
              .map(([key, ps]) => (
                <li key={key} className="flex items-center gap-2 border bg-white px-2 py-1" style={{ borderColor: `${cc}66` }}>
                  <strong style={{ color: cc }}>{`{${key.split("").join(", ")}}`}</strong>
                  <span className="truncate text-xs text-[#6b6e64]">
                    {ps.length <= 6 ? ps.join(" ") : `${ps.slice(0, 5).join(" ")} …`}
                  </span>
                  <span className="ml-auto text-xs" style={{ color: ck }}>
                    ×{ps.length}
                  </span>
                </li>
              ))}
            {C > 20 && <li className="px-1.5 py-0.5 text-[#6b6e64]">+ {C - 20} more groups</li>}
          </ul>
        )}
      </div>
    </Panel>
  );
}

/* ---------- Expected value: a game, played many times ---------- */

const PRIZES = [10, 2, -5];

export function PayoffGame() {
  const cev = useColor("ev");
  const cavg = useColor("avg");
  const w = useEmphasis();
  const [p1, setP1] = useState(0.2);
  const [p2, setP2] = useState(0.3);
  const p3 = Math.max(0, 1 - p1 - p2);
  const ev = PRIZES[0] * p1 + PRIZES[1] * p2 + PRIZES[2] * p3;
  const [totals, setTotals] = useState<number[]>([]);
  const n = totals.length;
  const avg = n ? totals[n - 1] / n : NaN;
  usePublish({ p1, p2, p3: +p3.toFixed(2), ev: +ev.toFixed(2), plays: n, avg: n ? +avg.toFixed(2) : "—" });
  const play = (k: number) =>
    setTotals((t) => {
      const out = [...t];
      let s = out.length ? out[out.length - 1] : 0;
      for (let i = 0; i < k && out.length < 5000; i++) {
        const u = Math.random();
        s += u < p1 ? PRIZES[0] : u < p1 + p2 ? PRIZES[1] : PRIZES[2];
        out.push(s);
      }
      return out;
    });
  const setA = (v: number) => {
    setP1(v);
    if (v + p2 > 1) setP2(+(1 - v).toFixed(2));
    setTotals([]);
  };
  const setB = (v: number) => {
    setP2(v);
    if (p1 + v > 1) setP1(+(1 - v).toFixed(2));
    setTotals([]);
  };
  const N = Math.max(20, n);
  const frame = makeFrame(0, N, -6, 11, 560, 320, 32);
  let d = "";
  const stride = Math.max(1, Math.floor(n / 600));
  for (let i = 0; i < n; i += stride) d += `${i ? "L" : "M"}${frame.X(i + 1)} ${frame.Y(Math.max(-6, Math.min(11, totals[i] / (i + 1))))}`;
  return (
    <Panel
      controls={
        <>
          <div>
            <div className="mb-1 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-[#6b6e64]">The spinner</div>
            <div className="flex h-8 w-full overflow-hidden border border-[#191b17]/30 font-mono text-[0.7rem] font-bold text-white">
              <div style={{ width: `${p1 * 100}%` }} className="grid place-items-center bg-[#4d7c0f]">{p1 >= 0.1 && "+$10"}</div>
              <div style={{ width: `${p2 * 100}%` }} className="grid place-items-center bg-[#0284c7]">{p2 >= 0.1 && "+$2"}</div>
              <div style={{ width: `${p3 * 100}%` }} className="grid place-items-center bg-[#be123c]">{p3 >= 0.1 && "−$5"}</div>
            </div>
          </div>
          <Slider label="chance of +$10" value={p1} min={0} max={1} step={0.05} onChange={setA} />
          <Slider label="chance of +$2" value={p2} min={0} max={1} step={0.05} onChange={setB} />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => play(1)}>Play once</Btn>
            <Btn onClick={() => play(10)}>Play 10</Btn>
            <Btn onClick={() => play(500)}>Play 500</Btn>
            <Btn onClick={() => setTotals([])}>Start over</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "chance of −$5", value: n2(p3) },
            { label: "expected value", value: `$${n2(ev)}`, color: cev },
            { label: `average of ${n} plays`, value: n ? `$${n2(avg)}` : "—", color: cavg },
          ]}
        />
      }
    >
      <Stage frame={frame} step={niceTick(N)} stepY={2} label="Running average winnings per play against the expected value">
        <Seg x1={0} y1={ev} x2={N} y2={ev} color={cev} width={w("ev", 2)} dash="6 4" />
        <Label x={N} y={ev} dy={-6} anchor="end" color={cev}>
          expected value ${n2(ev)}
        </Label>
        <path d={d} fill="none" stroke={cavg} strokeWidth={w("avg", 2)} />
        {n === 0 && (
          <Label x={N / 2} y={8.5} color={MUTED}>
            Press a play button
          </Label>
        )}
      </Stage>
    </Panel>
  );
}

function niceTick(N: number) {
  const raw = N / 8;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const m = raw / mag;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * mag;
}

/* ---------- Confidence intervals: a net cast again and again ---------- */

interface Draw {
  phat: number;
  margin: number;
  hit: boolean;
}

export function IntervalNet() {
  const ci = useColor("interval");
  const ct = useColor("truth");
  const cm = useColor("miss");
  const w = useEmphasis();
  const [p, setP] = useState(0.4);
  const [n, setN] = useState(100);
  const [draws, setDraws] = useState<Draw[]>([]);
  const last = draws[draws.length - 1];
  const hits = draws.filter((d) => d.hit).length;
  usePublish({
    p,
    n,
    phat: last ? +last.phat.toFixed(3) : "—",
    margin: last ? +last.margin.toFixed(3) : "—",
    hits,
    total: draws.length,
    rate: draws.length ? `${Math.round((100 * hits) / draws.length)}%` : "—",
  });
  const sample = (k: number) =>
    setDraws((ds) => {
      const out = [...ds];
      for (let j = 0; j < k; j++) {
        let s = 0;
        for (let i = 0; i < n; i++) if (Math.random() < p) s++;
        const phat = s / n;
        const margin = 1.96 * Math.sqrt((phat * (1 - phat)) / n);
        out.push({ phat, margin, hit: Math.abs(phat - p) <= margin });
      }
      return out.slice(-2000);
    });
  const reset = () => setDraws([]);
  const shown = draws.slice(-40);
  const frame = makeFrame(0, 1, 0, 43.5, 560, 420, 24);
  return (
    <Panel
      controls={
        <>
          <Slider label="true proportion p (hidden in real life)" value={p} min={0.1} max={0.9} step={0.05} onChange={(v) => { setP(v); reset(); }} color={ct} />
          <Slider label="sample size n" value={n} min={20} max={2000} step={20} onChange={(v) => { setN(v); reset(); }} color={ci} format={(v) => String(v)} />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => sample(1)}>Take a sample</Btn>
            <Btn onClick={() => sample(20)}>20 samples</Btn>
            <Btn onClick={() => sample(100)}>100 samples</Btn>
            <Btn onClick={reset}>Clear</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "latest estimate p̂", value: last ? n2(last.phat, 3) : "—", color: ci },
            { label: "margin ±", value: last ? n2(last.margin, 3) : "—", color: ci },
            { label: "nets that caught p", value: draws.length ? `${hits} of ${draws.length} (${Math.round((100 * hits) / draws.length)}%)` : "—" },
          ]}
        />
      }
    >
      <Stage frame={frame} step={0.1} stepY={10} grid axes={false} label="The latest 40 confidence intervals, with the true proportion as a vertical line">
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => (
          <Label key={t} x={t} y={0} dy={14} color={MUTED} size={10}>
            {t}
          </Label>
        ))}
        {shown.map((d, i) => {
          const y = 40 - i;
          const col = d.hit ? ci : cm;
          return (
            <g key={draws.length - shown.length + i}>
              <Seg x1={Math.max(0, d.phat - d.margin)} y1={y} x2={Math.min(1, d.phat + d.margin)} y2={y} color={col} width={w(d.hit ? "interval" : "miss", 3)} />
              <circle cx={frame.X(d.phat)} cy={frame.Y(y)} r={2.5} fill={col} />
            </g>
          );
        })}
        <Seg x1={p} y1={0.5} x2={p} y2={42} color={ct} width={w("truth", 2)} dash="5 3" />
        <Label x={p} y={42} dy={-3} color={ct}>
          true p = {n2(p)}
        </Label>
        {draws.length === 0 && (
          <Label x={0.5} y={22} color={MUTED}>
            Take a sample to cast your first net
          </Label>
        )}
      </Stage>
    </Panel>
  );
}
