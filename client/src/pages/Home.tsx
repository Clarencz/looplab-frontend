/**
 * Operational Modernism landing page for the multipage MathematLab platform.
 */
import { Link } from "wouter";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  MoveRight,
  Sigma,
  Terminal,
} from "lucide-react";
import { PageLayout, RelayGlyph } from "@/components/Layout";
import { useProgress } from "@/contexts/ProgressContext";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { DOJOS } from "@shared/dojo/catalog";
import { challengeQuestions } from "@/data/mathCurriculum";

const learningStages = [
  [
    "01",
    "Manipulate",
    "Drag points, adjust matrix entries, or vary probabilities to see how mathematical objects respond in real time.",
  ],
  [
    "02",
    "Compute",
    "Enter symbolic expressions in the Wolfram-style notebook to inspect derivatives, definite integrals, and roots.",
  ],
  [
    "03",
    "Do",
    "Work your own randomized problems in the Dojo workspace: every learner gets different numbers.",
  ],
  [
    "04",
    "Check",
    "Get exact, instant checking, hints only after you've struggled, and worked solutions once you've solved it.",
  ],
];

export default function Home() {
  const { exploredLabs, solvedIds } = useProgress();
  const { belt, solvedCount: dojoSolved, totalChallenges } = useDojoProgress();

  const exploredCount = Object.values(exploredLabs).filter(Boolean).length;
  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  const platformSpaces = [
    {
      number: "01",
      title: "Interactive Visual Labs",
      href: "/labs",
      icon: BookOpen,
      stat: `${exploredCount} / 4 labs explored`,
      copy: "Manipulate tangent slopes, unit-circle wave projections, 2×2 matrix grids, and Monte Carlo probability trials.",
      cta: "Open Labs",
    },
    {
      number: "02",
      title: "Wolfram Notebook",
      href: "/wolfram",
      icon: Sigma,
      stat: "Symbolic & numerical engine",
      copy: "Plot custom expressions f(x), inspect numerical derivatives f'(x), shade definite integrals, and detect roots.",
      cta: "Open Notebook",
    },
    {
      number: "03",
      title: "Math Dojo Arena",
      href: "/dojo",
      icon: Terminal,
      stat: `${dojoSolved} / ${totalChallenges} challenges · ${DOJOS.length} dojos`,
      copy: "A pwn.college-style roadmap from school maths to ML: lectures, a live workspace, per-learner problems and belts.",
      cta: "Enter Dojo",
    },
    {
      number: "04",
      title: "Concept Challenges",
      href: "/challenges",
      icon: CheckCircle2,
      stat: `${solvedCount} / ${challengeQuestions.length} verified`,
      copy: "Test your mathematical intuition with instant feedback, hints, and one-click links back to the visual labs.",
      cta: "Start Checks",
    },
  ];

  return (
    <PageLayout>
      {/* Hero */}
      <section className="relative min-h-[680px] overflow-hidden bg-[#121510] text-[#f4f1e8] lg:min-h-[760px]">
        <div className="absolute inset-0 opacity-35">
          <div className="hero-grid" />
        </div>
        <div className="absolute bottom-0 right-0 top-0 w-full overflow-hidden lg:w-[59%]">
          <div className="hero-architecture" aria-hidden="true">
            <span className="arch-block arch-block--one" />
            <span className="arch-block arch-block--two" />
            <span className="arch-block arch-block--three" />
            <span className="arch-block arch-block--four" />
            <span className="arch-route arch-route--one" />
            <span className="arch-route arch-route--two" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#121510] via-[#121510]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121510]/55 via-transparent to-[#121510]/20" />
        </div>

        <div className="relative mx-auto grid min-h-[680px] max-w-[1600px] grid-cols-1 px-5 pb-12 pt-16 lg:min-h-[760px] lg:grid-cols-[150px_minmax(0,780px)_1fr] lg:px-8 lg:pt-20">
          <aside className="hidden border-r border-white/15 pr-7 lg:flex lg:flex-col lg:justify-between lg:pb-5">
            <div className="side-label text-[#b7eb2d]">Interactive Math Studio</div>
            <div className="side-label vertical-label text-[#d9d9d0]">
              Visual Labs / Wolfram Notebook / Math Dojo
            </div>
          </aside>

          <div className="flex flex-col justify-end pb-10 lg:px-12 lg:pb-16">
            <div className="reveal-up mb-7 flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#b7eb2d]">
              <span className="h-px w-10 bg-[#b7eb2d]" />
              Computational &amp; Dojo Mathematics
            </div>
            <h1 className="reveal-up delay-1 max-w-[780px] font-display text-[clamp(3.1rem,6.8vw,6.6rem)] font-semibold leading-[0.88] tracking-[-0.075em]">
              See the math. Capture the flag.
            </h1>
            <p className="reveal-up delay-2 mt-7 max-w-[580px] font-serif text-[1.24rem] leading-[1.45] text-[#e7e6dc] sm:text-[1.38rem]">
              MathematLab pairs Wolfram-style computational notebooks and live geometric labs with a pwn.college-inspired Math Dojo—learn by manipulating systems and solving hands-on problems you can check.
            </p>
            <div className="reveal-up delay-3 mt-10 flex flex-wrap items-center gap-3">
              <Link className="btn-lime inline-flex" href="/labs">
                Launch Interactive Labs <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link className="btn-ink inline-flex" href="/wolfram">
                Wolfram Notebook <ArrowDownRight className="h-4 w-4" />
              </Link>
              <Link className="btn-ink inline-flex" href="/dojo">
                Enter Math Dojo <ArrowDownRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="hidden items-end justify-end pb-16 lg:flex">
            <div className="max-w-[240px] border-l border-[#b7eb2d] pl-5 text-[0.77rem] leading-relaxed text-[#d5d6ce]">
              <span className="mb-2 inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.16em] text-[#b7eb2d]">
                <Award className="h-3.5 w-3.5" /> {belt ? belt.name : "No belt yet"}
              </span>
              <div className="font-mono text-xs text-[#f4f1e8]">
                {dojoSolved}/{totalChallenges} challenges solved
              </div>
              <p className="mt-2">
                Explore visual proofs, compute in the notebook, and earn belts in the Dojo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Modules Directory */}
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-[#191b17]/15 pr-7 pt-12 lg:block">
            <div className="side-label">01 / Workspaces</div>
          </aside>
          <div className="px-5 py-16 lg:px-12 lg:py-20">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,0.72fr)] lg:items-end">
              <h2 className="font-display text-[clamp(2.3rem,4.8vw,4.8rem)] font-semibold leading-[0.93] tracking-[-0.07em]">
                Four dedicated workspaces for visual &amp; computational mastery.
              </h2>
              <p className="max-w-[440px] font-serif text-[1.15rem] leading-[1.5] text-[#4d5047]">
                Jump directly into any workspace below. Your explored labs, solved challenges, and Dojo belts stay synced across every page.
              </p>
            </div>

            <div className="mt-12 grid gap-px bg-[#191b17]/15 md:grid-cols-2 xl:grid-cols-4">
              {platformSpaces.map((space) => {
                const Icon = space.icon;
                return (
                  <article
                    key={space.number}
                    className="service-card group flex flex-col justify-between bg-[#f4f1e8] p-6 sm:p-8"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <span className="font-display text-sm font-semibold tracking-[-0.04em] text-[#5c6055]">
                          {space.number}
                        </span>
                        <Icon className="h-5 w-5 text-[#191b17]" />
                      </div>
                      <h3 className="mt-12 font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.05em]">
                        {space.title}
                      </h3>
                      <p className="mt-3 text-[0.92rem] leading-[1.6] text-[#4d5047]">
                        {space.copy}
                      </p>
                    </div>

                    <div>
                      <p className="mt-6 border-t border-[#191b17]/15 pt-4 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#557609]">
                        {space.stat}
                      </p>
                      <Link
                        href={space.href}
                        className="mt-5 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#191b17] hover:text-[#557609]"
                      >
                        {space.cta} <MoveRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-[#b7eb2d] transition-transform duration-300 group-hover:scale-x-100" />
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Learning Loop */}
      <section className="bg-[#e7e4da]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-[#191b17]/15 pr-7 pt-12 lg:block">
            <div className="side-label">02 / Method</div>
          </aside>
          <div className="px-5 py-16 lg:px-12 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.98fr)_minmax(330px,0.62fr)] lg:items-start">
              <div>
                <div className="section-kicker">
                  <RelayGlyph className="relay-glyph--small" /> The learning loop
                </div>
                <h2 className="mt-7 max-w-[760px] font-display text-[clamp(2.3rem,4.8vw,4.8rem)] font-semibold leading-[0.93] tracking-[-0.07em]">
                  Intuition first. Computation &amp; mastery second.
                </h2>
              </div>
              <p className="max-w-[400px] border-l-2 border-[#b7eb2d] pl-5 font-serif text-[1.16rem] leading-[1.5] text-[#4d5047] lg:mt-8">
                Traditional math starts with static definitions. MathematLab combines visual intuition, computational notebooks, and hands-on Dojo targets.
              </p>
            </div>

            <div className="relative mt-14 border-t border-[#191b17]/20">
              <div className="absolute left-0 top-0 hidden h-1 w-[78%] bg-[#b7eb2d] lg:block" />
              <div className="grid divide-y divide-[#191b17]/20 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                {learningStages.map(([number, title, copy]) => (
                  <article className="relative px-0 py-8 lg:px-6 lg:py-12" key={number}>
                    <span className="font-display text-sm font-semibold text-[#5c6055]">
                      {number}
                    </span>
                    <div className="mt-10 flex h-9 w-9 items-center justify-center border border-[#191b17] bg-[#e7e4da] text-[#191b17]">
                      <RelayGlyph className="relay-glyph--micro" />
                    </div>
                    <h3 className="mt-6 font-display text-[1.6rem] font-semibold leading-none tracking-[-0.055em]">
                      {title}
                    </h3>
                    <p className="mt-4 max-w-[270px] text-[0.91rem] leading-[1.7] text-[#4d5047]">
                      {copy}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
