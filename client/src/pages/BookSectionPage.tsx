/**
 * The reading workstation for one book section. Left: where you are in the book and
 * which objectives you've shown. Centre: the lesson. Right: live readings from the
 * instruments (with their history), your event log and the section's terms.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useBookProgress, objectiveMastery, sectionMastery } from "@/book/BookProgressContext";
import { exercisesOf, isWrittenSection, lessonFor, neighbours, sectionById, type SectionRef } from "@/book/library";
import { LessonProvider, type Values } from "@/learn/LessonContext";
import { TERM_COLORS } from "@/learn/palette";
import { TermBlock } from "@/terminal/TermBlocks";
import { TerminalShell, type Hotkey } from "@/terminal/Shell";
import NotFound from "./NotFound";

const pct = (v: number) => `${Math.round(v * 100)}%`;

function Bar({ v, className = "" }: { v: number; className?: string }) {
  return (
    <span className={`relative block h-1.5 bg-[#20261c] ${className}`} aria-hidden>
      <span className="absolute inset-y-0 left-0 bg-[color:var(--t-lime)]" style={{ width: `${Math.round(v * 100)}%` }} />
    </span>
  );
}

function Panel({ title, right, children, className = "" }: { title: string; right?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`t-panel ${className}`} aria-label={title}>
      <div className="t-panel-h">
        <span>{title}</span>
        {right}
      </div>
      {children}
    </section>
  );
}

/* ---------- live readings with history ---------- */

interface Reading {
  v: string | number;
  hist: number[];
}

function Spark({ hist }: { hist: number[] }) {
  if (hist.length < 2) return <svg width={70} height={18} aria-hidden />;
  const lo = Math.min(...hist);
  const hi = Math.max(...hist);
  const span = hi - lo || 1;
  const pts = hist.map((h, i) => `${(i / (hist.length - 1)) * 68 + 1},${17 - ((h - lo) / span) * 15}`).join(" ");
  const up = hist[hist.length - 1] >= hist[hist.length - 2];
  return (
    <svg width={70} height={18} aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? "var(--t-lime)" : "var(--t-red)"} strokeWidth={1.4} />
    </svg>
  );
}

