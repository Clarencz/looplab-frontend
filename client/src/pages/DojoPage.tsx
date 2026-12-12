import { Link } from "wouter";
import { ArrowUpRight, BookOpen, CheckCircle2, FlaskConical, Lightbulb, Shuffle } from "lucide-react";
import { RelayGlyph } from "@/components/Layout";
import { BeltBadge } from "@/components/dojo/BeltBadge";
import { DojoShell, ProgressBar } from "@/components/dojo/DojoShell";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { BELTS, DOJOS, findDojo } from "@shared/dojo/catalog";
import type { DojoDef } from "@shared/dojo/types";

const PRINCIPLES = [
  { icon: BookOpen, title: "Learn first", text: "Every module links back to the interactive lessons that teach it, plus the best lectures and readings." },
  { icon: FlaskConical, title: "Do", text: "Work real problems in a live workspace. Nothing is multiple-choice trivia." },
  { icon: Shuffle, title: "Yours alone", text: "Every learner gets different numbers, so answers can't be copied; they have to be computed." },
  { icon: CheckCircle2, title: "Check", text: "Instant, exact checking, so you always know whether your own work is right." },
  { icon: Lightbulb, title: "Hints, not answers", text: "Struggle first. Hints unlock with time and effort; solutions appear only after you solve." },
];

function DojoCard({ dojo }: { dojo: DojoDef }) {
  const { dojoProgress } = useDojoProgress();
  const { solved, total } = dojoProgress(dojo.id);
  const belt = BELTS.find((b) => b.requires[b.requires.length - 1] === dojo.id);
  const after = dojo.recommendedAfter.map((id) => findDojo(id)?.name).filter(Boolean);
  return (
    <Link
      href={`/dojo/${dojo.id}`}
      className="group flex flex-col justify-between gap-6 border border-white/15 bg-[#121510] p-5 transition-colors hover:border-[#b7eb2d] sm:p-6"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs text-[#b7eb2d]">
            {dojo.track === "core" ? `STEP ${String(dojo.step).padStart(2, "0")}` : "ELECTIVE"}
          </span>
          <ArrowUpRight className="h-4 w-4 text-[#aeb0a6] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#b7eb2d]" />
        </div>
        <h3 className="mt-4 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.045em]">{dojo.name}</h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#aeb0a6]">{dojo.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#cfcfc6]">{dojo.description}</p>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[0.7rem] text-[#aeb0a6]">
          <span>
            {dojo.modules.length} modules · {solved}/{total} solved
          </span>
          {belt && solved === total && total > 0 && <span className="font-bold uppercase text-[#b7eb2d]">Complete</span>}
        </div>
        <ProgressBar value={solved} total={total} />
        {after.length > 0 && <p className="text-[0.68rem] text-[#8d9084]">Best after: {after.join(", ")}</p>}
      </div>
    </Link>
  );
}

export default function DojoPage() {
  const { belt, next, solvedCount, totalChallenges, earned, dojoProgress } = useDojoProgress();
  const remaining = next
    ? next.requires.filter((id) => {
        const p = dojoProgress(id);
        return p.solved < p.total;
      })
    : [];
  const core = DOJOS.filter((d) => d.track === "core");
  const electives = DOJOS.filter((d) => d.track === "elective");

  return (
    <DojoShell sideLabel="Practice / Math Dojo">
      <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
        <div>
          <div className="section-kicker text-[#b7eb2d]">
            <RelayGlyph className="relay-glyph--small" /> Practice · The Math Dojo
          </div>
          <h1 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
            Understood a lesson? Now do it with your own numbers.
          </h1>
        </div>
        <p className="max-w-[460px] font-serif text-[1.12rem] leading-[1.5] text-[#d2d2c9]">
          Seeing an idea is half of learning it; the other half is using it. Every problem here is generated for you and checked
          exactly, in the same order as the <Link href="/learn" className="text-[#b7eb2d] underline underline-offset-2">map of lessons</Link>.
        </p>
      </div>

      {/* Belt status */}
      <div className="mb-10 grid gap-4 border border-white/15 bg-[#121510] p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <BeltBadge belt={belt} />
            <span className="font-mono text-sm font-semibold text-[#b7eb2d]">
              {solvedCount}/{totalChallenges} challenges
            </span>
          </div>
          <ProgressBar value={solvedCount} total={totalChallenges} className="mt-3 max-w-[460px]" />
          <p className="mt-1.5 text-[0.72rem] text-[#aeb0a6]">
            {next
              ? `Next: ${next.name}. Finish ${remaining.map((id) => findDojo(id)?.name).join(" + ")}.`
              : "Every belt earned. You've walked the whole roadmap."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Belts">
          {BELTS.map((b) => (
            <span
              key={b.id}
              title={`${b.name}: complete ${b.requires.map((id) => findDojo(id)?.name).join(", ")}`}
              className={`h-3 w-7 border border-white/25 ${earned.some((e) => e.id === b.id) ? "opacity-100" : "opacity-25"}`}
              style={{ backgroundColor: b.color }}
            />
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="mb-12 grid gap-px bg-white/10 sm:grid-cols-2 xl:grid-cols-5">
        {PRINCIPLES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="bg-[#191b17] p-4">
            <Icon className="h-4 w-4 text-[#b7eb2d]" />
            <div className="mt-2 font-display text-sm font-semibold">{title}</div>
            <p className="mt-1 text-xs leading-relaxed text-[#aeb0a6]">{text}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-4 font-display text-xl font-semibold tracking-[-0.03em]">The roadmap</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {core.map((d) => (
          <DojoCard key={d.id} dojo={d} />
        ))}
      </div>

      <h2 className="mb-4 mt-12 font-display text-xl font-semibold tracking-[-0.03em]">Electives</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {electives.map((d) => (
          <DojoCard key={d.id} dojo={d} />
        ))}
      </div>
    </DojoShell>
  );
}
