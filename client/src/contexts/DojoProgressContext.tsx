/**
 * Dojo progress: who the learner is, what they've solved, and every attempt they've made.
 *
 * Storage is behind `ProgressStore` so the localStorage version can be swapped for a
 * server-backed one (see docs/learning-platform-design.md) without touching the UI.
 */
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BELTS, DOJOS, TOTAL_CHALLENGES, allChallengeKeys, currentBelt, earnedBelts, nextBelt } from "@shared/dojo/catalog";
import type { Belt } from "@shared/dojo/types";

export interface ChallengeProgress {
  /** Epoch ms of the first correct submission. Solved is permanent, like pwn.college. */
  solvedAt?: number;
  /** Wrong submissions on the current roll. */
  wrongAttempts: number;
  /** Total submissions ever. */
  attempts: number;
  /** Practice roll: bumping it gives the learner fresh numbers. */
  roll: number;
  /** When the learner first opened the current roll (drives hint unlocking). */
  startedAt?: number;
  /** How many hint tiers they've revealed. */
  hintsRevealed: number;
}

export interface AttemptEvent {
  key: string;
  at: number;
  correct: boolean;
  roll: number;
}

export interface DojoProgressState {
  version: 1;
  learnerId: string;
  challenges: Record<string, ChallengeProgress>;
  /** Append-only attempt log (capped locally); a server would keep all of it for analytics. */
  events: AttemptEvent[];
}

export interface ProgressStore {
  load(): DojoProgressState;
  save(state: DojoProgressState): void;
}

const STORAGE_KEY = "mathematlab_dojo_v1";
const MAX_LOCAL_EVENTS = 1000;

function newLearnerId(): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `local-${rand}`;
}

export const localProgressStore: ProgressStore = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DojoProgressState;
        if (parsed.version === 1 && parsed.learnerId) return { ...parsed, events: parsed.events ?? [] };
      }
    } catch {
      // fall through to a fresh profile
    }
    return { version: 1, learnerId: newLearnerId(), challenges: {}, events: [] };
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full or unavailable: progress stays in memory for this visit
    }
  },
};

const EMPTY: ChallengeProgress = { wrongAttempts: 0, attempts: 0, roll: 0, hintsRevealed: 0 };

interface DojoProgressValue {
  learnerId: string;
  solved: Record<string, boolean>;
  solvedCount: number;
  totalChallenges: number;
  belt: Belt | null;
  next: Belt | null;
  earned: Belt[];
  progressOf: (key: string) => ChallengeProgress;
  dojoProgress: (dojoId: string) => { solved: number; total: number };
  open: (key: string) => void;
  recordAttempt: (key: string, correct: boolean) => void;
  revealHint: (key: string) => void;
  reroll: (key: string) => void;
}

const Ctx = createContext<DojoProgressValue | null>(null);

export function DojoProgressProvider({ children, store = localProgressStore }: { children: ReactNode; store?: ProgressStore }) {
  const [state, setState] = useState<DojoProgressState>(() => store.load());

  useEffect(() => {
    store.save(state);
  }, [state, store]);

  const update = useCallback((key: string, fn: (p: ChallengeProgress) => ChallengeProgress) => {
    setState((s) => ({ ...s, challenges: { ...s.challenges, [key]: fn(s.challenges[key] ?? EMPTY) } }));
  }, []);

  const solved = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(state.challenges)) if (v.solvedAt) out[k] = true;
    return out;
  }, [state.challenges]);

  const value = useMemo<DojoProgressValue>(
    () => ({
      learnerId: state.learnerId,
      solved,
      solvedCount: Object.keys(solved).length,
      totalChallenges: TOTAL_CHALLENGES,
      belt: currentBelt(solved),
      next: nextBelt(solved),
      earned: earnedBelts(solved),
      progressOf: (key) => state.challenges[key] ?? EMPTY,
      dojoProgress: (dojoId) => {
        const dojo = DOJOS.find((d) => d.id === dojoId);
        const keys = dojo ? allChallengeKeys(dojo) : [];
        return { solved: keys.filter((k) => solved[k]).length, total: keys.length };
      },
      open: (key) => update(key, (p) => (p.startedAt ? p : { ...p, startedAt: Date.now() })),
      recordAttempt: (key, correct) => {
        const now = Date.now();
        setState((s) => {
          const p = s.challenges[key] ?? EMPTY;
          const next: ChallengeProgress = {
            ...p,
            attempts: p.attempts + 1,
            wrongAttempts: correct ? p.wrongAttempts : p.wrongAttempts + 1,
            solvedAt: p.solvedAt ?? (correct ? now : undefined),
          };
          const events = [...s.events, { key, at: now, correct, roll: p.roll }].slice(-MAX_LOCAL_EVENTS);
          return { ...s, challenges: { ...s.challenges, [key]: next }, events };
        });
      },
      revealHint: (key) => update(key, (p) => ({ ...p, hintsRevealed: p.hintsRevealed + 1 })),
      reroll: (key) =>
        update(key, (p) => ({ ...p, roll: p.roll + 1, wrongAttempts: 0, hintsRevealed: 0, startedAt: Date.now() })),
    }),
    [state, solved, update]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDojoProgress(): DojoProgressValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDojoProgress must be used within a DojoProgressProvider");
  return ctx;
}

export { BELTS };
