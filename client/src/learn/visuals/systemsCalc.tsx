import { useState } from "react";
import { useColor, useEmphasis, usePublish } from "../LessonContext";
import { Btn, Handle, Label, Panel, Plot, Readout, Seg, Slider, Stage, makeFrame, n2 } from "../kit";
import { INK, MUTED } from "../palette";

/* ---------- Systems: two equations are two lines ---------- */

const frameSys = makeFrame(-6, 6, -6, 6, 500, 460);

type Row = [number, number, number]; // a x + b y = e

function LineOf({ row, color, width }: { row: Row; color: string; width: number }) {
  const [a, b, e] = row;
  if (b !== 0) return <Plot f={(x) => (e - a * x) / b} color={color} width={width} />;
  if (a !== 0) return <Seg x1={e / a} y1={-6} x2={e / a} y2={6} color={color} width={width} />;
  return null;
}

const fmtRow = ([a, b, e]: Row) => {
  const t = (c: number, v: string, first: boolean) =>
    c === 0 ? "" : `${first ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + "}${Math.abs(c) === 1 ? "" : n2(Math.abs(c))}${v}`;
  const left = `${t(a, "x", true)}${t(b, "y", a === 0)}` || "0";
  return `${left} = ${n2(e)}`;
};

export function LinesMeet() {
  const c1 = useColor("row1");
  const c2 = useColor("row2");
  const cs = useColor("solution");
  const w = useEmphasis();
  const [r1, setR1] = useState<Row>([1, 1, 4]);
  const [r2, setR2] = useState<Row>([1, -1, 1]);
  const [a, b, e] = r1;
  const [c, d, f] = r2;
  const det = a * d - b * c;
  let verdict: string;
  let sol: [number, number] | null = null;
  if (Math.abs(det) > 1e-9) {
    sol = [(e * d - b * f) / det, (a * f - e * c) / det];
    verdict = "exactly one solution";
  } else {
    const consistent = Math.abs(a * f - e * c) < 1e-9 && Math.abs(b * f - e * d) < 1e-9;
    verdict = consistent ? "infinitely many solutions" : "no solution";
  }
  usePublish({
    det: n2(det),
    x: sol ? +sol[0].toFixed(3) : "—",
    y: sol ? +sol[1].toFixed(3) : "—",
    verdict,
    eq1: fmtRow(r1),
    eq2: fmtRow(r2),
  });
  const set = (which: 1 | 2, i: number) => (v: number) => {
    const upd = (r: Row): Row => r.map((x, j) => (j === i ? v : x)) as Row;
    if (which === 1) setR1(upd);
    else setR2(upd);
  };
  const preset = (p: [Row, Row]) => {
    setR1(p[0]);
    setR2(p[1]);
  };
  return (
    <Panel
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => preset([[1, 1, 4], [1, -1, 1]])}>Crossing</Btn>
            <Btn onClick={() => preset([[1, 1, 4], [2, 2, 5]])}>Parallel</Btn>
            <Btn onClick={() => preset([[1, 1, 4], [2, 2, 8]])}>Same line</Btn>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-2">
            <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={set(1, 0)} color={c1} />
            <Slider label="b" value={b} min={-3} max={3} step={0.5} onChange={set(1, 1)} color={c1} />
            <Slider label="= e" value={e} min={-6} max={6} step={0.5} onChange={set(1, 2)} color={c1} />
            <Slider label="c" value={c} min={-3} max={3} step={0.5} onChange={set(2, 0)} color={c2} />
            <Slider label="d" value={d} min={-3} max={3} step={0.5} onChange={set(2, 1)} color={c2} />
            <Slider label="= f" value={f} min={-6} max={6} step={0.5} onChange={set(2, 2)} color={c2} />
          </div>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "equation 1", value: fmtRow(r1), color: c1 },
            { label: "equation 2", value: fmtRow(r2), color: c2 },
            { label: "det = ad − bc", value: n2(det) },
            { label: "answer", value: sol ? `(${n2(sol[0])}, ${n2(sol[1])})` : verdict, color: cs },
          ]}
        />
      }
    >
      <Stage frame={frameSys} label="Two linear equations drawn as two lines">
        <LineOf row={r1} color={c1} width={w("row1", 3)} />
        <LineOf row={r2} color={c2} width={w("row2", 3)} />
        {sol && Math.abs(sol[0]) <= 6 && Math.abs(sol[1]) <= 6 && (
          <>
            <circle cx={frameSys.X(sol[0])} cy={frameSys.Y(sol[1])} r={w("solution", 6)} fill={cs} stroke="#fff" strokeWidth={2} />
            <Label x={sol[0]} y={sol[1]} dy={-14} color={cs}>
              ({n2(sol[0])}, {n2(sol[1])})
            </Label>
          </>
        )}
        {!sol && (
          <Label x={-5.7} y={5.3} anchor="start" color={INK} size={13}>
            {verdict}
          </Label>
        )}
      </Stage>
    </Panel>
  );
}

