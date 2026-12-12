import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";
import { runCommand, type Vars } from "@shared/math/terminal";

interface Line {
  id: number;
  kind: "cmd" | "out" | "err" | "sys";
  text: string;
}

let lineId = 0;
const sys = (text: string): Line => ({ id: ++lineId, kind: "sys", text });

/**
 * The learner's scratch environment for a challenge, like the shell pwn.college drops you into.
 * Variables persist across commands; `reset` clears them.
 */
export function MathWorkspace({ starter }: { starter?: string }) {
  const [lines, setLines] = useState<Line[]>([sys("Math Workspace: type `help` for commands. Variables persist; `ans` holds the last result.")]);
  const [vars, setVars] = useState<Vars>({});
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const execute = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const next: Line[] = [{ id: ++lineId, kind: "cmd", text: `math:~$ ${cmd}` }];
    try {
      const res = runCommand(cmd, vars);
      if (res.clear) {
        setLines([]);
      } else {
        if (res.output) next.push({ id: ++lineId, kind: "out", text: res.output });
        setLines((prev) => [...prev, ...next].slice(-120));
      }
      setVars(res.vars);
    } catch (err) {
      next.push({ id: ++lineId, kind: "err", text: err instanceof Error ? err.message : "Error" });
      setLines((prev) => [...prev, ...next].slice(-120));
    }
    setHistory((h) => [cmd, ...h.filter((x) => x !== cmd)].slice(0, 50));
    setHistoryIdx(-1);
    setInput("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const idx = e.key === "ArrowUp" ? Math.min(historyIdx + 1, history.length - 1) : historyIdx - 1;
      if (idx < 0) {
        setHistoryIdx(-1);
        setInput("");
      } else if (history[idx] !== undefined) {
        setHistoryIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  return (
    <div className="border border-white/15 bg-[#0c0e0b]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-[#aeb0a6]">
        <span className="inline-flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[#b7eb2d]" /> Workspace
        </span>
        {starter && (
          <button type="button" onClick={() => setInput(starter)} className="text-[#b7eb2d] hover:underline">
            Load a first command
          </button>
        )}
      </div>
      <div ref={scrollRef} className="h-[220px] space-y-1.5 overflow-y-auto p-3.5 font-mono text-xs" aria-live="polite">
        {lines.map((line) => (
          <pre
            key={line.id}
            className={`whitespace-pre-wrap break-words ${
              line.kind === "cmd"
                ? "text-[#f4f1e8]"
                : line.kind === "out"
                  ? "text-[#b7eb2d]"
                  : line.kind === "err"
                    ? "text-rose-400"
                    : "text-[#aeb0a6]"
            }`}
          >
            {line.text}
          </pre>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-white/10 px-3.5 py-2.5 font-mono text-xs">
        <span className="shrink-0 text-[#b7eb2d]">math:~$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="e.g. a = 3^4, then a - 1"
          aria-label="Workspace command"
          spellCheck={false}
          className="w-full bg-transparent text-[#f4f1e8] outline-none placeholder:text-[#6f7367]"
        />
        <button
          type="submit"
          className="border border-[#b7eb2d]/40 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#b7eb2d] hover:bg-[#b7eb2d] hover:text-[#121510]"
        >
          Run
        </button>
      </form>
    </div>
  );
}
