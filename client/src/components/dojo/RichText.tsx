/** Renders challenge text: `backticks` become inline maths, newlines are kept. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <span className={`whitespace-pre-line ${className}`}>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} className="mx-0.5 rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-[0.92em] text-[#e9f7c4]">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}
