import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Dices, Footprints, Lightbulb, Lock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { challengeKey, generateInstance } from "@shared/dojo/catalog";
import { checkAnswer } from "@shared/dojo/check";
import type { ChallengeDef, DojoDef, ModuleDef } from "@shared/dojo/types";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { hintStatus } from "@/lib/hintPolicy";
import { AnswerInput } from "./AnswerInput";
import { MathWorkspace } from "./MathWorkspace";
import { RichText } from "./RichText";

function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function fmtWait(ms: number): string {
  const m = Math.ceil(ms / 60_000);
  return m <= 1 ? "under a minute" : `${m} min`;
}

interface Props {
  dojo: DojoDef;
  module: ModuleDef;
  challenge: ChallengeDef;
  onNext?: () => void;
}

export function ChallengePanel({ dojo, module, challenge, onNext }: Props) {
  const key = challengeKey(dojo.id, module.id, challenge.id);
  const { learnerId, progressOf, open, recordAttempt, revealHint, reroll } = useDojoProgress();
  const progress = progressOf(key);
  const now = useNow(15_000);

  const instance = useMemo(
    () => generateInstance(learnerId, dojo.id, module.id, challenge, progress.roll),
    [learnerId, dojo.id, module.id, challenge, progress.roll]
  );
  const instanceId = `${key}#${progress.roll}`;

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solvedThisRoll, setSolvedThisRoll] = useState(false);
  const [stepsShown, setStepsShown] = useState(1);

  useEffect(() => {
    open(key);
    setFeedback(null);
    setSolvedThisRoll(false);
    setStepsShown(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceId]);

  // A learner who solved this before sees the solution for their original roll straight away.
  const showSolution = solvedThisRoll || (Boolean(progress.solvedAt) && progress.roll === 0);

  const submit = (raw: string) => {
    const res = checkAnswer(instance.answer, raw);
    recordAttempt(key, res.correct);
    if (res.correct) {
      setSolvedThisRoll(true);
      setFeedback({ ok: true, text: progress.solvedAt ? "Correct again. Practice keeps it sharp." : "Correct! Challenge solved." });
      if (!progress.solvedAt) toast.success(`Solved: ${challenge.name}`, { description: `${dojo.name} · ${module.name}` });
    } else {
      setFeedback({ ok: false, text: res.feedback ?? "Not quite." });
    }
  };

  const hints = challenge.hints.map((h, tier) => ({
    text: h,
    revealed: tier < progress.hintsRevealed,
    status: hintStatus(tier, {
      guided: challenge.guided,
      startedAt: progress.startedAt,
      wrongAttempts: progress.wrongAttempts,
      now,
    }),
  }));
  const nextHint = hints.find((h) => !h.revealed);

  return (
    <div className="flex flex-col gap-6">
      {/* Brief */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`border px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] ${
                challenge.guided ? "border-sky-400/50 bg-sky-400/10 text-sky-300" : "border-amber-400/50 bg-amber-400/10 text-amber-300"
              }`}
              title={challenge.guided ? "Guided level: step-by-step scaffold available" : "Solo level: same skill, no scaffold"}
            >
              {challenge.guided ? "Guided" : "Solo"}
            </span>
            {progress.roll > 0 && (
              <span className="border border-white/20 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#aeb0a6]">
                Practice roll #{progress.roll}
              </span>
            )}
          </div>
          {progress.solvedAt && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">
              <CheckCircle2 className="h-4 w-4" /> Solved
            </span>
          )}
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.04em] text-[#f4f1e8]">{challenge.name}</h2>
        <p className="mt-3 font-serif text-[1.06rem] leading-relaxed text-[#e4e3da]">
          <RichText text={instance.statement} />
        </p>
        {instance.givens && (
          <div className="mt-4 flex flex-wrap gap-2">
            {instance.givens.map((g) => (
              <span key={g} className="border border-white/15 bg-[#191d15] px-2.5 py-1 font-mono text-xs text-[#e7e6dc]">
                {g}
              </span>
            ))}
          </div>
        )}
        {instance.answer.kind !== "order" && instance.answer.kind !== "choice" && (
          <p className="mt-3 text-[0.7rem] text-[#8d9084]">These numbers are yours. Other learners get their own version of this problem.</p>
        )}
      </div>

      {/* Guided scaffold (X.0 levels only) */}
      {challenge.guided && !showSolution && (
        <div className="border border-sky-400/25 bg-sky-400/[0.04] p-4">
          <div className="mb-2 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-sky-300">
            <Footprints className="h-3.5 w-3.5" /> Guided steps
          </div>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[#d9d9d0]">
            {instance.steps.slice(0, stepsShown).map((s, i) => (
              <li key={i}>
                <RichText text={s} />
              </li>
            ))}
          </ol>
          {stepsShown < instance.steps.length && (
            <button type="button" onClick={() => setStepsShown((n) => n + 1)} className="mt-2 text-xs font-semibold text-sky-300 hover:underline">
              Show next step ({stepsShown}/{instance.steps.length})
            </button>
          )}
        </div>
      )}

      {/* Workspace */}
      <MathWorkspace starter={instance.starter} />

      {/* Answer */}
      <div className="space-y-3 border-t border-white/10 pt-5">
        <AnswerInput spec={instance.answer} format={instance.answerFormat} instanceKey={instanceId} onSubmit={submit} />
        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 border p-3 text-sm ${
              feedback.ok ? "border-[#b7eb2d]/50 bg-[#b7eb2d]/10 text-[#e9f7c4]" : "border-rose-400/40 bg-rose-400/10 text-rose-200"
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* After solving: worked solution, practice, next */}
      {showSolution ? (
        <div className="space-y-4 border border-[#b7eb2d]/30 bg-[#b7eb2d]/[0.05] p-4">
          <div className="text-[0.68rem] font-bold uppercase tracking-[0.13em] text-[#b7eb2d]">Worked solution</div>
          <p className="text-sm leading-relaxed text-[#e4e3da]">
            <RichText text={instance.solution} />
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => reroll(key)}
              className="inline-flex items-center gap-2 border border-white/25 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#f4f1e8] hover:border-[#b7eb2d]"
            >
              <Dices className="h-4 w-4" /> Practice with new numbers
            </button>
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 bg-[#b7eb2d] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#121510]"
              >
                Next challenge <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Hint ladder: struggle first, hints unlock, the answer never appears before you solve it */
        <div className="border border-white/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-[#aeb0a6]">
            <Lightbulb className="h-3.5 w-3.5 text-[#facc15]" /> Hints
          </div>
          <ul className="space-y-2 text-sm">
            {hints
              .filter((h) => h.revealed)
              .map((h, i) => (
                <li key={i} className="border-l-2 border-[#facc15]/60 pl-3 text-[#e4e3da]">
                  <RichText text={h.text} />
                </li>
              ))}
          </ul>
          {nextHint ? (
            nextHint.status.unlocked ? (
              <button type="button" onClick={() => revealHint(key)} className="mt-2 text-xs font-semibold text-[#facc15] hover:underline">
                Reveal hint {progress.hintsRevealed + 1} of {hints.length}
              </button>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#8d9084]">
                <Lock className="h-3.5 w-3.5" /> Struggle first: hint {progress.hintsRevealed + 1} unlocks in {fmtWait(nextHint.status.msLeft)} or after{" "}
                {nextHint.status.attemptsLeft} more honest attempt{nextHint.status.attemptsLeft === 1 ? "" : "s"}.
              </p>
            )
          ) : (
            <p className="mt-2 text-xs text-[#8d9084]">No more hints. Re-read the module resources, or ask in the community for a hint, not the answer.</p>
          )}
        </div>
      )}
    </div>
  );
}
