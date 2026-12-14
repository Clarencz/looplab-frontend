/**
 * The command line. One box that understands section codes ("1.3", "AT 1.3"),
 * words (titles, chapter names, glossary terms), verbs (NEXT, LIB, WS…) and
 * arithmetic (it's a calculator too: "2^10*3" shows "= 3072" as you type).
 */
import { KeyboardEvent, forwardRef, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { evaluateExpression } from "@shared/math/engine";
import { LESSONS, SECTIONS, findSectionByCode, isWrittenSection, neighbours } from "@/book/library";

interface Row {
  key: string;
  tag: "GO" | "SEC" | "TERM" | "CMD" | "CALC";
  label: string;
  hint?: string;
  run: () => void;
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : String(+v.toPrecision(10))).replace("-", "−");

export const CommandBar = forwardRef<HTMLInputElement, { section?: string; onHelp: () => void }>(function CommandBar({ section, onHelp }, ref) {
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const [tape, setTape] = useState<string | null>(null);

  const rows = useMemo<Row[]>(() => {
    const query = q.trim().toLowerCase();
    const out: Row[] = [];
    const go = (id: string) => () => navigate(`/book/${id}`);
    const { prev, next } = section ? neighbours(section) : {};
    const commands: Row[] = [
      ...(next ? [{ key: "next", tag: "CMD" as const, label: "NEXT", hint: `${next.section.code} ${next.section.title}`, run: go(next.section.id) }] : []),
      ...(prev ? [{ key: "prev", tag: "CMD" as const, label: "PREV", hint: `${prev.section.code} ${prev.section.title}`, run: go(prev.section.id) }] : []),
      { key: "lib", tag: "CMD", label: "LIB", hint: "the library: every book and chapter", run: () => navigate("/book") },
      { key: "ws", tag: "CMD", label: "WS", hint: "workspace: grapher and calculator terminal", run: () => navigate("/workspace") },
      { key: "dojo", tag: "CMD", label: "DOJO", hint: "practice problems", run: () => navigate("/dojo") },
      { key: "home", tag: "CMD", label: "HOME", hint: "front page", run: () => navigate("/") },
      { key: "help", tag: "CMD", label: "HELP", hint: "keys and commands", run: onHelp },
    ];
    if (!query) return commands;

    const code = findSectionByCode(query);
    if (code) out.push({ key: `go-${code.section.id}`, tag: "GO", label: code.section.code, hint: code.section.title, run: go(code.section.id) });

    // Calculator: anything with a digit that evaluates to a finite number.
    if (/\d/.test(query) && !code) {
      try {
        const v = evaluateExpression(q);
        if (Number.isFinite(v)) out.push({ key: "calc", tag: "CALC", label: `= ${fmt(v)}`, hint: "Enter keeps the result", run: () => setTape(`${q.trim()} = ${fmt(v)}`) });
      } catch {
        /* not arithmetic */
      }
    }

    out.push(...commands.filter((c) => c.label.toLowerCase().startsWith(query)));

    const words = query.split(/\s+/);
    for (const r of SECTIONS) {
      const hay = `${r.section.code} ${r.section.title} ${r.chapter.title} ${r.book.title}`.toLowerCase();
      if (words.every((w) => hay.includes(w)) && !out.some((o) => o.key === `go-${r.section.id}`))
        out.push({
          key: `sec-${r.section.id}`,
          tag: "SEC",
          label: r.section.code,
          hint: `${r.section.title}${isWrittenSection(r.section.id) ? "" : " · queued"}`,
          run: go(r.section.id),
        });
    }
    for (const [id, lesson] of Object.entries(LESSONS))
      for (const t of lesson.terms)
        if (words.every((w) => `${t.term} ${t.def}`.toLowerCase().includes(w)))
          out.push({ key: `term-${id}-${t.term}`, tag: "TERM", label: t.term, hint: t.def, run: go(id) });
    return out.slice(0, 10);
  }, [q, section, navigate, onHelp]);

  const choose = (r: Row | undefined) => {
    if (!r) return;
    r.run();
    if (r.tag !== "CALC") {
      setQ("");
      setOpen(false);
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(rows.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows[sel]);
    } else if (e.key === "Escape") {
      setOpen(false);
      e.currentTarget.blur();
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div className="flex h-7 items-center gap-2 border border-[#3a4233] bg-[#0d100b] px-2 focus-within:border-[color:var(--t-amber)]">
        <span className="t-mono text-[0.72rem] font-bold text-[color:var(--t-amber)]">&gt;</span>
        <input
          ref={ref}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          placeholder="1.3 · factoring · 2^10 · NEXT · LIB"
          aria-label="Command line"
          aria-expanded={open}
          aria-controls="cmd-results"
          role="combobox"
          aria-autocomplete="list"
          className="t-mono min-w-0 flex-1 bg-transparent text-[0.78rem] text-[color:var(--t-text)] outline-none placeholder:text-[#5d6453]"
        />
        {tape && (
          <button type="button" onClick={() => setTape(null)} className="t-mono hidden truncate text-[0.7rem] text-[color:var(--t-cyan)] sm:block" title="Last calculation (click to clear)">
            {tape}
          </button>
        )}
        <span className="t-key hidden sm:inline-grid">/</span>
      </div>
      {open && rows.length > 0 && (
        <ul id="cmd-results" role="listbox" className="t-mono absolute inset-x-0 top-8 z-50 max-h-[60vh] overflow-y-auto border border-[#3a4233] bg-[#0d100b] shadow-2xl">
          {rows.map((r, i) => (
            <li
              key={r.key}
              role="option"
              aria-selected={i === sel}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(r);
              }}
              onMouseEnter={() => setSel(i)}
              className={`flex cursor-pointer items-baseline gap-3 px-2 py-1.5 text-[0.74rem] ${i === sel ? "bg-[color:var(--t-amber)] text-black" : ""}`}
            >
              <span className={`w-10 shrink-0 text-[0.62rem] font-bold ${i === sel ? "" : "text-[color:var(--t-dim)]"}`}>{r.tag}</span>
              <span className="shrink-0 font-semibold">{r.label}</span>
              {r.hint && <span className={`truncate ${i === sel ? "text-black/70" : "text-[color:var(--t-dim)]"}`}>{r.hint}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
