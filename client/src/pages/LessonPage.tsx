import { useEffect } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, Clock, ExternalLink, PenLine, Terminal } from "lucide-react";
import { PageLayout } from "@/components/Layout";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { LessonBlock } from "@/learn/Blocks";
import { LessonProvider } from "@/learn/LessonContext";
import { PATH, conceptById, isWritten, leadsTo, trailById } from "@/learn/content";
import { COLORS } from "@/learn/palette";
import type { Concept } from "@/learn/types";
import { findModule, moduleChallengeKeys } from "@shared/dojo/catalog";
import NotFound from "./NotFound";

export default function LessonPage() {
  const { conceptId } = useParams<{ conceptId: string }>();
  const concept = conceptById(conceptId);
  const { visit } = useLearnProgress();

  useEffect(() => {
    if (concept) visit(concept.id);
  }, [concept, visit]);

  if (!concept) return <NotFound />;
  const trail = trailById(concept.trail)!;
  const color = COLORS[trail.color];
  const pathIdx = PATH.indexOf(concept);
  const prev = PATH[pathIdx - 1];
  const next = PATH[pathIdx + 1];
  const before = concept.buildsOn.map((id) => conceptById(id)!).filter(Boolean);
  const after = leadsTo(concept.id);

  return (
    <PageLayout>
      <TrailRail concept={concept} />
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 pb-20 pt-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8 xl:grid-cols-[220px_minmax(0,1fr)_220px]">
        <aside className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-[96px]">
            <Neighbours title="Builds on" concepts={before} empty="Nothing: a good place to start." />
          </div>
        </aside>

        <article className="order-1 min-w-0 lg:order-2" key={concept.id}>
          <header>
            <Link href="/learn" className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em]" style={{ color }}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
              {trail.name} · {trail.theme}
            </Link>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.06em]">{concept.title}</h1>
            <p className="mt-4 max-w-[640px] font-serif text-[1.2rem] leading-[1.5] text-[#4d5047]">{concept.short}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6e64]">
              <Clock className="h-3.5 w-3.5" /> about {concept.minutes} min
            </p>
          </header>

          <div className="mt-10">
            {isWritten(concept) ? (
              <LessonProvider palette={concept.palette}>
                {concept.blocks!.map((b, i) => (
                  <LessonBlock key={i} block={b} />
                ))}
              </LessonProvider>
            ) : (
              <Planned concept={concept} />
            )}
          </div>

          {isWritten(concept) && <Understood id={concept.id} />}
          <Practice concept={concept} />
          {isWritten(concept) && concept.study && concept.study.length > 0 && <GoDeeper concept={concept} />}

          <nav className="mt-14 grid gap-px border-t border-[#191b17]/15 bg-[#191b17]/15 sm:grid-cols-2" aria-label="Lesson order">
            {prev ? <PathLink concept={prev} dir="prev" /> : <div className="bg-[#f4f1e8]" />}
            {next ? <PathLink concept={next} dir="next" /> : <div className="bg-[#f4f1e8]" />}
          </nav>
        </article>

        <aside className="order-3 lg:col-start-2 xl:col-start-auto">
          <div className="xl:sticky xl:top-[96px]">
            <Neighbours title="Leads to" concepts={after} empty="The end of this line, for now." />
          </div>
        </aside>
      </div>
    </PageLayout>
  );
}

