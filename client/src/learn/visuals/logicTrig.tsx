import { useState } from "react";
import { primeFactors } from "@shared/math/engine";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/* ---------- Logic: two switches and the sentences built from them ---------- */

const tf = (b: boolean) => (b ? "true" : "false");

function Switch({ name, on, set, color }: { name: string; on: boolean; set: (v: boolean) => void; color: string }){
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${name} is ${tf(on)}`}
      onClick={() => set(!on)}
      className="flex items-center gap-3 border-2 bg-white px-3 py-2 text-left"
      style={{ borderColor: color }}
    >
      <span className="font-mono text-lg font-bold" style={{ color }}>
        {name}
      </span>
      <span className={`relative h-6 w-11 rounded-full transition-colors`} style={{ background: on ? color : "#d6d3c8" }}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span className="w-10 font-mono text-sm">{tf(on)}</span>
    </button>
  );
}

export function TruthSwitches() {
  const cp = useColor("p");
  const cq = useColor("q");
  const cres = useColor("result");
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);
  const rows: { label: string; value: (p: boolean, q: boolean) => boolean; note?: string }[] = [
    { label: "P and Q", value: (p, q) => p && q },
    { label: "P or Q", value: (p, q) => p || q, note: "inclusive: both counts" },
    { label: "not P", value: (p) => !p },
    { label: "if P then Q", value: (p, q) => !p || q, note: "only false when P holds and Q fails" },
    { label: "not (P and Q)", value: (p, q) => !(p && q) },
    { label: "(not P) or (not Q)", value: (p, q) => !p || !q },
  ];
  usePublish({
    p: tf(p),
    q: tf(q),
    and: tf(p && q),
    or: tf(p || q),
    implies: tf(!p || q),
    notand: tf(!(p && q)),
    demorgan: tf(!p || !q),
  });
  return (
    <Panel
      controls={
        <>
          <Switch name="P" on={p} set={setP} color={cp} />
          <Switch name="Q" on={q} set={setQ} color={cq} />
          <p className="text-sm text-[#4d5047]">Or click a row of the table to jump to that case.</p>
        </>
      }
    >
      <div className="grid gap-5 bg-[#fbfaf5] p-4 sm:p-5">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {rows.map((r) => {
            const v = r.value(p, q);
            return (
              <li key={r.label} className="flex items-center justify-between gap-3 border border-[#191b17]/12 bg-white px-3 py-2">
                <span>
                  <span className="font-mono text-sm font-semibold">{r.label}</span>
                  {r.note && <span className="block text-[0.68rem] text-[#6b6e64]">{r.note}</span>}
                </span>
                <span
                  className="min-w-[3.6rem] px-2 py-0.5 text-center font-mono text-xs font-bold uppercase"
                  style={v ? { background: cres, color: "#fff" } : { background: "#e7e4da", color: "#6b6e64" }}
                >
                  {tf(v)}
                </span>
              </li>
            );
          })}
        </ul>
        <table className="w-full border-collapse text-center font-mono text-sm">
          <caption className="mb-1 text-left text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#6b6e64]">Every case at once: the truth table</caption>
          <thead>
            <tr className="border-b-2 border-[#191b17]">
              <th className="w-10" style={{ color: cp }}>P</th>
              <th className="w-10" style={{ color: cq }}>Q</th>
              <th>P and Q</th>
              <th>P or Q</th>
              <th>if P then Q</th>
            </tr>
          </thead>
          <tbody>
            {[
              [true, true],
              [true, false],
              [false, true],
              [false, false],
            ].map(([rp, rq]) => {
              const here = rp === p && rq === q;
              return (
                <tr
                  key={`${rp}${rq}`}
                  onClick={() => {
                    setP(rp);
                    setQ(rq);
                  }}
                  className={`cursor-pointer border-b border-[#191b17]/10 ${here ? "bg-[#191b17] text-[#f4f1e8]" : "hover:bg-white"}`}
                >
                  <td className="py-1.5">{rp ? "T" : "F"}</td>
                  <td>{rq ? "T" : "F"}</td>
                  <td>{rp && rq ? "T" : "F"}</td>
                  <td>{rp || rq ? "T" : "F"}</td>
                  <td>{!rp || rq ? "T" : "F"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/* ---------- Contradiction: Euclid's escape from any finite list of primes ---------- */

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23];

export function PrimeEscape() {
  const cl = useColor("list");
  const cn = useColor("n");
  const cnew = useColor("fresh");
  const [list, setList] = useState<number[]>([2, 3, 5]);
  const product = list.reduce((a, b) => a * b, 1);
  const N = product + 1;
  const factors = primeFactors(N);
  const distinct = Array.from(new Set(factors));
  usePublish({
    list: list.join(", "),
    product,
    n: N,
    factors: factors.join(" × "),
    verdict: factors.length === 1 ? "prime" : "not prime",
    fresh: distinct.join(" and "),
  });
  const toggle = (p: number) => setList((l) => (l.includes(p) ? (l.length > 1 ? l.filter((x) => x !== p) : l) : [...l, p].sort((a, b) => a - b)));
  return (
    <Panel
      controls={
        <>
          <div className="text-[0.72rem] font-semibold uppercase tracking-[0.1em]" style={{ color: cl }}>
            Suppose these are all the primes
          </div>
          <div className="flex flex-wrap gap-2">
            {PRIMES.map((p) => (
              <Btn key={p} active={list.includes(p)} onClick={() => toggle(p)}>
                {p}
              </Btn>
            ))}
          </div>
          <div className="flex gap-2">
            <Btn onClick={() => setList([2, 3, 5, 7, 11, 13])}>First six</Btn>
            <Btn onClick={() => setList(PRIMES)}>All nine</Btn>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "N = product + 1", value: N.toLocaleString(), color: cn },
            { label: "N factors as", value: factors.join(" × "), color: cnew },
          ]}
        />
      }
    >
      <div className="space-y-4 bg-[#fbfaf5] p-4 font-mono text-sm sm:p-5">
        <div>
          <div className="mb-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#6b6e64]">1 · multiply the whole list, add 1</div>
          <span style={{ color: cl }}>{list.join(" × ")}</span> + 1 = <strong style={{ color: cn }}>{N.toLocaleString()}</strong>
        </div>
        <div>
          <div className="mb-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#6b6e64]">2 · divide N by each prime on the list</div>
          <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
            {list.map((p) => (
              <li key={p} className="border border-[#191b17]/10 bg-white px-2 py-1">
                <span style={{ color: cn }}>N</span> ÷ <span style={{ color: cl }}>{p}</span>: remainder <strong>{N % p}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#6b6e64]">3 · but N must have a prime factor</div>
          <div className="flex flex-wrap items-center gap-2">
            {factors.map((f, i) => (
              <span key={i} className="border-2 px-2 py-0.5 font-bold" style={{ borderColor: cnew, color: cnew }}>
                {f.toLocaleString()}
              </span>
            ))}
            <span className="font-sans text-[#4d5047]">
              {distinct.length === 1 ? "isn't" : "aren't"} on the list. The list wasn't complete after all.
            </span>
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- Trig identities: the triangle inside the unit circle ---------- */

const frameT = makeFrame(-1.35, 1.35, -1.35, 1.35, 440, 440, 18);

export function CirclePythagoras() {
  const cc = useColor("cos");
  const cs = useColor("sin");
  const c1 = useColor("one");
  const w = useEmphasis();
  const [theta, setTheta] = useState(0.9);
  const [mirror, setMirror] = useState(false);
  const co = Math.cos(theta);
  const si = Math.sin(theta);
  const deg = ((theta * 180) / Math.PI + 360) % 360;
  usePublish({
    deg: +deg.toFixed(0),
    cos: +co.toFixed(3),
    sin: +si.toFixed(3),
    cos2: +(co * co).toFixed(3),
    sin2: +(si * si).toFixed(3),
    total: (co * co + si * si).toFixed(3),
  });
  let circle = "";
  for (let i = 0; i <= 120; i++) {
    const t = (2 * Math.PI * i) / 120;
    circle += `${i ? "L" : "M"}${frameT.X(Math.cos(t))} ${frameT.Y(Math.sin(t))}`;
  }
  return (
    <Panel
      controls={
        <>
          <Slider label="angle θ (degrees)" value={deg} min={0} max={359} step={1} onChange={(v) => setTheta((v * Math.PI) / 180)} format={(v) => `${Math.round(v)}°`} />
          <Btn active={mirror} onClick={() => setMirror((m) => !m)}>
            {mirror ? "Hide" : "Show"} the angle −θ
          </Btn>
          <div>
            <div className="mb-1 text-[0.74rem] font-semibold tracking-[0.02em] text-[#6b6e64]">cos²θ + sin²θ, as one bar</div>
            <div className="flex h-7 w-full overflow-hidden border border-[#191b17]/30">
              <div style={{ width: `${co * co * 100}%`, background: cc }} className="transition-[width]" />
              <div style={{ width: `${si * si * 100}%`, background: cs }} className="transition-[width]" />
            </div>
            <div className="mt-1 flex justify-between font-mono text-xs">
              <span style={{ color: cc }}>{n2(co * co, 3)}</span>
              <span>= {n2(co * co + si * si, 3)}</span>
              <span style={{ color: cs }}>{n2(si * si, 3)}</span>
            </div>
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "cos θ", value: n2(co, 3), color: cc },
            { label: "sin θ", value: n2(si, 3), color: cs },
            { label: "cos²θ + sin²θ", value: n2(co * co + si * si, 3), color: c1 },
          ]}
        />
      }
    >
      <Stage frame={frameT} step={0.5} label="A right triangle inside the unit circle">
        <path d={circle} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} />
        {mirror && (
          <>
            <Seg x1={0} y1={0} x2={co} y2={-si} color={MUTED} width={2} dash="5 4" />
            <Seg x1={co} y1={0} x2={co} y2={-si} color={MUTED} width={2} dash="5 4" />
            <circle cx={frameT.X(co)} cy={frameT.Y(-si)} r={5} fill={MUTED} />
            <Label x={co} y={-si} dy={si >= 0 ? 20 : -12} color={MUTED}>
              −θ: ({n2(co)}, {n2(-si)})
            </Label>
          </>
        )}
        <Seg x1={0} y1={0} x2={co} y2={0} color={cc} width={w("cos", 4)} />
        <Seg x1={co} y1={0} x2={co} y2={si} color={cs} width={w("sin", 4)} />
        <Seg x1={0} y1={0} x2={co} y2={si} color={c1} width={w("one", 3)} />
        <Label x={co / 2} y={0} dy={si >= 0 ? 16 : -8} color={cc}>
          cos θ
        </Label>
        <Label x={co} y={si / 2} dy={4} anchor={co >= 0 ? "start" : "end"} color={cs}>
          {"  "}sin θ{"  "}
        </Label>
        <Label x={co / 2} y={si / 2} dy={-8} anchor={co >= 0 ? "end" : "start"} color={c1}>
          1{"   "}
        </Label>
        <Handle
          x={co}
          y={si}
          label="point on the circle at angle θ"
          onMove={(x, y) => setTheta(Math.atan2(y, x))}
          constrain={(x, y) => {
            const r = Math.hypot(x, y) || 1;
            return [x / r, y / r];
          }}
        />
      </Stage>
    </Panel>
  );
}
