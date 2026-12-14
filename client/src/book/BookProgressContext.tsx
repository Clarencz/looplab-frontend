/**
 * Progress through the books: exercises solved, attempts, sections opened, and a
 * timestamped event log the terminal shows. Kept in localStorage.
 * Mastery of a section = share of its exercises solved; the ticker compares it with
 * the value when this browser session started.
 */
import { ReactNode, createContext, useCallback, useContext, useMemo, useState, useEffect } from "react";
import { SECTIONS, exercisesOf, isWrittenSection } from "./library";

export interface LogEntry {
  at: number;
  kind: "open" | "solve" | "miss" | "reveal" | "predict";
  section: string;
  text: string;
}

interface BookState {
  solved: Record<string, number>;
  attempts: Record<string, number>;
  revealed: Record<string, number>;
  visited: Record<string, number>;
  last: string | null;
  log: LogEntry[];
}

const KEY = "mathematlab_book_v1";
const SESSION_KEY = "mathematlab_book_session";
const EMPTY: BookState = { solved: {}, attempts: {}, revealed: {}, visited: {}, last: null, log: [] };
const LOG_CAP = 200;

function load(): BookState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function sectionMastery(solved: Record<string, number>, sectionId: string): number {
  const ex = exercisesOf(sectionId);
  return ex.length ? ex.filter((e) => solved[e.id]).length / ex.length : 0;
}

export function objectiveMastery(solved: Record<string, number>, sectionId: string, obj: number): { done: number; total: number } {
  const ex = exercisesOf(sectionId).filter((e) => e.obj === obj);
  return { done: ex.filter((e) => solved[e.id]).length, total: ex.length };
}

interface Baseline {
  start: number;
  mastery: Record<string, number>;
}

function loadBaseline(solved: Record<string, number>): Baseline {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through */
  }
  const b: Baseline = {
    start: Date.now(),
    mastery: Object.fromEntries(SECTIONS.filter((r) => isWrittenSection(r.section.id)).map((r) => [r.section.id, sectionMastery(solved, r.section.id)])),
  };
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(b));
  } catch {
    /* ignore */
  }
  return b;
}

interface BookValue extends BookState {
  baseline: Baseline;
  open: (section: string) => void;
  attempt: (section: string, exerciseId: string, correct: boolean, text: string) => void;
  reveal: (section: string, exerciseId: string) => void;
  note: (entry: Omit<LogEntry, "at">) => void;
  /** Next written section with unsolved exercises, in reading order. */
  nextUp: string | null;
  solvedCount: number;
  totalExercises: number;
}

const Ctx = createContext<BookValue | null>(null);

const push = (log: LogEntry[], e: LogEntry) => [e, ...log].slice(0, LOG_CAP);

export function BookProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BookState>(load);
  const [baseline] = useState(() => loadBaseline(state.solved));

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage blocked: progress won't persist */
    }
  }, [state]);

  const open = useCallback((section: string) => {
    setState((s) =>
      s.last === section
        ? s
        : {
            ...s,
            last: section,
            visited: { ...s.visited, [section]: s.visited[section] ?? Date.now() },
            log: push(s.log, { at: Date.now(), kind: "open", section, text: "opened" }),
          },
    );
  }, []);

  const attempt = useCallback((section: string, exerciseId: string, correct: boolean, text: string) => {
    setState((s) => ({
      ...s,
      attempts: { ...s.attempts, [exerciseId]: (s.attempts[exerciseId] ?? 0) + 1 },
      solved: correct && !s.solved[exerciseId] ? { ...s.solved, [exerciseId]: Date.now() } : s.solved,
      log: push(s.log, { at: Date.now(), kind: correct ? "solve" : "miss", section, text }),
    }));
  }, []);

  const reveal = useCallback((section: string, exerciseId: string) => {
    setState((s) =>
      s.revealed[exerciseId]
        ? s
        : {
            ...s,
            revealed: { ...s.revealed, [exerciseId]: Date.now() },
            log: push(s.log, { at: Date.now(), kind: "reveal", section, text: `${exerciseId} solution revealed` }),
          },
    );
  }, []);

  const note = useCallback((entry: Omit<LogEntry, "at">) => {
    setState((s) => ({ ...s, log: push(s.log, { ...entry, at: Date.now() }) }));
  }, []);

  const value = useMemo<BookValue>(() => {
    const written = SECTIONS.filter((r) => isWrittenSection(r.section.id));
    const totalExercises = written.reduce((n, r) => n + exercisesOf(r.section.id).length, 0);
    const solvedCount = written.reduce((n, r) => n + exercisesOf(r.section.id).filter((e) => state.solved[e.id]).length, 0);
    const nextUp = written.find((r) => sectionMastery(state.solved, r.section.id) < 1)?.section.id ?? null;
    return { ...state, baseline, open, attempt, reveal, note, nextUp, solvedCount, totalExercises };
  }, [state, baseline, open, attempt, reveal, note]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBookProgress(): BookValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBookProgress must be used inside BookProgressProvider");
  return v;
}