function Watch({ readings }: { readings: Record<string, Reading> }) {
  const keys = Object.keys(readings);
  return (
    <Panel title="Watch" right={<span className="t-up normal-case tracking-normal">● {keys.length} live</span>}>
      {keys.length === 0 ? (
        <p className="p-3 text-[0.8rem] text-[color:var(--t-dim)]">Readings appear here as you move the instruments.</p>
      ) : (
        <table className="t-mono w-full text-[0.72rem]">
          <tbody>
            {keys.map((k) => {
              const r = readings[k];
              const h = r.hist;
              const d = h.length > 1 ? h[h.length - 1] - h[h.length - 2] : 0;
              return (
                <tr key={k} className="border-b border-[color:var(--t-line)] last:border-0">
                  <td className="px-2 py-1 text-[color:var(--t-dim)]">{k}</td>
                  <td className="max-w-[120px] truncate px-1 py-1 text-right font-semibold text-[color:var(--t-amber)]" title={String(r.v)}>
                    {typeof r.v === "number" ? String(+r.v.toFixed(4)).replace("-", "−") : r.v}
                  </td>
                  <td className={`w-10 px-1 py-1 text-right ${d > 0 ? "t-up" : d < 0 ? "t-down" : "text-[color:var(--t-dim)]"}`}>{d > 0 ? "▲" : d < 0 ? "▼" : "·"}</td>
                  <td className="px-2 py-1">
                    <Spark hist={h} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}

function Log({ section }: { section: string }) {
  const { log } = useBookProgress();
  const mine = log.filter((e) => e.section === section).slice(0, 40);
  const color = { solve: "t-up", miss: "t-down", reveal: "text-[color:var(--t-cyan)]", predict: "text-[color:var(--t-amber)]", open: "text-[color:var(--t-dim)]" } as const;
  return (
    <Panel title="Log" right={<span className="text-[color:var(--t-dim)]">{mine.length}</span>}>
      <ol className="t-mono max-h-[260px] overflow-y-auto text-[0.68rem] term-scroll" aria-live="polite">
        {mine.length === 0 && <li className="p-3 text-[color:var(--t-dim)]">Nothing yet.</li>}
        {mine.map((e, i) => (
          <li key={`${e.at}-${i}`} className="flex gap-2 border-b border-[color:var(--t-line)] px-2 py-1 last:border-0">
            <span className="shrink-0 text-[color:var(--t-dim)]">{new Date(e.at).toTimeString().slice(0, 8)}</span>
            <span className={`truncate ${color[e.kind]}`}>{e.text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ---------- left column ---------- */

function Contents({ current }: { current: SectionRef }) {
  const { solved } = useBookProgress();
  return (
    <Panel title={`${current.book.code} · Ch ${current.chapter.n}`} right={<span className="normal-case tracking-normal text-[color:var(--t-dim)]">{current.chapter.title}</span>}>
      <ul>
        {(current.chapter.sections ?? []).map((s) => {
          const here = s.id === current.section.id;
          const m = sectionMastery(solved, s.id);
          return (
            <li key={s.id}>
              <Link
                href={`/book/${s.id}`}
                aria-current={here ? "page" : undefined}
                className={`block border-l-2 px-2.5 py-2 ${here ? "border-[color:var(--t-amber)] bg-[#1a1f15]" : "border-transparent hover:bg-[#151912]"}`}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="t-mono text-[0.7rem] font-bold text-[color:var(--t-amber)]">{s.n}</span>
                  <span className="t-mono text-[0.66rem] text-[color:var(--t-dim)]">{isWrittenSection(s.id) ? pct(m) : "queued"}</span>
                </span>
                <span className="mt-0.5 block text-[0.8rem] leading-snug">{s.title}</span>
                {isWrittenSection(s.id) && <Bar v={m} className="mt-1.5" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Objectives({ current }: { current: SectionRef }) {
  const { solved } = useBookProgress();
  return (
    <Panel title="Objectives" right={<span className="normal-case tracking-normal text-[color:var(--t-dim)]">from the book</span>}>
      <ol>
        {current.section.objectives.map((o, i) => {
          const { done, total } = objectiveMastery(solved, current.section.id, i + 1);
          const full = total > 0 && done === total;
          return (
            <li key={o}>
              <a href={`#obj-${i + 1}`} className="flex gap-2 border-b border-[color:var(--t-line)] px-2.5 py-2 last:border-0 hover:bg-[#151912]">
                <span className={`t-mono mt-0.5 text-[0.7rem] ${full ? "t-up" : "text-[color:var(--t-dim)]"}`}>{full ? "✓" : i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.78rem] leading-snug">{o}</span>
                  <span className="t-mono mt-1 block text-[0.64rem] text-[color:var(--t-dim)]">
                    {total ? `${done}/${total} exercises` : "read-through"}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function Source({ current }: { current: SectionRef }) {
  const { book, section } = current;
  return (
    <Panel title="Source">
      <div className="space-y-2 p-2.5 text-[0.76rem] leading-snug text-[color:var(--t-dim)]">
        <p>
          Follows <span className="text-[color:var(--t-text)]">{book.title}</span> §{section.n}, {book.publisher}. Section order and objectives are the book's; explanations, instruments and exercises are
          MathematLab's own.
        </p>
        <p className="t-mono flex flex-col gap-1 text-[0.68rem]">
          <a href={section.url} target="_blank" rel="noreferrer" className="text-[color:var(--t-cyan)] hover:underline">
            Read §{section.n} in the book ↗
          </a>
          <a href={book.licence.url} target="_blank" rel="noreferrer" className="hover:underline">
            Book licence: {book.licence.name} ↗
          </a>
        </p>
      </div>
    </Panel>
  );
}

/* ---------- page ---------- */

export default function BookSectionPage() {
  const { sectionId } = useParams<{ sectionId: string }>();
  const ref = sectionById(sectionId);
  const lesson = lessonFor(sectionId);
  const [, navigate] = useLocation();
  const { open, solved } = useBookProgress();
  const [readings, setReadings] = useState<Record<string, Reading>>({});
  const article = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref) open(ref.section.id);
    setReadings({});
    article.current?.scrollTo({ top: 0 });
  }, [ref, open]);

  const onValues = useCallback((vals: Values) => {
    setReadings((prev) => {
      const next: Record<string, Reading> = { ...prev };
      let changed = false;
      for (const [k, v] of Object.entries(vals)) {
        const old = prev[k];
        if (old && old.v === v) continue;
        changed = true;
        const hist = typeof v === "number" ? [...(old?.hist ?? []), v].slice(-40) : old?.hist ?? [];
        next[k] = { v, hist };
      }
      return changed ? next : prev;
    });
  }, []);

  const { prev, next } = ref ? neighbours(ref.section.id) : {};
  const exercises = ref ? exercisesOf(ref.section.id) : [];
  const hotkeys = useMemo<Hotkey[]>(() => {
    const keys: Hotkey[] = [];
    if (prev) keys.push({ key: "[", label: `prev ${prev.section.n}`, run: () => navigate(`/book/${prev.section.id}`) });
    if (next) keys.push({ key: "]", label: `next ${next.section.n}`, run: () => navigate(`/book/${next.section.id}`) });
    keys.push({
      key: "E",
      label: "next exercise",
      run: () => {
        const target = exercises.find((e) => !solved[e.id]) ?? exercises[0];
        const el = target && document.getElementById(`ex-${target.id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.querySelector<HTMLElement>("input, button")?.focus({ preventScroll: true });
      },
    });
    return keys;
  }, [prev, next, exercises, solved, navigate]);

  if (!ref) return <NotFound />;
  const { book, chapter, section } = ref;
  const mastery = sectionMastery(solved, section.id);
  const solvedHere = exercises.filter((e) => solved[e.id]).length;
  let exN = 0;

  return (
    <TerminalShell
      section={section.id}
      hotkeys={hotkeys}
      status={
        <>
          {book.title} · {book.publisher}
        </>
      }
    >
      <div className="grid h-full gap-px bg-[color:var(--t-line)] lg:grid-cols-[250px_minmax(0,1fr)_330px]">
        <aside className="term-scroll order-2 space-y-px overflow-y-auto bg-[color:var(--t-bg)] lg:order-1">
          <Contents current={ref} />
          <Objectives current={ref} />
          <Source current={ref} />
        </aside>

        <div ref={article} className="term-scroll order-1 min-w-0 overflow-y-auto bg-[color:var(--t-bg)] lg:order-2">
          <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[color:var(--t-line)] bg-[color:var(--t-bar)]/95 px-4 py-2 backdrop-blur">
            <span className="t-mono text-[0.8rem] font-bold text-[color:var(--t-amber)]">{section.code}</span>
            <h1 className="min-w-0 flex-1 truncate text-[0.95rem] font-semibold">{section.title}</h1>
            <span className="t-mono text-[0.68rem] text-[color:var(--t-dim)]">{lesson ? `~${lesson.minutes} min` : "queued"}</span>
            {lesson && (
              <span className="t-mono flex items-center gap-2 text-[0.68rem]">
                <span className="text-[color:var(--t-dim)]">MASTERY</span>
                <Bar v={mastery} className="w-20" />
                <span className="text-[color:var(--t-lime)]">
                  {solvedHere}/{exercises.length}
                </span>
              </span>
            )}
          </div>

          <article className="mx-auto max-w-[800px] px-4 pb-16 pt-6 sm:px-8" key={section.id}>
            <div className="t-mono mb-5 text-[0.68rem] uppercase tracking-[0.12em] text-[color:var(--t-dim)]">
              {book.title} › Ch {chapter.n} {chapter.title} › §{section.n}
            </div>
            {lesson ? (
              <LessonProvider palette={lesson.palette} colors={TERM_COLORS} onValues={onValues}>
                {lesson.blocks.map((b, i) => (
                  <TermBlock key={i} block={b} section={section.id} exLabel={b.t === "exercise" ? `EX ${section.n}.${++exN}` : undefined} />
                ))}
              </LessonProvider>
            ) : (
              <div className="t-panel p-5">
                <div className="t-mono text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[color:var(--t-amber)]">Queued</div>
                <p className="mt-2 text-[color:var(--t-dim)]">
                  This section's interactive lesson isn't written yet. Read it in the book meanwhile:{" "}
                  <a className="text-[color:var(--t-cyan)] underline" href={section.url} target="_blank" rel="noreferrer">
                    §{section.n} ↗
                  </a>
                </p>
              </div>
            )}

            <nav className="mt-14 grid gap-px border border-[color:var(--t-line)] bg-[color:var(--t-line)] sm:grid-cols-2" aria-label="Section order">
              {prev ? (
                <Link href={`/book/${prev.section.id}`} className="bg-[color:var(--t-panel)] p-4 hover:bg-[#151912]">
                  <span className="t-mono text-[0.66rem] text-[color:var(--t-dim)]">[ PREV</span>
                  <span className="mt-1 block font-semibold">
                    {prev.section.code} {prev.section.title}
                  </span>
                </Link>
              ) : (
                <Link href="/book" className="bg-[color:var(--t-panel)] p-4 hover:bg-[#151912]">
                  <span className="t-mono text-[0.66rem] text-[color:var(--t-dim)]">LIBRARY</span>
                  <span className="mt-1 block font-semibold">All books and chapters</span>
                </Link>
              )}
              {next ? (
                <Link href={`/book/${next.section.id}`} className="bg-[color:var(--t-panel)] p-4 text-right hover:bg-[#151912]">
                  <span className="t-mono text-[0.66rem] text-[color:var(--t-dim)]">NEXT ]</span>
                  <span className="mt-1 block font-semibold">
                    {next.section.code} {next.section.title}
                  </span>
                </Link>
              ) : (
                <Link href="/book" className="bg-[color:var(--t-panel)] p-4 text-right hover:bg-[#151912]">
                  <span className="t-mono text-[0.66rem] text-[color:var(--t-dim)]">END OF WRITTEN SECTIONS</span>
                  <span className="mt-1 block font-semibold">Back to the library</span>
                </Link>
              )}
            </nav>
          </article>
        </div>

        <aside className="term-scroll order-3 space-y-px overflow-y-auto bg-[color:var(--t-bg)]">
          <Watch readings={readings} />
          <Log section={section.id} />
          {lesson && (
            <Panel title="Terms">
              <dl className="text-[0.78rem]">
                {lesson.terms.map((t) => (
                  <div key={t.term} className="border-b border-[color:var(--t-line)] px-2.5 py-2 last:border-0">
                    <dt className="font-semibold text-[color:var(--t-amber)]">{t.term}</dt>
                    <dd className="mt-0.5 font-sans leading-snug text-[color:var(--t-dim)]">{t.def}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          )}
        </aside>
      </div>
    </TerminalShell>
  );
}
