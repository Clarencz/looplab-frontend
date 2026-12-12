import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PATH, isWritten } from "@/learn/content";

/**
 * What the learner has read, understood and predicted. Kept in localStorage,
 * shaped so it can move to the same backend as Dojo progress later.
 */
interface LearnState {
  visited: Record<string, number>;
  understood: Record<string, number>;
  /** predictId → chosen option index (first commit only: honest predictions). */
  predictions: Record<string, number>;
  last: string | null;
}

const KEY = "mathematlab_learn_v1";
const EMPTY: LearnState = { visited: {}, understood: {}, predictions: {}, last: null };

function load(): LearnState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

interface LearnValue extends LearnState {
  visit: (id: string) => void;
  toggleUnderstood: (id: string) => void;
  predict: (id: string, choice: number) => void;
  understoodCount: number;
  /** The next written concept the learner hasn't marked understood, in path order. */
  nextUp: string | null;
}

const Ctx = createContext<LearnValue | null>(null);

export function LearnProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LearnState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: progress just won't persist */
    }
  }, [state]);

  const visit = useCallback((id: string) => {
    setState((s) => (s.last === id && s.visited[id] ? s : { ...s, last: id, visited: { ...s.visited, [id]: s.visited[id] ?? Date.now() } }));
  }, []);

  const toggleUnderstood = useCallback((id: string) => {
    setState((s) => {
      const understood = { ...s.understood };
      if (understood[id]) delete understood[id];
      else understood[id] = Date.now();
      return { ...s, understood };
    });
  }, []);

  const predict = useCallback((id: string, choice: number) => {
    setState((s) => (id in s.predictions ? s : { ...s, predictions: { ...s.predictions, [id]: choice } }));
  }, []);

  const value = useMemo<LearnValue>(() => {
    const nextUp = PATH.find((c) => isWritten(c) && !state.understood[c.id])?.id ?? null;
    return { ...state, visit, toggleUnderstood, predict, understoodCount: Object.keys(state.understood).length, nextUp };
  }, [state, visit, toggleUnderstood, predict]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLearnProgress(): LearnValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLearnProgress must be used inside LearnProgressProvider");
  return v;
}