/* ---------- The Fundamental Theorem: the area function's slope is the height ---------- */

const fF = (t: number) => Math.sin(t) + 0.3;
const AF = (x: number) => 0.3 * x + 1 - Math.cos(x); // area from 0 to x
const frameTop = makeFrame(0, 8, -1, 1.5, 560, 210, 26);
const frameBot = makeFrame(0, 8, -0.5, 4.5, 560, 250, 26);

export function AreaAccumulator() {
  const cf = useColor("f");
  const ca = useColor("area");
  const cs = useColor("slope");
  const w = useEmphasis();
  const [x, setX] = useState(2);
  const fx = fF(x);
  const area = AF(x);
  const h = 1e-4;
  const slope = (AF(x + h) - AF(x - h)) / (2 * h);
  usePublish({ x: +x.toFixed(2), fx: +fx.toFixed(3), area: +area.toFixed(3), slope: +slope.toFixed(3), sign: fx >= 0 ? "rising" : "falling" });

  let shade = `M${frameTop.X(0)} ${frameTop.Y(0)}`;
  for (let i = 0; i <= 160; i++) {
    const t = (x * i) / 160;
    shade += `L${frameTop.X(t)} ${frameTop.Y(fF(t))}`;
  }
  shade += `L${frameTop.X(x)} ${frameTop.Y(0)}Z`;

  return (
    <Panel
      controls={<Slider label="right edge x" value={x} min={0} max={8} step={0.05} onChange={setX} />}
      readout={
        <Readout
          items={[
            { label: "height f(x)", value: n2(fx, 3), color: cf },
            { label: "area A(x) so far", value: n2(area, 3), color: ca },
            { label: "slope of A at x", value: n2(slope, 3), color: cs },
          ]}
        />
      }
    >
      <div className="border-b border-[#191b17]/10 px-3 pt-2 text-[0.74rem] font-bold tracking-[0.02em] text-[#6b6e64]">the function f: sweep out area</div>
      <Stage frame={frameTop} step={1} stepY={0.5} label="The function f with the area under it from 0 to x shaded">
        <path d={shade} fill={ca} opacity={0.28} stroke={ca} strokeWidth={w("area", 0)} />
        <Plot f={fF} color={cf} width={w("f", 2.5)} />
        <Seg x1={x} y1={0} x2={x} y2={fx} color={cf} width={w("f", 2.5)} />
        <Handle x={x} y={0} label="right edge x (drag along the axis)" onMove={(nx) => setX(Math.round(nx * 20) / 20)} constrain={(nx) => [nx, 0]} r={7} />
      </Stage>
      <div className="border-y border-[#191b17]/10 px-3 pt-2 text-[0.74rem] font-bold tracking-[0.02em] text-[#6b6e64]">the area function A: how much area so far</div>
      <Stage frame={frameBot} step={1} stepY={1} label="The accumulated area A as a function of x, with its tangent line">
        <Plot f={AF} color={ca} width={w("area", 2.5)} />
        <Plot f={(t) => area + slope * (t - x)} from={Math.max(0, x - 1.2)} to={Math.min(8, x + 1.2)} color={cs} width={w("slope", 2.5)} />
        <circle cx={frameBot.X(x)} cy={frameBot.Y(area)} r={5.5} fill={ca} />
        <Label x={x} y={area} dy={-14} color={cs}>
          slope {n2(slope, 2)}
        </Label>
      </Stage>
    </Panel>
  );
}

/* ---------- Gradients: walk downhill on a loss surface ---------- */

const frameH = makeFrame(-4, 4, -3, 3, 560, 420);
const loss = (x: number, y: number) => 0.5 * (x - 1) ** 2 + 1.5 * (y - 0.5) ** 2;
const grad = (x: number, y: number): [number, number] => [x - 1, 3 * (y - 0.5)];
const LEVELS = [0.25, 1, 2.25, 4, 6.25, 9, 12.25];

