import { useState } from "react";
import { ArrowUpRight, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { ChallengeQuestion, LabId, challengeQuestions } from "@/data/mathCurriculum";

interface ConceptChallengeProps {
  solvedIds: Record<string, boolean>;
  onMarkSolved: (questionId: string) => void;
  onOpenLab: (labId: LabId) => void;
}

export function ConceptChallenge({
  solvedIds,
  onMarkSolved,
  onOpenLab,
}: ConceptChallengeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const question: ChallengeQuestion = challengeQuestions[activeIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;

  const handleSelectOption = (idx: number) => {
    setSelectedOption(idx);
    if (idx === question.correctIndex) {
      onMarkSolved(question.id);
    }
  };

  const handleSelectQuestion = (idx: number) => {
    setActiveIndex(idx);
    setSelectedOption(null);
    setShowHint(false);
  };

  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  return (
    <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
      {/* Question Index List */}
      <div className="border border-white/15 bg-[#121510] p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">
            Concept Checks
          </span>
          <span className="font-mono text-xs text-[#d9d9d0]">
            {solvedCount} / {challengeQuestions.length} solved
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {challengeQuestions.map((q, idx) => {
            const active = idx === activeIndex;
            const solved = Boolean(solvedIds[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuestion(idx)}
                className={`flex w-full items-center justify-between border px-3.5 py-3 text-left transition-colors ${
                  active
                    ? "border-[#b7eb2d] bg-[#1d2219] text-[#f4f1e8]"
                    : "border-white/10 bg-transparent text-[#d9d9d0] hover:border-white/30"
                }`}
              >
                <div>
                  <span className="block text-[0.62rem] font-bold uppercase tracking-[0.13em] text-[#aeb0a6]">
                    0{idx + 1} · {q.domain}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-xs font-medium">{q.prompt}</span>
                </div>
                {solved && <CheckCircle2 className="ml-2 h-4 w-4 shrink-0 text-[#b7eb2d]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div className="flex flex-col justify-between border border-white/15 bg-[#121510] p-6 sm:p-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.15em] text-[#b7eb2d]">
              Question 0{activeIndex + 1} / {question.domain}
            </span>
            <button
              type="button"
              onClick={() => onOpenLab(question.labId)}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-[#f4f1e8] hover:border-[#b7eb2d] hover:text-[#b7eb2d]"
            >
              Test in Lab <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <h3 className="mt-5 font-display text-[1.45rem] font-semibold leading-snug tracking-[-0.03em] text-[#f4f1e8] sm:text-[1.7rem]">
            {question.prompt}
          </h3>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {question.options.map((opt, idx) => {
              const isThisSelected = selectedOption === idx;
              const isThisCorrect = idx === question.correctIndex;
              let styleClass =
                "border-white/15 bg-[#191c15] text-[#f4f1e8] hover:border-[#b7eb2d]";
              if (isAnswered) {
                if (isThisCorrect) {
                  styleClass = "border-[#b7eb2d] bg-[#b7eb2d]/15 text-[#b7eb2d]";
                } else if (isThisSelected && !isThisCorrect) {
                  styleClass = "border-red-400/70 bg-red-500/10 text-red-200";
                } else {
                  styleClass = "border-white/10 bg-[#151812] text-[#aeb0a6]";
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-center justify-between border px-4 py-3.5 text-left text-sm font-medium transition-colors ${styleClass}`}
                >
                  <span>{opt}</span>
                  {isAnswered && isThisCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b7eb2d]" />}
                  {isAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          {!isAnswered && (
            <div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#aeb0a6] hover:text-[#b7eb2d]"
              >
                <HelpCircle className="h-4 w-4" />
                {showHint ? "Hide Hint" : "Need a Hint?"}
              </button>
              {showHint && (
                <p className="mt-3 border-l-2 border-[#b7eb2d] pl-3 font-serif text-sm text-[#d9d9d0]">
                  {question.hint}
                </p>
              )}
            </div>
          )}

          {isAnswered && (
            <div className="space-y-3">
              <div
                className={`text-xs font-bold uppercase tracking-[0.14em] ${
                  isCorrect ? "text-[#b7eb2d]" : "text-amber-300"
                }`}
              >
                {isCorrect ? "Correct — Concept Verified" : "Not quite — Review the intuition"}
              </div>
              <p className="font-serif text-[1.02rem] leading-relaxed text-[#e6e6dd]">
                {question.explanation}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSelectQuestion((activeIndex + 1) % challengeQuestions.length)
                  }
                  className="btn-lime inline-flex"
                >
                  Next Question <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
