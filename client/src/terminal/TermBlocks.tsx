/**
 * Lesson blocks, rendered for the terminal. Same content model as the light lessons
 * (learn/types.ts), plus exercises that are checked exactly and logged.
 */
import { FormEvent, useState } from "react";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { useBookProgress } from "@/book/BookProgressContext";
import { checkExercise, type Verdict } from "@/book/check";
import { useLesson } from "@/learn/LessonContext";
import { Markup } from "@/learn/Markup";
import type { Block, Exercise } from "@/learn/types";
import { VISUALS } from "@/learn/visuals";

const label = "t-mono text-[0.64rem] font-bold uppercase tracking-[0.14em]";

export function TermBlock({ block, section, exLabel }: { block: Block; section: string; exLabel?: string }) {
  switch (block.t) {
    case "wonder":
      return (
        <div className="border-l-2 border-[color:var(--t-amber)] bg-[#14170f] px-5 py-4">
          <div className={`${label} mb-2 text-[color:var(--t-amber)]`}>Question</div>
          <p className="text-[1.12rem] leading-[1.65] text-[#f1efe4]">
            <Markup text={block.text} />
          </p>
        </div>
      );
    case "h":
      return (
        <h2 id={block.obj ? `obj-${block.obj}` : undefined} className="mt-12 flex scroll-mt-20 items-baseline gap-3 border-b border-[color:var(--t-line)] pb-2 text-[1.35rem] font-semibold tracking-[-0.02em]">
          {block.obj && <span className={`${label} shrink-0 whitespace-nowrap text-[color:var(--t-lime)]`}>OBJ {block.obj}</span>}
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p className="mt-4 text-[1.01rem] leading-[1.75] text-[#d9d7cc]">
          <Markup text={block.text} />
        </p>
      );
    case "visual": {
      const entry = VISUALS[block.v];
      if (!entry) return null;
      const C = entry.component;
      return (
        <figure className="t-panel mt-7" data-visual={block.v}>
          <figcaption className="t-panel-h">
            <span>Instrument · {block.v}</span>
            <span className="t-up normal-case tracking-normal">● live</span>
          </figcaption>
          <div className="p-3">
            <C />
          </div>
          {block.caption && <div className="border-t border-[color:var(--t-line)] px-3 py-2 text-[0.8rem] text-[color:var(--t-dim)]">{block.caption}</div>}
        </figure>
      );
    }
    case "notice":
      return (
        <div className="mt-4 border border-[color:var(--t-line)] px-4 py-3">
          <div className={`${label} mb-2 text-[color:var(--t-cyan)]`}>Watch for</div>
          <ol className="space-y-2.5">
            {block.items.map((it, i) => (
              <li key={i} className="flex gap-3 text-[0.95rem] leading-[1.6] text-[#d9d7cc]">
                <span className="t-mono mt-0.5 shrink-0 text-[0.7rem] text-[color:var(--t-cyan)]">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <Markup text={it} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    case "predict":
      return <Predict {...block} section={section} />;
    case "define":
      return (
        <div className="mt-8 grid gap-1 border-y border-[color:var(--t-lime)]/50 py-4 sm:grid-cols-[150px_1fr] sm:gap-5">
          <div>
            <div className={`${label} text-[color:var(--t-lime)]`}>Definition</div>
            <div className="mt-1 font-semibold">{block.term}</div>
          </div>
          <p className="leading-[1.7] text-[#d9d7cc]">
            <Markup text={block.text} />
          </p>
        </div>
      );
    case "formula":
      return <Formula parts={block.parts} caption={block.caption} />;
    case "example":
      return <Example title={block.title} steps={block.steps} />;
    case "life":
      return (
        <div className="mt-10">
          <div className={`${label} text-[color:var(--t-dim)]`}>In the wild</div>
          <div className="mt-2 grid gap-px border border-[color:var(--t-line)] bg-[color:var(--t-line)] sm:grid-cols-3">
            {block.items.map((it) => (
              <div key={it.title} className="bg-[color:var(--t-panel)] p-3">
                <div className="font-semibold">{it.title}</div>
                <p className="mt-1 text-[0.84rem] leading-[1.55] text-[color:var(--t-dim)]">
                  <Markup text={it.text} />
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    case "exercise":
      return <ExerciseBlock ex={block} section={section} code={exLabel ?? block.id} />;
  }
}

function Formula({ parts, caption }: { parts: (string | [string, string])[]; caption?: string }) {
  const { palette, colors, highlight, setHighlight } = useLesson();
  return (
    <figure className="mt-7">
      <div className="t-mono overflow-x-auto border border-[color:var(--t-line)] bg-[#0d100b] px-5 py-4 text-center text-[clamp(1rem,2.4vw,1.35rem)]">
        {parts.map((part, i) => {
          if (typeof part === "string") return <span key={i}>{part}</span>;
          const [sym, key] = part;
          const color = colors[palette[key] ?? "ink"];
          return (
            <span
              key={i}
              tabIndex={0}
              onMouseEnter={() => setHighlight(key)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(key)}
              onBlur={() => setHighlight(null)}
              className="cursor-help px-0.5 font-semibold outline-none"
              style={{ color, background: highlight === key ? `color-mix(in srgb, ${color} 20%, transparent)` : undefined }}
            >
              {sym}
            </span>
          );
        })}
      </div>
      {caption && (
        <figcaption className="mt-2 text-center text-[0.82rem] text-[color:var(--t-dim)]">
          <Markup text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

function Example({ title, steps }: { title: string; steps: string[] }) {
  const [shown, setShown] = useState(1);
  return (
    <div className="t-panel mt-8">
      <div className="t-panel-h">
        <span>Worked example</span>
        <span className="text-[color:var(--t-dim)]">
          step {Math.min(shown, steps.length)}/{steps.length}
        </span>
      </div>
      <div className="p-4">
        <div className="font-semibold">{title}</div>
        <ol className="mt-3 space-y-2.5">
          {steps.slice(0, shown).map((s, i) => (
            <li key={i} className="flex gap-3 leading-[1.6] text-[#d9d7cc]">
              <span className="t-mono text-[0.75rem] text-[color:var(--t-amber)]">{i + 1}.</span>
              <span>
                <Markup text={s} />
              </span>
            </li>
          ))}
        </ol>
        {shown < steps.length && (
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setShown((n) => n + 1)} className="t-mono border border-[color:var(--t-amber)] px-3 py-1 text-[0.72rem] font-semibold text-[color:var(--t-amber)] hover:bg-[color:var(--t-amber)] hover:text-black">
              NEXT STEP ▸
            </button>
            <button type="button" onClick={() => setShown(steps.length)} className="t-mono px-2 text-[0.72rem] text-[color:var(--t-dim)] hover:text-[color:var(--t-text)]">
              SHOW ALL
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Predict({ id, q, options, answer, explain, section }: { id: string; q: string; options: string[]; answer: number; explain: string; section: string }) {
  const { predictions, predict } = useLearnProgress();
  const { note } = useBookProgress();
  const chosen = predictions[id];
  const committed = chosen !== undefined;
  return (
    <div className="t-panel mt-8" data-predict={id}>
      <div className="t-panel-h">
        <span>Predict · commit before you check</span>
        {committed && <span className={chosen === answer ? "t-up" : "t-down"}>{chosen === answer ? "HIT" : "MISS"}</span>}
      </div>
      <div className="p-4">
        <p className="text-[1.02rem] leading-[1.6]">
          <Markup text={q} />
        </p>
        <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {options.map((opt, i) => {
            let cls = "border-[#3a4233] hover:border-[color:var(--t-amber)]";
            if (committed && i === answer) cls = "border-[color:var(--t-lime)] bg-[color:var(--t-lime)]/10 text-[color:var(--t-lime)]";
            else if (committed && i === chosen) cls = "border-[color:var(--t-red)] bg-[color:var(--t-red)]/10 text-[color:var(--t-red)]";
            else if (committed) cls = "border-[color:var(--t-line)] opacity-50";
            return (
              <button
                key={i}
                type="button"
                disabled={committed}
                onClick={() => {
                  predict(id, i);
                  note({ kind: "predict", section, text: `prediction ${i === answer ? "HIT" : "MISS"}` });
                }}
                className={`flex items-center gap-2 border px-3 py-2 text-left text-[0.92rem] disabled:cursor-default ${cls}`}
              >
                <span className="t-mono text-[0.7rem] opacity-70">{String.fromCharCode(65 + i)}</span>
                <span>
                  <Markup text={opt} />
                </span>
              </button>
            );
          })}
        </div>
        {committed && (
          <p className="mt-3 border-t border-[color:var(--t-line)] pt-3 leading-[1.6] text-[#d9d7cc]" role="status">
            <Markup text={explain} />
          </p>
        )}
      </div>
    </div>
  );
}

function ExerciseBlock({ ex, section, code }: { ex: Exercise; section: string; code: string }) {
  const { solved, attempts, revealed, attempt, reveal } = useBookProgress();
  const [raw, setRaw] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [hint, setHint] = useState(false);
  const isSolved = Boolean(solved[ex.id]);
  const tries = attempts[ex.id] ?? 0;
  const isRevealed = Boolean(revealed[ex.id]);
  const choice = ex.answer.kind === "choice" ? ex.answer : null;

  const submit = (value: string, shown = value) => {
    const v = checkExercise(ex, value);
    setVerdict(v);
    if (v.feedback !== "Type an answer first.") attempt(section, ex.id, v.correct, `${code} ${v.correct ? "✓" : "✗"} ${shown}`);
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(raw);
  };

  return (
    <div className={`t-panel mt-6 ${isSolved ? "border-[color:var(--t-lime)]/50" : ""}`} data-exercise={ex.id} id={`ex-${ex.id}`}>
      <div className="t-panel-h">
        <span>
          {code} <span className="text-[color:var(--t-dim)]">· obj {ex.obj}</span>
        </span>
        <span className="tracking-normal">
          {isSolved ? <span className="t-up">✓ SOLVED</span> : tries ? <span className="text-[color:var(--t-dim)]">{tries} tr{tries === 1 ? "y" : "ies"}</span> : <span className="text-[color:var(--t-dim)]">OPEN</span>}
        </span>
      </div>
      <div className="p-4">
        <p className="text-[1rem] leading-[1.6]">
          <Markup text={ex.q} />
        </p>
        {choice ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {choice.options.map((o, i) => (
              <button
                key={o}
                type="button"
                onClick={() => submit(String(i), o)}
                className={`t-mono border px-3 py-1.5 text-[0.78rem] ${
                  isSolved && i === choice.correct ? "border-[color:var(--t-lime)] text-[color:var(--t-lime)]" : "border-[#3a4233] hover:border-[color:var(--t-amber)]"
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 border border-[#3a4233] bg-[#0d100b] px-2 focus-within:border-[color:var(--t-amber)]">
              <span className="t-mono text-[0.8rem] font-bold text-[color:var(--t-amber)]">&gt;</span>
              <input
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                placeholder={ex.format ?? "your answer"}
                aria-label={`Answer to ${code}`}
                autoComplete="off"
                spellCheck={false}
                className="t-mono min-w-0 flex-1 bg-transparent text-[0.9rem] outline-none placeholder:text-[#5d6453]"
              />
            </label>
            <button type="submit" className="t-mono shrink-0 border border-[color:var(--t-amber)] px-3 text-[0.72rem] font-bold text-[color:var(--t-amber)] hover:bg-[color:var(--t-amber)] hover:text-black">
              CHECK ⏎
            </button>
          </form>
        )}
        {verdict && (
          <p className={`t-mono mt-2 text-[0.8rem] ${verdict.correct ? "t-up" : "t-down"}`} role="status">
            {verdict.correct ? "✓ Correct." : `✗ ${verdict.feedback ?? "Not quite."}`}
          </p>
        )}
        {(isSolved || isRevealed) && (
          <div className="mt-3 border-t border-[color:var(--t-line)] pt-3 text-[0.92rem] leading-[1.6] text-[#d9d7cc]">
            <span className={`${label} mr-2 text-[color:var(--t-lime)]`}>Solution</span>
            <Markup text={ex.solution} />
          </div>
        )}
        {!isSolved && (
          <div className="t-mono mt-3 flex flex-wrap gap-4 text-[0.7rem] text-[color:var(--t-dim)]">
            {ex.hint && (
              <button type="button" onClick={() => setHint((h) => !h)} className="hover:text-[color:var(--t-text)]">
                {hint ? "HIDE HINT" : "HINT"}
              </button>
            )}
            {!isRevealed && tries >= 2 && (
              <button type="button" onClick={() => reveal(section, ex.id)} className="hover:text-[color:var(--t-text)]">
                SHOW SOLUTION
              </button>
            )}
          </div>
        )}
        {hint && ex.hint && !isSolved && (
          <p className="mt-2 text-[0.88rem] text-[color:var(--t-cyan)]">
            <Markup text={ex.hint} />
          </p>
        )}
      </div>
    </div>
  );
}
