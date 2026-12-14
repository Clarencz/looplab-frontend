/**
 * The terminal shell: command line on top, a ticker of your own learning
 * (mastery per section, moving as you solve), the workspace, and a key bar.
 */
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { useBookProgress, sectionMastery } from "@/book/BookProgressContext";
import { LESSONS, SECTIONS, isWrittenSection } from "@/book/library";
import { CommandBar } from "./CommandBar";

export interface Hotkey {
  key: string;
  label: string;
  run: () => void;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const clock = (d: Date) => d.toTimeString().slice(0, 8);
function since(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Predict ids in the books and their answers, for an honest accuracy figure. */
const BOOK_PREDICTS = Object.values(LESSONS).flatMap((l) => l.blocks.flatMap((b) => (b.t === "predict" ? [[b.id, b.answer] as const] : [])));

function Ticker() {
  const { solved, baseline, solvedCount, totalExercises } = useBookProgress();
  const { predictions } = useLearnProgress();
  const items = useMemo(() => {
    const out: { label: string; value: string; delta?: number }[] = [];
    for (const r of SECTIONS) {
      if (!isWrittenSection(r.section.id)) continue;
      const m = sectionMastery(solved, r.section.id);
      out.push({ label: r.section.code, value: pct(m), delta: m - (baseline.mastery[r.section.id] ?? 0) });
    }
    const made = BOOK_PREDICTS.filter(([id]) => id in predictions);
    const right = made.filter(([id, a]) => predictions[id] === a).length;
    out.push({ label: "SOLVED", value: `${solvedCount}/${totalExercises}` });
    out.push({ label: "PREDICT HIT", value: made.length ? `${right}/${made.length}` : "—" });
    return out;
  }, [solved, baseline, predictions, solvedCount, totalExercises]);

  const row = (dup: boolean) => (
    <span className="inline-flex" aria-hidden={dup}>
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-baseline gap-1.5 border-r border-[color:var(--t-line)] px-3">
          <span className="font-semibold text-[color:var(--t-text)]">{it.label}</span>
          <span className="text-[color:var(--t-amber)]">{it.value}</span>
          {it.delta !== undefined &&
            (it.delta > 0 ? <span className="t-up">▲{Math.round(it.delta * 100)}</span> : <span className="text-[color:var(--t-dim)]">■ 0</span>)}
        </span>
      ))}
    </span>
  );
  return (
    <div className="t-ticker t-mono h-6 overflow-hidden whitespace-nowrap border-b border-[color:var(--t-line)] bg-[#0d100b] text-[0.68rem] leading-6" aria-label="Your progress ticker">
      <div className="t-ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

function Help({ onClose, hotkeys }: { onClose: () => void; hotkeys: Hotkey[] }) {
  const all: [string, string][] = [
    ["/", "command line"],
    ["?", "this help"],
    ["L", "library"],
    ["W", "workspace"],
    ...hotkeys.map((h) => [h.key, h.label] as [string, string]),
    ["Esc", "close / leave a field"],
  ];
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Help">
      <div className="t-panel w-full max-w-[560px]" onClick={(e) => e.stopPropagation()}>
        <div className="t-panel-h">
          <span>Help · keys and commands</span>
          <button type="button" onClick={onClose} className="t-key">
            Esc
          </button>
        </div>
        <div className="grid gap-6 p-4 sm:grid-cols-2">
          <div>
            <div className="t-mono mb-2 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-[color:var(--t-dim)]">Keys</div>
            <ul className="space-y-1.5 text-[0.8rem]">
              {all.map(([k, l]) => (
                <li key={k} className="flex items-center gap-3">
                  <span className="t-key">{k}</span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="t-mono mb-2 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-[color:var(--t-dim)]">Type in the command line</div>
            <ul className="t-mono space-y-1.5 text-[0.76rem]">
              <li>
                <b className="text-[color:var(--t-amber)]">1.3</b> or <b className="text-[color:var(--t-amber)]">AT 1.3</b> open a section
              </li>
              <li>
                <b className="text-[color:var(--t-amber)]">radical</b> search titles and terms
              </li>
              <li>
                <b className="text-[color:var(--t-amber)]">2^10*3</b> calculate
              </li>
              <li>
                <b className="text-[color:var(--t-amber)]">NEXT PREV LIB WS DOJO</b>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TerminalShell({ children, section, hotkeys = [], status }: { children: ReactNode; section?: string; hotkeys?: Hotkey[]; status?: ReactNode }) {
  const [, navigate] = useLocation();
  const { baseline, solvedCount, totalExercises } = useBookProgress();
  const cmd = useRef<HTMLInputElement>(null);
  const [help, setHelp] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const openHelp = useCallback(() => setHelp(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable=true]")) return;
      if (e.key === "Escape") return setHelp(false);
      const k = e.key;
      const page = hotkeys.find((h) => h.key.toLowerCase() === k.toLowerCase());
      if (k === "/") {
        e.preventDefault();
        cmd.current?.focus();
      } else if (k === "?") setHelp((h) => !h);
      else if (page) {
        e.preventDefault();
        page.run();
      } else if (k === "l" || k === "L") navigate("/book");
      else if (k === "w" || k === "W") navigate("/workspace");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkeys, navigate]);

  return (
    <div className="term flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      <header className="flex h-10 shrink-0 items-center gap-3 border-b border-[color:var(--t-line)] bg-[color:var(--t-bar)] px-3">
        <Link href="/" className="t-mono flex shrink-0 items-center gap-2 text-[0.78rem] font-bold tracking-[0.06em]" aria-label="MathematLab home">
          <span className="grid h-5 w-5 place-items-center bg-[color:var(--t-lime)] text-[0.7rem] text-black">∑</span>
          <span className="hidden sm:inline">MATHEMATLAB</span>
        </Link>
        <Link href="/book" className="t-mono hidden shrink-0 text-[0.68rem] font-semibold tracking-[0.12em] text-[color:var(--t-dim)] hover:text-[color:var(--t-amber)] md:block">
          LIBRARY
        </Link>
        <CommandBar ref={cmd} section={section} onHelp={openHelp} />
        <div className="t-mono hidden shrink-0 items-center gap-4 text-[0.7rem] md:flex">
          <span title="Exercises solved across all written sections">
            <span className="text-[color:var(--t-dim)]">SOLVED </span>
            <span className="text-[color:var(--t-amber)]">
              {solvedCount}/{totalExercises}
            </span>
          </span>
          <span title="Time in this session">
            <span className="text-[color:var(--t-dim)]">SESSION </span>
            {since(now.getTime() - baseline.start)}
          </span>
          <span className="text-[color:var(--t-lime)]">{clock(now)}</span>
        </div>
      </header>
      <Ticker />
      <main className="min-h-0 flex-1">{children}</main>
      <footer className="t-mono flex h-7 shrink-0 items-center gap-4 overflow-x-auto whitespace-nowrap border-t border-[color:var(--t-line)] bg-[color:var(--t-bar)] px-3 text-[0.66rem] text-[color:var(--t-dim)]">
        {[{ key: "/", label: "CMD" }, ...hotkeys, { key: "L", label: "LIBRARY" }, { key: "?", label: "HELP" }].map((h) => (
          <button
            key={h.key}
            type="button"
            className="flex items-center gap-1.5 hover:text-[color:var(--t-text)]"
            onClick={() => ("run" in h ? (h as Hotkey).run() : h.key === "/" ? cmd.current?.focus() : h.key === "?" ? setHelp(true) : navigate("/book"))}
          >
            <span className="t-key">{h.key}</span>
            {h.label.toUpperCase()}
          </button>
        ))}
        <span className="ml-auto pl-4">{status}</span>
      </footer>
      {help && <Help onClose={() => setHelp(false)} hotkeys={hotkeys} />}
    </div>
  );
}
