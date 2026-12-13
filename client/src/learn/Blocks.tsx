import { useState } from "react";
import { Check, ChevronRight, Eye, FlaskConical, Lightbulb, Sparkles, X } from "lucide-react";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { useLesson } from "./LessonContext";
import { Markup } from "./Markup";
import type { Block } from "./types";
import { VISUALS } from "./visuals";

/** Renders one lesson block. Each kind has its own job in the flow of a lesson. */
export function LessonBlock({ block }: { block: Block }) {
  switch (block.t) {
    case "wonder":
      return <Wonder text={block.text} />;
    case "h":
      return <h2 className="mt-14 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.04em]">{block.text}</h2>;
    case "p":
      return (
        <p className="mt-5 font-serif text-[1.13rem] leading-[1.7] text-[#2d302a]">
          <Markup text={block.text} />
        </p>
      );
    case "visual":
      return <Visual id={block.v} caption={block.caption} />;
    case "notice":
      return <Notice items={block.items} />;
    case "predict":
      return <Predict {...block} />;
    case "define":
      return <Define term={block.term} text={block.text} />;
    case "formula":
      return <Formula parts={block.parts} caption={block.caption} />;
    case "example":
      return <Example title={block.title} steps={block.steps} />;
    case "life":
      return <Life items={block.items} />;
    case "exercise":
      // Exercises belong to book sections, which the terminal renders.
      return null;
  }
}

function Wonder({ text }: { text: string }) {
  return (
    <div className="relative mt-2 border-l-4 border-[#b7eb2d] bg-[#191b17] px-6 py-6 text-[#f4f1e8] sm:px-8">
      <div className="mb-2 flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#b7eb2d]">
        <Sparkles className="h-3.5 w-3.5" /> Start with a question
      </div>
      <p className="font-serif text-[1.22rem] leading-[1.55]">
        <Markup text={text} />
      </p>
    </div>
  );
}

function Visual({ id, caption }: { id: string; caption?: string }) {
  const entry = VISUALS[id];
  if (!entry) return null;
  const Component = entry.component;
  if (entry.bench) {
    return (
      <figure className="-mx-5 mt-10 border-y-4 border-[#191b17] bg-[#efece3] p-4 sm:mx-0 sm:border-x sm:border-y sm:p-6" data-visual={id}>
        <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#3f6212]">
            <FlaskConical className="h-3.5 w-3.5" /> Lab bench
          </span>
          {caption && <span className="text-sm text-[#4d5047]">{caption}</span>}
        </figcaption>
        <Component />
      </figure>
    );
  }
  return (
    <figure className="mt-10" data-visual={id}>
      <Component />
      {caption && <figcaption className="mt-3 text-sm italic text-[#5c6055]">{caption}</figcaption>}
    </figure>
  );
}

