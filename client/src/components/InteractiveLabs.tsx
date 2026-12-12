import { KeyboardEvent, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { LabId } from "@/data/mathCurriculum";
import { DerivativeLab } from "./labs/DerivativeLab";
import { UnitCircleLab } from "./labs/UnitCircleLab";
import { MatrixLab } from "./labs/MatrixLab";
import { ProbabilityLab } from "./labs/ProbabilityLab";

interface TabDef {
  id: LabId;
  number: string;
  label: string;
  subtitle: string;
}

const TABS: TabDef[] = [
  { id: "calculus", number: "01", label: "Derivatives & Tangents", subtitle: "Calculus" },
  { id: "trigonometry", number: "02", label: "Unit Circle & Waves", subtitle: "Trigonometry" },
  { id: "linear-algebra", number: "03", label: "Matrix Transformations", subtitle: "Linear Algebra" },
  { id: "probability", number: "04", label: "Binomial Simulation", subtitle: "Probability" },
];

interface InteractiveLabsProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
  exploredLabs: Record<LabId, boolean>;
  onMarkExplored: (lab: LabId) => void;
}

export function InteractiveLabs({
  activeLab,
  onSelectLab,
  exploredLabs,
  onMarkExplored,
}: InteractiveLabsProps) {
  const tabRefs = useRef<Record<LabId, HTMLButtonElement | null>>({
    calculus: null,
    trigonometry: null,
    "linear-algebra": null,
    probability: null,
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = TABS[nextIndex];
      onSelectLab(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  const activeTabMeta = TABS.find((t) => t.id === activeLab) ?? TABS[0];
  const isExplored = Boolean(exploredLabs[activeLab]);

  return (
    <div>
      {/* Accessible horizontal scrollable tablist */}
      <div
        role="tablist"
        aria-label="Interactive Mathematics Labs"
        className="flex overflow-x-auto border-b border-[#191b17]/20 bg-[#e7e4da]"
      >
        {TABS.map((tab, idx) => {
          const selected = tab.id === activeLab;
          const completed = Boolean(exploredLabs[tab.id]);
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectLab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative flex shrink-0 items-center gap-3 border-r border-[#191b17]/15 px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#191b17] ${
                selected
                  ? "bg-[#f4f1e8] text-[#191b17]"
                  : "bg-[#e7e4da] text-[#5c6055] hover:bg-[#efece3] hover:text-[#191b17]"
              }`}
            >
              <span className="font-mono text-xs font-bold">{tab.number}</span>
              <span>
                <span className="block text-[0.62rem] font-bold uppercase tracking-[0.13em] opacity-75">
                  {tab.subtitle}
                </span>
                <span className="block font-display text-sm font-semibold tracking-[-0.02em]">
                  {tab.label}
                </span>
              </span>
              {completed && <CheckCircle2 className="h-4 w-4 text-[#557609]" aria-label="Explored" />}
              {selected && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 border-b-[3px] border-[#557609]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Lab Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#191b17]/15 bg-[#f4f1e8] px-5 py-4">
        <div className="text-xs font-semibold uppercase tracking-[0.13em] text-[#5c6055]">
          Lab {activeTabMeta.number} / {activeTabMeta.subtitle} —{" "}
          <span className="text-[#191b17]">{activeTabMeta.label}</span>
        </div>
        <button
          type="button"
          onClick={() => onMarkExplored(activeLab)}
          className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors ${
            isExplored
              ? "border-[#557609] bg-[#b7eb2d]/25 text-[#191b17]"
              : "border-[#191b17] bg-[#191b17] text-[#b7eb2d] hover:bg-[#2a2e26]"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isExplored ? "Concept Explored" : "Mark Concept Explored"}
        </button>
      </div>

      {/* Tabpanel */}
      <div
        role="tabpanel"
        aria-labelledby={`tab-${activeLab}`}
        className="pt-6"
      >
        {activeLab === "calculus" && <DerivativeLab />}
        {activeLab === "trigonometry" && <UnitCircleLab />}
        {activeLab === "linear-algebra" && <MatrixLab />}
        {activeLab === "probability" && <ProbabilityLab />}
      </div>
    </div>
  );
}
