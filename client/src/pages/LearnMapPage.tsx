import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { PageLayout } from "@/components/Layout";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { CONCEPTS, TRAILS, conceptById, isWritten, trailById } from "@/learn/content";
import { COLORS } from "@/learn/palette";
import type { Concept, Trail } from "@/learn/types";

const WRITTEN = CONCEPTS.filter(isWritten).length;

export default function LearnMapPage() {
  const { understoodCount, nextUp, last } = useLearnProgress();
  const resume = conceptById(nextUp ?? last ?? "functions");

  return (
    <PageLayout>
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end lg:px-8 lg:py-16">
          <div>
            <div className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">The map</div>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[0.95] tracking-[-0.06em]">
              Every idea is a stop. Every stop leads somewhere.
            </h1>
            <p className="mt-5 max-w-[620px] font-serif text-[1.15rem] leading-[1.55] text-[#4d5047]">
              Seven lines run from school maths to the maths behind machine learning. Where lines cross, one idea is borrowed by another:
              the derivative needs slope, eigenvectors need matrices, least squares needs the derivative. Ride one line, or follow the
              recommended path that weaves between them.
            </p>
            <Legend />
          </div>
          {resume && (
            <Link href={`/learn/${resume.id}`} className="group block bg-[#121510] p-6 text-[#f4f1e8]">
              <div className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#b7eb2d]">
                {understoodCount === 0 ? "Start here" : "Continue"}
              </div>
              <div className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] group-hover:underline">{resume.title}</div>
              <p className="mt-1 text-sm text-[#cfcfc6]">{resume.short}</p>
              <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-xs text-[#aeb0a6]">
                <span>
                  {understoodCount}/{WRITTEN} lessons understood
                </span>
                <ArrowRight className="h-4 w-4 text-[#b7eb2d] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="bg-[#f4f1e8] pb-20">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
          {TRAILS.map((t, i) => (
            <TrailLine key={t.id} trail={t} index={i} />
          ))}
        </div>
      </section>
    </PageLayout>
  );
}

function Legend() {
  return (
    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#4d5047]">
      <span className="inline-flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border-[3px] border-[#191b17] bg-[#fbfaf5]" /> lesson ready
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border-[3px] border-[#191b17] bg-[#191b17]" /> understood
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border-[3px] border-dashed border-[#191b17]/60" /> planned, with reading links
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="inline-flex -space-x-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#c2410c] ring-2 ring-[#f4f1e8]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#be123c] ring-2 ring-[#f4f1e8]" />
        </span>
        borrows from another line
      </span>
    </div>
  );
}

function TrailLine({ trail, index }: { trail: Trail; index: number }) {
  const color = COLORS[trail.color];
  const concepts = trail.concepts.map((id) => conceptById(id)!);
  return (
    <div className="grid gap-4 border-b border-[#191b17]/15 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8" data-trail={trail.id}>
      <div>
        <div className="font-mono text-xs text-[#6b6e64]">0{index + 1}</div>
        <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.04em]" style={{ color }}>
          {trail.name}
        </h2>
        <div className="text-xs uppercase tracking-[0.12em] text-[#6b6e64]">{trail.theme}</div>
      </div>
      {/* Stations: a vertical line on phones, a horizontal one from md up. */}
      <ol className="relative flex flex-col md:flex-row md:overflow-x-auto md:pb-2">
        {concepts.map((c, i) => (
          <Station key={c.id} concept={c} color={color} first={i === 0} last={i === concepts.length - 1} />
        ))}
      </ol>
    </div>
  );
}

function Station({ concept, color, first, last }: { concept: Concept; color: string; first: boolean; last: boolean }) {
  const { understood } = useLearnProgress();
  const ready = isWritten(concept);
  const done = Boolean(understood[concept.id]);
  const transfers = concept.buildsOn.map((id) => conceptById(id)).filter((c): c is Concept => Boolean(c) && c!.trail !== concept.trail);
  return (
    <li className="relative flex min-h-[64px] gap-4 md:w-[148px] md:shrink-0 md:flex-col md:gap-2">
      {/* the line through the station: vertical on phones, horizontal from md up */}
      {!(first && last) && (
        <>
          <span
            aria-hidden
            className="absolute w-1 md:hidden"
            style={{ left: 9, top: first ? 10 : 0, ...(last ? { height: 10 } : { bottom: 0 }), background: color, opacity: ready ? 1 : 0.35 }}
          />
          <span
            aria-hidden
            className="absolute hidden h-1 md:block"
            style={{ top: 9, left: first ? 10 : 0, ...(last ? { width: 10 } : { right: 0 }), background: color, opacity: ready ? 1 : 0.35 }}
          />
        </>
      )}
      <Link href={`/learn/${concept.id}`} className="group relative z-10 flex gap-4 md:flex-col md:gap-2" title={concept.short}>
        <span
          className="mt-0.5 h-[22px] w-[22px] shrink-0 rounded-full border-[4px] transition-transform group-hover:scale-125 md:mt-0"
          style={{ borderColor: color, borderStyle: ready ? "solid" : "dashed", background: done ? color : "#fbfaf5" }}
        />
        <span className="pb-4 md:pb-0 md:pr-4">
          <span className={`block font-semibold leading-tight group-hover:underline ${ready ? "" : "text-[#6b6e64]"}`}>{concept.title}</span>
          <span className="mt-0.5 block text-[0.72rem] text-[#6b6e64]">{ready ? `${concept.minutes} min` : "planned"}</span>
          {transfers.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-1">
              {transfers.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-1 border px-1.5 py-px text-[0.62rem] font-semibold"
                  style={{ borderColor: `${COLORS[trailById(t.trail)!.color]}66`, color: COLORS[trailById(t.trail)!.color] }}
                >
                  ← {t.title}
                </span>
              ))}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