function Notice({ items }: { items: string[] }) {
  return (
    <div className="mt-6 border border-[#191b17]/15 bg-white/60 p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">
        <Eye className="h-3.5 w-3.5" /> Play with it and notice
      </div>
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 text-[1rem] leading-[1.6]">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center bg-[#191b17] font-mono text-[0.65rem] text-[#f4f1e8]">{i + 1}</span>
            <span>
              <Markup text={it} />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Predict({ id, q, options, answer, explain }: { id: string; q: string; options: string[]; answer: number; explain: string }) {
  const { predictions, predict } = useLearnProgress();
  const chosen = predictions[id];
  const committed = chosen !== undefined;
  return (
    <div className="mt-10 border-2 border-[#191b17] p-5 sm:p-6" data-predict={id}>
      <div className="mb-2 flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#c2410c]">
        <Lightbulb className="h-3.5 w-3.5" /> Predict before you check
      </div>
      <p className="font-serif text-[1.15rem] leading-[1.55]">
        <Markup text={q} />
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {options.map((opt, i) => {
          const isAnswer = i === answer;
          const isChosen = i === chosen;
          let cls = "border-[#191b17]/25 hover:border-[#191b17] hover:bg-white";
          if (committed && isAnswer) cls = "border-[#4d7c0f] bg-[#ecfccb] text-[#365314]";
          else if (committed && isChosen) cls = "border-[#be123c] bg-[#ffe4e6] text-[#881337]";
          else if (committed) cls = "border-[#191b17]/10 opacity-60";
          return (
            <button
              key={i}
              type="button"
              disabled={committed}
              onClick={() => predict(id, i)}
              className={`flex items-center justify-between gap-3 border px-4 py-3 text-left text-[0.98rem] transition-colors disabled:cursor-default ${cls}`}
            >
              <span>
                <Markup text={opt} />
              </span>
              {committed && isAnswer && <Check className="h-4 w-4 shrink-0" aria-label="Correct answer" />}
              {committed && isChosen && !isAnswer && <X className="h-4 w-4 shrink-0" aria-label="Your guess" />}
            </button>
          );
        })}
      </div>
      {committed && (
        <div className="mt-4 border-t border-[#191b17]/15 pt-4" role="status">
          <p className="text-sm font-semibold">{chosen === answer ? "Your intuition was right." : "Not quite, and that's the useful kind of surprise."}</p>
          <p className="mt-1.5 leading-[1.6] text-[#2d302a]">
            <Markup text={explain} />
          </p>
        </div>
      )}
    </div>
  );
}

function Define({ term, text }: { term: string; text: string }) {
  return (
    <div className="mt-10 grid gap-2 border-y-2 border-[#191b17] py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
      <div>
        <div className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">Definition</div>
        <div className="mt-1 font-display text-xl font-semibold tracking-[-0.03em]">{term}</div>
      </div>
      <p className="font-serif text-[1.08rem] leading-[1.65]">
        <Markup text={text} />
      </p>
    </div>
  );
}

function Formula({ parts, caption }: { parts: (string | [string, string])[]; caption?: string }) {
  const { palette, colors, highlight, setHighlight } = useLesson();
  return (
    <figure className="mt-8 text-center">
      <div className="inline-block border border-[#191b17]/15 bg-white px-6 py-5 font-mono text-[clamp(1.2rem,3.2vw,1.7rem)] leading-snug">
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
              className="cursor-help rounded-sm px-0.5 font-semibold outline-none transition-colors"
              style={{ color, background: highlight === key ? `${color}22` : undefined }}
            >
              {sym}
            </span>
          );
        })}
      </div>
      {caption && (
        <figcaption className="mx-auto mt-3 max-w-[520px] text-sm text-[#5c6055]">
          <Markup text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

function Example({ title, steps }: { title: string; steps: string[] }) {
  const [shown, setShown] = useState(1);
  return (
    <div className="mt-10 bg-[#e7e4da] p-5 sm:p-6">
      <div className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">Worked example</div>
      <h3 className="mt-1 font-display text-lg font-semibold tracking-[-0.03em]">{title}</h3>
      <ol className="mt-4 space-y-3">
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flex gap-3 leading-[1.6]">
            <span className="font-mono text-sm text-[#5c6055]">{i + 1}.</span>
            <span>
              <Markup text={s} />
            </span>
          </li>
        ))}
      </ol>
      {shown < steps.length && (
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => setShown((n) => n + 1)} className="inline-flex items-center gap-1.5 bg-[#191b17] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#f4f1e8] hover:bg-[#2d302a]">
            Next step <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => setShown(steps.length)} className="text-xs font-semibold uppercase tracking-[0.1em] text-[#5c6055] hover:text-[#191b17]">
            Show all
          </button>
        </div>
      )}
    </div>
  );
}

function Life({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="mt-10">
      <div className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">Where you'll meet it</div>
      <div className="mt-3 grid gap-px bg-[#191b17]/15 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.title} className="bg-[#f4f1e8] p-4">
            <div className="font-display font-semibold tracking-[-0.02em]">{it.title}</div>
            <p className="mt-1 text-sm leading-[1.55] text-[#4d5047]">
              <Markup text={it.text} />
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
