import { FormEvent, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Send } from "lucide-react";
import type { AnswerSpec } from "@shared/dojo/types";

interface Props {
  spec: AnswerSpec;
  format?: string;
  /** Changes whenever a new instance is shown, to reset local input state. */
  instanceKey: string;
  onSubmit: (raw: string) => void;
}

const submitBtn =
  "inline-flex items-center justify-center gap-2 bg-[#b7eb2d] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#121510] hover:bg-[#c8f55a] disabled:opacity-40";

export function AnswerInput({ spec, format, instanceKey, onSubmit }: Props) {
  const [text, setText] = useState("");
  const [choice, setChoice] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);

  useEffect(() => {
    setText("");
    setChoice(null);
    setOrder(spec.kind === "order" ? spec.lines.map((_, i) => i) : []);
  }, [instanceKey, spec]);

  if (spec.kind === "choice") {
    return (
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (choice !== null) onSubmit(String(choice));
        }}
        className="space-y-2"
      >
        <fieldset className="space-y-2">
          <legend className="sr-only">Choose one answer</legend>
          {spec.options.map((opt, i) => (
            <label
              key={opt}
              className={`flex cursor-pointer items-start gap-3 border p-3 text-sm ${
                choice === i ? "border-[#b7eb2d] bg-[#1c2118]" : "border-white/15 hover:border-white/35"
              }`}
            >
              <input type="radio" name="choice" className="mt-1 accent-[#b7eb2d]" checked={choice === i} onChange={() => setChoice(i)} />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className={submitBtn} disabled={choice === null}>
          <Send className="h-4 w-4" /> Submit
        </button>
      </form>
    );
  }

  if (spec.kind === "order") {
    const move = (pos: number, delta: number) => {
      const to = pos + delta;
      if (to < 0 || to >= order.length) return;
      const next = [...order];
      [next[pos], next[to]] = [next[to], next[pos]];
      setOrder(next);
    };
    return (
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit(order.join(","));
        }}
        className="space-y-2"
      >
        <ol className="space-y-1.5">
          {order.map((lineIdx, pos) => (
            <li key={lineIdx} className="flex items-stretch gap-2 border border-white/15 bg-[#191d15]">
              <span className="grid w-8 shrink-0 place-items-center border-r border-white/10 font-mono text-xs text-[#b7eb2d]">{pos + 1}</span>
              <span className="flex-1 py-2.5 pr-2 text-sm leading-snug">{spec.lines[lineIdx]}</span>
              <span className="flex flex-col border-l border-white/10">
                <button type="button" aria-label="Move up" onClick={() => move(pos, -1)} disabled={pos === 0} className="flex-1 px-2 hover:bg-white/10 disabled:opacity-25">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" aria-label="Move down" onClick={() => move(pos, 1)} disabled={pos === order.length - 1} className="flex-1 px-2 hover:bg-white/10 disabled:opacity-25">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ol>
        <button type="submit" className={submitBtn}>
          <Send className="h-4 w-4" /> Submit proof
        </button>
      </form>
    );
  }

  const placeholder =
    format ??
    (spec.kind === "vector"
      ? `${spec.values.length} numbers, comma-separated`
      : spec.kind === "set"
        ? "values, comma-separated, any order"
        : spec.kind === "expression"
          ? `a formula in ${spec.variables.join(", ")}`
          : "a number: fractions, sqrt(), pi all work");

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        if (text.trim()) onSubmit(text);
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label="Your answer"
        spellCheck={false}
        autoComplete="off"
        className="flex-1 border border-white/20 bg-[#0c0e0b] px-3.5 py-3 font-mono text-sm text-[#f4f1e8] outline-none placeholder:text-[#6f7367] focus:border-[#b7eb2d]"
      />
      <button type="submit" className={submitBtn} disabled={!text.trim()}>
        <Send className="h-4 w-4" /> Check
      </button>
    </form>
  );
}
