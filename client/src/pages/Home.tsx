/**
 * Landing page. The platform is learning-first: you meet an idea moving, then
 * practise it, then experiment freely. The page shows that order, and shows a
 * live picture before it asks anyone to read.
 */
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Award, PenLine, Terminal } from "lucide-react";
import { PageLayout, RelayGlyph } from "@/components/Layout";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { LessonProvider } from "@/learn/LessonContext";
import { Markup } from "@/learn/Markup";
import { CONCEPTS, TRAILS, conceptById, isWritten } from "@/learn/content";
import { COLORS } from "@/learn/palette";
import { LineFamily } from "@/learn/visuals/functions";

const FLOW: [string, string][] = [
  ["Wonder", "Every lesson opens with a question worth caring about: a fare, a ramp, a medical test."],
  ["Play", "A picture you can push around. Drag a point, slide a number, and the maths moves with you."],
  ["Notice", "Prompts point at what just happened, using the live numbers from your picture."],
  ["Predict", "Commit to a guess before the answer appears. Being surprised is how ideas stick."],
  ["Name it", "Only now the definition and the formula, colour-linked to the parts of the picture."],
  ["Practise", "Problems generated just for you, checked exactly, with hints when you're truly stuck."],
];

export default function Home() {
  const { understoodCount, nextUp, last } = useLearnProgress();
  const { belt, solvedCount, totalChallenges } = useDojoProgress();
  const lessons = CONCEPTS.filter(isWritten).length;
  const resume = conceptById(nextUp ?? "functions")!;
  const started = understoodCount > 0 || last !== null;

  return (
    <PageLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#121510] text-[#f4f1e8]">
        <div className="absolute inset-0 opacity-30">
          <div className="hero-grid" />
        </div>
        <div className="relative mx-auto grid max-w-[1320px] gap-10 px-5 pb-16 pt-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end lg:px-8 lg:pb-24 lg:pt-24">
          <div>
            <div className="mb-6 flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#b7eb2d]">
              <span className="h-px w-10 bg-[#b7eb2d]" />
              From school algebra to machine learning
            </div>
            <h1 className="max-w-[820px] font-display text-[clamp(3rem,7vw,6.2rem)] font-semibold leading-[0.9] tracking-[-0.075em]">
              Don't memorise maths. Watch it move.
            </h1>
            <p className="mt-7 max-w-[600px] font-serif text-[1.3rem] leading-[1.45] text-[#e7e6dc]">
              Each idea is a short lesson built around a picture you control. Ideas connect into lines on a map, so every lesson tells you
              what it needs and where it leads.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link className="btn-lime inline-flex" href="/book">
                Open the book terminal <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link className="btn-ink inline-flex" href={`/learn/${resume.id}`}>
                {started ? `Continue: ${resume.title}` : `Start with ${resume.title}`} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link className="btn-ink inline-flex" href="/learn">
                See the map <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="border-l border-[#b7eb2d] pl-5 text-sm text-[#d5d6ce]">
            <div className="font-mono text-xs text-[#f4f1e8]">
              {understoodCount}/{lessons} lessons understood
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[#f4f1e8]">
              <Award className="h-3.5 w-3.5 text-[#b7eb2d]" /> {belt ? belt.name : "No belt yet"} · {solvedCount}/{totalChallenges} problems
            </div>
            <p className="mt-3 leading-relaxed">
              {TRAILS.length} lines, {CONCEPTS.length} stops.{" "}
              {lessons === CONCEPTS.length
                ? "Every stop is an interactive lesson, with links to the best free reading for going deeper."
                : `${lessons} lessons are ready to explore now; the rest link to the best reading until they're written.`}
            </p>
          </div>
        </div>
      </section>

      {/* Try it, right here */}
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:px-8 lg:py-20">
          <LessonProvider palette={{ slope: "lime", intercept: "violet" }}>
            <div>
              <div className="section-kicker">
                <RelayGlyph className="relay-glyph--small" /> Try it before you read
              </div>
              <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[0.95] tracking-[-0.06em]">
                Two numbers decide every straight line.
              </h2>
              <p className="mt-5 font-serif text-[1.15rem] leading-[1.6] text-[#2d302a]">
                <Markup text="Move the sliders. Your line is y = {{=m}}x + {{=b}}. The {{slope|slope}} sets how steep it is; the {{intercept|intercept}} sets where it crosses the vertical axis. Right now it crosses the horizontal axis at x = {{=xint}}." />
              </p>
              <p className="mt-4 font-serif text-[1.15rem] leading-[1.6] text-[#2d302a]">
                <Markup text="What happens when the slope is 0? Find out, then see the whole lesson: [[lines|Lines]]." />
              </p>
            </div>
            <div className="min-w-0">
              <LineFamily />
            </div>
          </LessonProvider>
        </div>
      </section>

      {/* How a lesson flows */}
      <section className="border-b border-[#191b17]/15 bg-[#e7e4da]">
        <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8 lg:py-20">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-end">
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.06em]">
              Every lesson follows the order your brain prefers.
            </h2>
            <p className="font-serif text-[1.1rem] leading-[1.5] text-[#4d5047]">
              Textbooks start with the definition. Here it comes near the end, once you've already seen the thing it describes.
            </p>
          </div>
          <ol className="mt-12 grid gap-px bg-[#191b17]/20 sm:grid-cols-2 lg:grid-cols-6">
            {FLOW.map(([title, copy], i) => (
              <li key={title} className="bg-[#e7e4da] p-5">
                <span className="font-mono text-xs text-[#5c6055]">0{i + 1}</span>
                <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.04em]">{title}</h3>
                <p className="mt-2 text-sm leading-[1.6] text-[#4d5047]">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The lines */}
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto max-w-[1320px] px-5 py-16 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.06em]">Seven lines, one map.</h2>
            <Link href="/learn" className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] hover:text-[#557609]">
              Open the full map <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-px bg-[#191b17]/15 sm:grid-cols-2 lg:grid-cols-4">
            {TRAILS.map((t) => {
              const ready = t.concepts.filter((id) => isWritten(conceptById(id)!));
              const first = ready[0] ?? t.concepts[0];
              return (
                <Link key={t.id} href={`/learn/${first}`} className="group bg-[#f4f1e8] p-5 hover:bg-white">
                  <div className="flex items-center gap-1">
                    {t.concepts.map((id) => (
                      <span
                        key={id}
                        className="h-3 w-3 rounded-full border-[3px]"
                        style={{ borderColor: COLORS[t.color], borderStyle: ready.includes(id) ? "solid" : "dashed" }}
                      />
                    ))}
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.04em]" style={{ color: COLORS[t.color] }}>
                    {t.name}
                  </h3>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#6b6e64]">{t.theme}</p>
                  <p className="mt-3 text-sm text-[#4d5047]">
                    {t.concepts.map((id) => conceptById(id)!.title).join(" → ")}
                  </p>
                </Link>
              );
            })}
            <Link href="/learn" className="group flex flex-col justify-between bg-[#191b17] p-5 text-[#f4f1e8]">
              <span className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#b7eb2d]">Where lines cross</span>
              <span className="mt-4 font-serif text-[1.05rem] leading-[1.5]">
                The derivative borrows slope. Eigenvectors borrow matrices. Least squares borrows the derivative. The map shows every link.
              </span>
              <ArrowRight className="mt-4 h-5 w-5 text-[#b7eb2d] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* After a lesson */}
      <section className="bg-[#121510] text-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1320px] gap-px bg-white/10 px-0 lg:grid-cols-2">
          <Link href="/dojo" className="group bg-[#121510] p-8 hover:bg-[#1c2118] lg:p-12">
            <PenLine className="h-6 w-6 text-[#b7eb2d]" />
            <h2 className="mt-8 font-display text-3xl font-semibold tracking-[-0.05em]">Practice</h2>
            <p className="mt-3 max-w-[460px] text-[#cfcfc6]">
              When a lesson clicks, make it stick. Every lesson links to problems with your own numbers, checked instantly, with belts
              to earn along the way.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-[#aeb0a6]">
              {solvedCount}/{totalChallenges} solved <ArrowRight className="h-4 w-4 text-[#b7eb2d] transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
          <Link href="/workspace" className="group bg-[#121510] p-8 hover:bg-[#1c2118] lg:p-12">
            <Terminal className="h-6 w-6 text-[#b7eb2d]" />
            <h2 className="mt-8 font-display text-3xl font-semibold tracking-[-0.05em]">Workspace</h2>
            <p className="mt-3 max-w-[460px] text-[#cfcfc6]">
              Your own sandbox. Graph any function, read off its slope and area, and calculate in a terminal that knows algebra, counting
              and statistics.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-[#aeb0a6]">
              Open it <ArrowRight className="h-4 w-4 text-[#b7eb2d] transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>
    </PageLayout>
  );
}
