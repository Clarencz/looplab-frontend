/**
 * The library: every book in reading order, every chapter as a row, with what's
 * written, what's queued and how much of it you've mastered. J/K to move, Enter to open.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useBookProgress, sectionMastery } from "@/book/BookProgressContext";
import { BOOKS, FIRST_SECTION, SECTIONS, exercisesOf, isWrittenSection, sectionById, type Book, type BookChapter } from "@/book/library";
import { TerminalShell, type Hotkey } from "@/terminal/Shell";

const pct = (v: number) => `${Math.round(v * 100)}%`;

function chapterStats(chapter: BookChapter, solved: Record<string, number>) {
  const secs = chapter.sections ?? [];
  const written = secs.filter((s) => isWrittenSection(s.id));
  const mastery = written.length ? written.reduce((n, s) => n + sectionMastery(solved, s.id), 0) / written.length : 0;
  return { secs, written, mastery };
}

type RowRef = { kind: "chapter"; book: Book; chapter: BookChapter } | { kind: "section"; id: string };

export default function BookLibraryPage() {
  const [, navigate] = useLocation();
  const { solved, nextUp, solvedCount, totalExercises, last } = useBookProgress();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ "at-1": true });
  const [sel, setSel] = useState(0);
  const rowEls = useRef<(HTMLElement | null)[]>([]);

  const rows = useMemo<RowRef[]>(
    () =>
      BOOKS.flatMap((book) =>
        book.chapters.flatMap((chapter) => {
          const key = `${book.id}-${chapter.n}`;
          const head: RowRef = { kind: "chapter", book, chapter };
          return expanded[key] && chapter.sections ? [head, ...chapter.sections.map((s) => ({ kind: "section" as const, id: s.id }))] : [head];
        }),
      ),
    [expanded],
  );

  useEffect(() => {
    rowEls.current[sel]?.focus({ preventScroll: false });
  }, [sel]);

  const activate = (r: RowRef) => {
    if (r.kind === "section") navigate(`/book/${r.id}`);
    else if (r.chapter.sections) setExpanded((e) => ({ ...e, [`${r.book.id}-${r.chapter.n}`]: !e[`${r.book.id}-${r.chapter.n}`] }));
    else window.open(r.book.url, "_blank", "noreferrer");
  };

  const hotkeys: Hotkey[] = [
    { key: "J", label: "down", run: () => setSel((s) => Math.min(rows.length - 1, s + 1)) },
    { key: "K", label: "up", run: () => setSel((s) => Math.max(0, s - 1)) },
  ];

  const resume = sectionById(nextUp ?? last ?? FIRST_SECTION.section.id) ?? FIRST_SECTION;
  const chaptersTotal = BOOKS.reduce((n, b) => n + b.chapters.filter((c) => !c.sameAs).length, 0);
  const writtenSections = SECTIONS.filter((r) => isWrittenSection(r.section.id)).length;
  let i = -1;

  return (
    <TerminalShell hotkeys={hotkeys} status={<>Lessons follow OpenStax and Mathematics for Machine Learning</>}>
      <div className="grid h-full gap-px bg-[color:var(--t-line)] lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="term-scroll min-w-0 overflow-y-auto bg-[color:var(--t-bg)]">
          <div className="sticky top-0 z-10 border-b border-[color:var(--t-line)] bg-[color:var(--t-bar)] px-4 py-2">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
              <h1 className="t-mono text-[0.8rem] font-bold tracking-[0.1em] text-[color:var(--t-amber)]">LIBRARY</h1>
              {[
                ["BOOKS", BOOKS.length],
                ["CHAPTERS", chaptersTotal],
                ["SECTIONS WRITTEN", writtenSections],
                ["EXERCISES SOLVED", `${solvedCount}/${totalExercises}`],
              ].map(([k, v]) => (
                <span key={k} className="t-mono text-[0.68rem]">
                  <span className="text-[color:var(--t-dim)]">{k} </span>
                  <span className="font-semibold">{v}</span>
                </span>
              ))}
            </div>
          </div>
          <table className="w-full border-collapse text-left">
            <thead className="t-mono text-[0.62rem] uppercase tracking-[0.12em] text-[color:var(--t-dim)]">
              <tr className="border-b border-[color:var(--t-line)]">
                <th className="w-20 px-3 py-1.5 font-semibold">Code</th>
                <th className="px-2 py-1.5 font-semibold">Chapter / section</th>
                <th className="hidden w-24 px-2 py-1.5 font-semibold sm:table-cell">Sections</th>
                <th className="w-36 px-2 py-1.5 font-semibold">Mastery</th>
                <th className="w-24 px-3 py-1.5 text-right font-semibold">Status</th>
              </tr>
            </thead>
            {BOOKS.map((book, bi) => (
              <tbody key={book.id}>
                {(bi === 0 || BOOKS[bi - 1].part !== book.part) && (
                  <tr>
                    <td colSpan={5} className="t-mono bg-[#0d100b] px-3 pb-1 pt-4 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[color:var(--t-lime)]">
                      {book.part === "foundations" ? "Part I · Foundations (OpenStax)" : "Part II · Mathematics for machine learning"}
                    </td>
                  </tr>
                )}
                <tr className="border-y border-[color:var(--t-line)] bg-[color:var(--t-bar)]">
                  <td className="t-mono px-3 py-2 text-[0.78rem] font-bold text-[color:var(--t-amber)]">{book.code}</td>
                  <td colSpan={4} className="px-2 py-2">
                    <span className="font-semibold">{book.title}</span>
                    <span className="ml-2 text-[0.75rem] text-[color:var(--t-dim)]">
                      {book.authors} · {book.publisher} ·{" "}
                      <a href={book.licence.url} target="_blank" rel="noreferrer" className="hover:underline">
                        {book.licence.name}
                      </a>
                    </span>
                  </td>
                </tr>
                {book.chapters.map((chapter) => {
                  const key = `${book.id}-${chapter.n}`;
                  const { secs, written, mastery } = chapterStats(chapter, solved);
                  i++;
                  const idx = i;
                  const status = chapter.sameAs ? `= ${chapter.sameAs}` : written.length ? (written.length === secs.length ? "LIVE" : "PARTIAL") : "QUEUED";
                  return [
                    <tr
                      key={key}
                      ref={(el) => {
                        rowEls.current[idx] = el;
                      }}
                      tabIndex={0}
                      onClick={() => {
                        setSel(idx);
                        activate({ kind: "chapter", book, chapter });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          activate({ kind: "chapter", book, chapter });
                        }
                      }}
                      aria-expanded={chapter.sections ? Boolean(expanded[key]) : undefined}
                      className={`cursor-pointer border-b border-[color:var(--t-line)] outline-none ${sel === idx ? "bg-[#1d2318]" : "hover:bg-[#141811]"} ${chapter.sameAs ? "opacity-45" : ""}`}
                    >
                      <td className="t-mono px-3 py-1.5 text-[0.72rem] text-[color:var(--t-dim)]">
                        {chapter.sections ? (expanded[key] ? "▾ " : "▸ ") : "  "}
                        {String(chapter.n).padStart(2, "0")}
                      </td>
                      <td className="px-2 py-1.5 text-[0.86rem]">{chapter.title}</td>
                      <td className="t-mono hidden px-2 py-1.5 text-[0.7rem] text-[color:var(--t-dim)] sm:table-cell">{secs.length ? `${written.length}/${secs.length}` : "—"}</td>
                      <td className="px-2 py-1.5">
                        {written.length > 0 ? (
                          <span className="t-mono flex items-center gap-2 text-[0.68rem]">
                            <span className="relative block h-1.5 w-20 bg-[#20261c]">
                              <span className="absolute inset-y-0 left-0 bg-[color:var(--t-lime)]" style={{ width: pct(mastery) }} />
                            </span>
                            {pct(mastery)}
                          </span>
                        ) : (
                          <span className="t-mono text-[0.68rem] text-[color:var(--t-dim)]">—</span>
                        )}
                      </td>
                      <td
                        className={`t-mono px-3 py-1.5 text-right text-[0.66rem] font-bold ${status === "LIVE" ? "t-up" : status === "PARTIAL" ? "text-[color:var(--t-amber)]" : "text-[color:var(--t-dim)]"}`}
                      >
                        {status}
                      </td>
                    </tr>,
                    ...(expanded[key] && chapter.sections
                      ? chapter.sections.map((s) => {
                          i++;
                          const sIdx = i;
                          const m = sectionMastery(solved, s.id);
                          const ex = exercisesOf(s.id).length;
                          return (
                            <tr
                              key={s.id}
                              ref={(el) => {
                                rowEls.current[sIdx] = el;
                              }}
                              tabIndex={0}
                              onClick={() => navigate(`/book/${s.id}`)}
                              onKeyDown={(e) => e.key === "Enter" && navigate(`/book/${s.id}`)}
                              className={`cursor-pointer border-b border-[color:var(--t-line)] outline-none ${sel === sIdx ? "bg-[#1d2318]" : "hover:bg-[#141811]"}`}
                            >
                              <td className="t-mono py-1.5 pl-8 pr-2 text-[0.72rem] font-semibold text-[color:var(--t-amber)]">{s.n}</td>
                              <td className="px-2 py-1.5">
                                <Link href={`/book/${s.id}`} className="text-[0.84rem] hover:underline" onClick={(e) => e.stopPropagation()}>
                                  {s.title}
                                </Link>
                              </td>
                              <td className="t-mono hidden px-2 py-1.5 text-[0.68rem] text-[color:var(--t-dim)] sm:table-cell">{ex ? `${ex} ex` : ""}</td>
                              <td className="px-2 py-1.5">
                                {isWrittenSection(s.id) && (
                                  <span className="t-mono flex items-center gap-2 text-[0.68rem]">
                                    <span className="relative block h-1.5 w-20 bg-[#20261c]">
                                      <span className="absolute inset-y-0 left-0 bg-[color:var(--t-lime)]" style={{ width: pct(m) }} />
                                    </span>
                                    {pct(m)}
                                  </span>
                                )}
                              </td>
                              <td className={`t-mono px-3 py-1.5 text-right text-[0.66rem] font-bold ${isWrittenSection(s.id) ? "t-up" : "text-[color:var(--t-dim)]"}`}>
                                {isWrittenSection(s.id) ? "OPEN ›" : "QUEUED"}
                              </td>
                            </tr>
                          );
                        })
                      : []),
                  ];
                })}
              </tbody>
            ))}
          </table>
        </div>

        <aside className="term-scroll space-y-px overflow-y-auto bg-[color:var(--t-bg)]">
          <section className="t-panel" aria-label="Resume">
            <div className="t-panel-h">
              <span>{last ? "Resume" : "Start here"}</span>
            </div>
            <Link href={`/book/${resume.section.id}`} className="block p-3 hover:bg-[#151912]">
              <span className="t-mono text-[0.72rem] font-bold text-[color:var(--t-amber)]">{resume.section.code}</span>
              <span className="mt-1 block text-[1.05rem] font-semibold leading-snug">{resume.section.title}</span>
              <span className="mt-1 block text-[0.75rem] text-[color:var(--t-dim)]">
                {resume.book.title}, ch {resume.chapter.n}
              </span>
              <span className="t-mono mt-3 inline-block bg-[color:var(--t-lime)] px-3 py-1.5 text-[0.7rem] font-bold text-black">OPEN ›</span>
            </Link>
          </section>
          <section className="t-panel" aria-label="How this works">
            <div className="t-panel-h">
              <span>How the library works</span>
            </div>
            <div className="space-y-2.5 p-3 text-[0.8rem] leading-[1.55] text-[color:var(--t-dim)]">
              <p>
                <span className="text-[color:var(--t-text)]">Real books, in order.</span> The curriculum is the table of contents of six published textbooks, from school algebra to the maths of machine learning. Nothing is
                invented or skipped.
              </p>
              <p>
                <span className="text-[color:var(--t-text)]">Each section comes alive.</span> Its learning objectives come from the book. The lesson adds instruments you drive, predictions you commit to, and exercises
                checked exactly.
              </p>
              <p>
                <span className="text-[color:var(--t-text)]">Mastery is evidence.</span> A section's mastery is the share of its exercises you've solved. The ticker shows what moved this session.
              </p>
              <p>
                Chapters marked <span className="t-mono">=</span> repeat another volume and are read there once.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </TerminalShell>
  );
}