/** The trail as a line of stations, with this lesson lit up. */
function TrailRail({ concept }: { concept: Concept }) {
  const trail = trailById(concept.trail)!;
  const color = COLORS[trail.color];
  const { understood } = useLearnProgress();
  return (
    <div className="border-b border-[#191b17]/15 bg-[#e7e4da]">
      <div className="mx-auto max-w-[1320px] overflow-x-auto px-5 py-4 lg:px-8">
        <ol className="flex min-w-max items-center">
          {trail.concepts.map((id, i) => {
            const c = conceptById(id)!;
            const here = id === concept.id;
            const done = Boolean(understood[id]);
            return (
              <li key={id} className="flex items-center">
                {i > 0 && <span className="h-1 w-8 sm:w-12" style={{ background: color, opacity: isWritten(c) ? 1 : 0.35 }} />}
                <Link
                  href={`/learn/${id}`}
                  aria-current={here ? "page" : undefined}
                  className={`flex items-center gap-2 px-2 py-1 text-[0.78rem] font-semibold ${here ? "bg-[#191b17] text-[#f4f1e8]" : "hover:bg-white/60"}`}
                >
                  <span
                    className="grid h-4 w-4 place-items-center rounded-full border-[3px]"
                    style={{ borderColor: color, background: done ? color : here ? "#f4f1e8" : "#fbfaf5", borderStyle: isWritten(c) ? "solid" : "dashed" }}
                  />
                  {c.title}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function Neighbours({ title, concepts, empty }: { title: string; concepts: Concept[]; empty: string }) {
  const { understood } = useLearnProgress();
  return (
    <div>
      <div className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">{title}</div>
      {concepts.length === 0 ? (
        <p className="mt-2 text-sm text-[#6b6e64]">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {concepts.map((c) => {
            const t = trailById(c.trail)!;
            return (
              <li key={c.id}>
                <Link href={`/learn/${c.id}`} className="group flex items-start gap-2 py-1">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: understood[c.id] ? COLORS[t.color] : "transparent", border: `2px solid ${COLORS[t.color]}` }} />
                  <span>
                    <span className="text-sm font-semibold group-hover:underline">{c.title}</span>
                    <span className="block text-[0.7rem] text-[#6b6e64]">{t.name}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Planned({ concept }: { concept: Concept }) {
  return (
    <div className="border-2 border-dashed border-[#191b17]/30 p-6">
      <div className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">On the map, still being written</div>
      <p className="mt-2 font-serif text-[1.1rem] leading-[1.6]">
        This stop is planned and its interactive lesson isn't ready yet. Until it is, these are the best places to learn it.
        Everything it builds on is linked at the side.
      </p>
      {concept.study && (
        <ul className="mt-5 space-y-3">
          {concept.study.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="group inline-flex items-start gap-2.5">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#5c6055]" />
                <span>
                  <span className="font-semibold group-hover:underline">
                    {s.title} <ExternalLink className="inline h-3 w-3 opacity-60" />
                  </span>
                  <span className="block text-xs text-[#6b6e64]">{s.source}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GoDeeper({ concept }: { concept: Concept }) {
  return (
    <section className="mt-8" aria-labelledby="deeper-heading">
      <h2 id="deeper-heading" className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">
        Go deeper
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {concept.study!.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-start gap-2.5">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#5c6055]" />
              <span>
                <span className="text-sm font-semibold group-hover:underline">
                  {s.title} <ExternalLink className="inline h-3 w-3 opacity-60" />
                </span>
                <span className="block text-xs text-[#6b6e64]">{s.source}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Understood({ id }: { id: string }) {
  const { understood, toggleUnderstood } = useLearnProgress();
  const done = Boolean(understood[id]);
  return (
    <div className="mt-14 flex flex-col gap-4 border-t-2 border-[#191b17] pt-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="font-display text-lg font-semibold tracking-[-0.03em]">Could you explain this to a friend?</div>
        <p className="text-sm text-[#4d5047]">Mark it understood when you could, without looking. It lights up its station on the map.</p>
      </div>
      <button
        type="button"
        onClick={() => toggleUnderstood(id)}
        aria-pressed={done}
        className={`inline-flex shrink-0 items-center justify-center gap-2 border-2 px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.08em] ${
          done ? "border-[#4d7c0f] bg-[#ecfccb] text-[#365314]" : "border-[#191b17] hover:bg-[#191b17] hover:text-[#f4f1e8]"
        }`}
      >
        {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
        {done ? "Understood" : "Mark as understood"}
      </button>
    </div>
  );
}

function Practice({ concept }: { concept: Concept }) {
  const { solved } = useDojoProgress();
  const mods = (concept.practice ?? []).flatMap((p) => {
    const m = findModule(p.dojo, p.module);
    return m ? [{ ...p, m }] : [];
  });
  return (
    <section className="mt-10 bg-[#121510] p-5 text-[#f4f1e8] sm:p-7" aria-labelledby="practise-heading">
      <h2 id="practise-heading" className="font-display text-xl font-semibold tracking-[-0.03em]">
        Now make it yours
      </h2>
      <p className="mt-1 text-sm text-[#cfcfc6]">
        Seeing it is the first half. The second is doing it with your own numbers: every problem is generated for you and checked exactly.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {mods.map(({ dojo, module, m }) => {
          const keys = moduleChallengeKeys(dojo, m);
          const done = keys.filter((k) => solved[k]).length;
          return (
            <Link key={`${dojo}/${module}`} href={`/dojo/${dojo}/${module}`} className="group border border-white/15 p-4 hover:border-[#b7eb2d]">
              <div className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">
                <PenLine className="h-3.5 w-3.5" /> Practise
              </div>
              <div className="mt-1 font-semibold group-hover:underline">{m.name}</div>
              <div className="mt-1 font-mono text-xs text-[#aeb0a6]">
                {done}/{keys.length} problems solved
              </div>
            </Link>
          );
        })}
        <Link href="/workspace" className="group border border-white/15 p-4 hover:border-[#b7eb2d]">
          <div className="flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">
            <Terminal className="h-3.5 w-3.5" /> Experiment
          </div>
          <div className="mt-1 font-semibold group-hover:underline">Open the workspace</div>
          <div className="mt-1 text-xs text-[#aeb0a6]">Plot, differentiate and compute anything you like.</div>
        </Link>
      </div>
    </section>
  );
}

function PathLink({ concept, dir }: { concept: Concept; dir: "prev" | "next" }) {
  const t = trailById(concept.trail)!;
  return (
    <Link href={`/learn/${concept.id}`} className={`group flex flex-col bg-[#f4f1e8] p-5 hover:bg-white ${dir === "next" ? "sm:items-end sm:text-right" : ""}`}>
      <span className="inline-flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#5c6055]">
        {dir === "prev" ? <ArrowLeft className="h-3.5 w-3.5" /> : null}
        {dir === "prev" ? "Previous" : "Next on the path"}
        {dir === "next" ? <ArrowRight className="h-3.5 w-3.5" /> : null}
      </span>
      <span className="mt-1 font-display text-lg font-semibold tracking-[-0.03em] group-hover:underline">{concept.title}</span>
      <span className="text-xs" style={{ color: COLORS[t.color] }}>
        {t.name}
        {!isWritten(concept) && " · planned"}
      </span>
    </Link>
  );
}