export function HillWalker() {
  const cup = useColor("uphill");
  const cdown = useColor("downhill");
  const cc = useColor("contour");
  const w = useEmphasis();
  const [pt, setPt] = useState<[number, number]>([-3, -2]);
  const [trail, setTrail] = useState<[number, number][]>([[-3, -2]]);
  const [eta, setEta] = useState(0.3);
  const [g0, g1] = grad(pt[0], pt[1]);
  const L = loss(pt[0], pt[1]);
  const lost = Math.abs(pt[0]) > 40 || Math.abs(pt[1]) > 40;
  usePublish({
    x: +pt[0].toFixed(2),
    y: +pt[1].toFixed(2),
    loss: +L.toFixed(3),
    gx: +g0.toFixed(2),
    gy: +g1.toFixed(2),
    steps: trail.length - 1,
    eta,
  });
  const step = (k: number) => {
    let [x, y] = pt;
    const out = [...trail];
    for (let i = 0; i < k; i++) {
      const [a, b] = grad(x, y);
      x -= eta * a;
      y -= eta * b;
      out.push([x, y]);
      if (Math.abs(x) > 40 || Math.abs(y) > 40) break;
    }
    setPt([x, y]);
    setTrail(out);
  };
  const place = (x: number, y: number) => {
    setPt([x, y]);
    setTrail([[x, y]]);
  };
  const ellipse = (c: number) => {
    const rx = Math.sqrt(2 * c);
    const ry = Math.sqrt((2 * c) / 3);
    let d = "";
    for (let i = 0; i <= 90; i++) {
      const t = (2 * Math.PI * i) / 90;
      d += `${i ? "L" : "M"}${frameH.X(1 + rx * Math.cos(t))} ${frameH.Y(0.5 + ry * Math.sin(t))}`;
    }
    return d;
  };
  const vis = (p: [number, number]) => Math.abs(p[0]) <= 4.2 && Math.abs(p[1]) <= 3.2;
  return (
    <Panel
      controls={
        <>
          <Slider label="learning rate η" value={eta} min={0.05} max={0.8} step={0.05} onChange={setEta} color={cdown} />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => step(1)}>Take a step</Btn>
            <Btn onClick={() => step(10)}>10 steps</Btn>
            <Btn onClick={() => place(-3, -2)}>Start over</Btn>
          </div>
          <p className="text-sm text-[#4d5047]">Drag the walker anywhere to start from there.</p>
        </>
      }
      readout={
        <Readout
          items={[
            { label: "position", value: lost ? "flew off" : `(${n2(pt[0])}, ${n2(pt[1])})` },
            { label: "loss", value: lost ? "huge" : n2(L, 3) },
            { label: "gradient ∇f", value: lost ? "huge" : `(${n2(g0)}, ${n2(g1)})`, color: cup },
            { label: "steps", value: trail.length - 1 },
          ]}
        />
      }
    >
      <Stage frame={frameH} label="Contour map of a loss surface with a walker following the negative gradient">
        {LEVELS.map((c) => (
          <path key={c} d={ellipse(c)} fill="none" stroke={cc} strokeOpacity={0.55} strokeWidth={w("contour", 1.2)} />
        ))}
        <circle cx={frameH.X(1)} cy={frameH.Y(0.5)} r={4} fill={cc} />
        <Label x={1} y={0.5} dy={16} color={cc} size={11}>
          lowest point
        </Label>
        <polyline
          points={trail
            .filter(vis)
            .map(([x, y]) => `${frameH.X(x)},${frameH.Y(y)}`)
            .join(" ")}
          fill="none"
          stroke={INK}
          strokeWidth={1.5}
          strokeDasharray="3 3"
        />
        {trail.filter(vis).map(([x, y], i) => (
          <circle key={i} cx={frameH.X(x)} cy={frameH.Y(y)} r={2.5} fill={INK} opacity={0.5} />
        ))}
        {!lost && vis(pt) && (
          <>
            <Seg x1={pt[0]} y1={pt[1]} x2={pt[0] + 0.35 * g0} y2={pt[1] + 0.35 * g1} color={cup} width={w("uphill", 2.5)} arrow />
            <Seg x1={pt[0]} y1={pt[1]} x2={pt[0] - eta * g0} y2={pt[1] - eta * g1} color={cdown} width={w("downhill", 3)} arrow />
            <Handle x={pt[0]} y={pt[1]} label="the walker" onMove={place} />
          </>
        )}
        {(lost || !vis(pt)) && (
          <Label x={0} y={2.6} color={cup}>
            The walker overshot and left the map. Lower η and start over.
          </Label>
        )}
        <Label x={-3.9} y={-2.75} anchor="start" color={MUTED} size={11}>
          rose arrow: uphill (∇f, scaled) · green arrow: the actual step −η∇f
        </Label>
      </Stage>
    </Panel>
  );
}
