import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "sonner";
import { LabId, challengeQuestions } from "@/data/mathCurriculum";

const STORAGE_KEY = "mathematlab_progress_v2";

interface SavedProgress {
  exploredLabs: Record<LabId, boolean>;
  solvedIds: Record<string, boolean>;
}

const DEFAULT_PROGRESS: SavedProgress = {
  exploredLabs: {
    calculus: false,
    trigonometry: false,
    "linear-algebra": false,
    probability: false,
  },
  solvedIds: {},
};

interface ProgressContextValue {
  exploredLabs: Record<LabId, boolean>;
  solvedIds: Record<string, boolean>;
  markExplored: (labId: LabId) => void;
  markSolved: (questionId: string) => void;
  completedMilestones: number;
  totalMilestones: number;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        exploredLabs: { ...DEFAULT_PROGRESS.exploredLabs, ...parsed.exploredLabs },
        solvedIds: { ...parsed.solvedIds },
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const markExplored = (labId: LabId) => {
    setProgress((prev) => {
      const nextVal = !prev.exploredLabs[labId];
      if (nextVal) {
        toast("Concept marked as explored", {
          description: "Your mastery ledger has been updated.",
        });
      }
      return {
        ...prev,
        exploredLabs: {
          ...prev.exploredLabs,
          [labId]: nextVal,
        },
      };
    });
  };

  const markSolved = (questionId: string) => {
    setProgress((prev) => {
      if (prev.solvedIds[questionId]) return prev;
      return {
        ...prev,
        solvedIds: {
          ...prev.solvedIds,
          [questionId]: true,
        },
      };
    });
  };

  const exploredCount = Object.values(progress.exploredLabs).filter(Boolean).length;
  const solvedCount = Object.values(progress.solvedIds).filter(Boolean).length;
  const totalMilestones = 4 + challengeQuestions.length;
  const completedMilestones = exploredCount + solvedCount;

  return (
    <ProgressContext.Provider
      value={{
        exploredLabs: progress.exploredLabs,
        solvedIds: progress.solvedIds,
        markExplored,
        markSolved,
        completedMilestones,
        totalMilestones,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return ctx;
}
