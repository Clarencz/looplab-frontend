import { Fragment } from "react";
import { Link } from "wouter";
import { useLesson } from "./LessonContext";
import { conceptById } from "./content";

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\{\{[^}]+\}\}|\[\[[^\]]+\]\])/g;

function fmt(v: string | number | undefined): string {
  if (v === undefined) return "…";
  if (typeof v === "string") return v;
  if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
  const r = Math.round(v * 1000) / 1000;
  return String(r).replace("-", "−");
}

/** Renders lesson text: bold, maths, colour links, live values and concept links. */
export function Markup({ text }: { text: string }) {
  const { palette, colors, values, setHighlight } = useLesson();
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith("**"))
          return (
            <strong key={i}>
              {/* bold may wrap a live value: **{{=kind}}** */}
              <Markup text={part.slice(2, -2)} />
            </strong>
          );
        if (part.startsWith("`"))
          return (
            <code key={i} className="mk-code mx-0.5 whitespace-nowrap bg-[#191b17]/[0.06] px-1.5 py-0.5 font-mono text-[0.9em]">
              {/* live values may sit inside maths: `y = {{=m}}x` */}
              {part
                .slice(1, -1)
                .split(/(\{\{=[^}]+\}\})/)
                .map((bit, j) => (bit.startsWith("{{=") ? <span key={j} className="tabular-nums">{fmt(values[bit.slice(3, -2).trim()])}</span> : bit))}
            </code>
          );
        if (part.startsWith("{{=")) {
          const name = part.slice(3, -2).trim();
          return (
            <span key={i} className="mk-live mx-0.5 inline-block min-w-[2.2em] border-b-2 border-dotted border-[#191b17]/40 text-center font-mono text-[0.92em] tabular-nums">
              {fmt(values[name])}
            </span>
          );
        }
        if (part.startsWith("{{")) {
          const [key, label] = part.slice(2, -2).split("|");
          const color = colors[palette[key] ?? "ink"];
          return (
            <span
              key={i}
              tabIndex={0}
              onMouseEnter={() => setHighlight(key)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(key)}
              onBlur={() => setHighlight(null)}
              className="cursor-help font-semibold underline decoration-2 underline-offset-[3px] outline-none"
              style={{ color, textDecorationColor: `${color}55` }}
            >
              {label ?? key}
            </span>
          );
        }
        if (part.startsWith("[[")) {
          const [id, label] = part.slice(2, -2).split("|");
          const c = conceptById(id);
          return (
            <Link key={i} href={`/learn/${id}`} className="mk-link font-semibold text-[#3f6212] underline decoration-[#b7eb2d] decoration-2 underline-offset-[3px] hover:bg-[#b7eb2d]/30">
              {label ?? c?.title ?? id}
            </Link>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
