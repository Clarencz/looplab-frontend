import { Link, useParams } from "wouter";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { DojoShell, ProgressBar } from "@/components/dojo/DojoShell";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { findDojo, moduleChallengeKeys } from "@shared/dojo/catalog";
import { conceptsForModule, isWritten } from "@/learn/content";
import NotFound from "./NotFound";

const lessonCount = (dojoId: string, moduleId: string) => conceptsForModule(dojoId, moduleId).filter(isWritten).length;

export default function DojoDetailPage() {
  const { dojoId } = useParams<{ dojoId: string }>();
  const dojo = findDojo(dojoId);
  const { solved, dojoProgress } = useDojoProgress();
  if (!dojo) return <NotFound />;
  const total = dojoProgress(dojo.id);

  return (
    <DojoShell sideLabel={`Practice / ${dojo.name}`} crumbs={[{ label: "Practice", href: "/dojo" }, { label: dojo.name }]}>
      <div className="mb-10 max-w-[900px]">
        <span className="font-mono text-xs text-[#b7eb2d]">{dojo.track === "core" ? `STEP ${String(dojo.step).padStart(2, "0")}` : "ELECTIVE"}</span>
        <h1 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.8rem)] font-semibold leading-[0.96] tracking-[-0.06em]">{dojo.name}</h1>
        <p className="mt-2 text-sm font-semibold uppercase tracking-[0.1em] text-[#aeb0a6]">{dojo.tagline}</p>
        <p className="mt-4 font-serif text-[1.1rem] leading-[1.5] text-[#d2d2c9]">{dojo.description}</p>
        <div className="mt-5 max-w-[460px]">
          <ProgressBar value={total.solved} total={total.total} />
          <p className="mt-1.5 text-[0.72rem] text-[#aeb0a6]">
            {total.solved}/{total.total} challenges solved
          </p>
        </div>
      </div>

      <ol className="space-y-3">
        {dojo.modules.map((mod, i) => {
          const keys = moduleChallengeKeys(dojo.id, mod);
          const done = keys.filter((k) => solved[k]).length;
          return (
            <li key={mod.id}>
              <Link
                href={`/dojo/${dojo.id}/${mod.id}`}
                className="group grid gap-4 border border-white/15 bg-[#121510] p-5 transition-colors hover:border-[#b7eb2d] sm:grid-cols-[56px_1fr_220px] sm:items-center"
              >
                <span className="font-display text-3xl font-semibold tracking-[-0.05em] text-[#5c6055] group-hover:text-[#b7eb2d]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-[-0.03em]">
                    {mod.name}
                    {done === keys.length && <CheckCircle2 className="h-4 w-4 text-[#b7eb2d]" aria-label="Complete" />}
                  </h2>
                  <p className="mt-1 text-sm text-[#cfcfc6]">{mod.description}</p>
                  <p className="mt-2 text-[0.68rem] uppercase tracking-[0.1em] text-[#8d9084]">
                    {mod.challenges.length} challenges · {mod.resources.length} resources
                    {lessonCount(dojo.id, mod.id) > 0 && ` · ${lessonCount(dojo.id, mod.id)} lesson${lessonCount(dojo.id, mod.id) > 1 ? "s" : ""} to learn it`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <ProgressBar value={done} total={keys.length} />
                    <p className="mt-1 text-[0.68rem] text-[#aeb0a6]">
                      {done}/{keys.length}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#aeb0a6] group-hover:text-[#b7eb2d]" />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </DojoShell>
  );
}
