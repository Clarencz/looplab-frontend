import { useEffect } from "react";
import { Link, useLocation, useParams, useSearch } from "wouter";
import { BookOpen, CheckCircle2, Circle, ExternalLink, GraduationCap, PlayCircle, Eye, PenLine } from "lucide-react";
import { ChallengePanel } from "@/components/dojo/ChallengePanel";
import { DojoShell, ProgressBar } from "@/components/dojo/DojoShell";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { challengeKey, findDojo, moduleChallengeKeys } from "@shared/dojo/catalog";
import type { ResourceKind } from "@shared/dojo/types";
import { conceptsForModule } from "@/learn/content";
import NotFound from "./NotFound";

const RESOURCE_ICON: Record<ResourceKind, typeof BookOpen> = {
  lecture: PlayCircle,
  reading: BookOpen,
  visual: Eye,
  practice: PenLine,
};

export default function DojoModulePage() {
  const { dojoId, moduleId } = useParams<{ dojoId: string; moduleId: string }>();
  const search = useSearch();
  const [, navigate] = useLocation();
  const { solved } = useDojoProgress();
  const dojo = findDojo(dojoId);
  const mod = dojo?.modules.find((m) => m.id === moduleId);

  const requested = new URLSearchParams(search).get("c");
  const firstUnsolved = mod?.challenges.find((c) => dojo && !solved[challengeKey(dojo.id, mod.id, c.id)]);
  const active = mod?.challenges.find((c) => c.id === requested) ?? firstUnsolved ?? mod?.challenges[0];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [moduleId]);

  // Pin the challenge in the URL so solving it doesn't silently jump to the next one.
  useEffect(() => {
    if (dojo && mod && active && requested !== active.id) {
      navigate(`/dojo/${dojo.id}/${mod.id}?c=${active.id}`, { replace: true });
    }
  }, [dojo, mod, active, requested, navigate]);

  if (!dojo || !mod || !active) return <NotFound />;

  const keys = moduleChallengeKeys(dojo.id, mod);
  const lessons = conceptsForModule(dojo.id, mod.id).filter((c) => c.blocks?.length);
  const done = keys.filter((k) => solved[k]).length;
  const idx = mod.challenges.indexOf(active);
  const modIdx = dojo.modules.indexOf(mod);
  const nextModule = dojo.modules[modIdx + 1];
  const select = (id: string) => navigate(`/dojo/${dojo.id}/${mod.id}?c=${id}`, { replace: true });

  const onNext =
    idx < mod.challenges.length - 1
      ? () => select(mod.challenges[idx + 1].id)
      : nextModule
        ? () => navigate(`/dojo/${dojo.id}/${nextModule.id}`)
        : undefined;

  return (
    <DojoShell
      sideLabel={`Practice / ${dojo.name}`}
      crumbs={[{ label: "Practice", href: "/dojo" }, { label: dojo.name, href: `/dojo/${dojo.id}` }, { label: mod.name }]}
    >
      <div className="mb-8 grid gap-4 md:grid-cols-[1fr_minmax(220px,320px)] md:items-end">
        <div>
          <h1 className="font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-tight tracking-[-0.05em]">{mod.name}</h1>
          <p className="mt-2 max-w-[640px] text-sm text-[#cfcfc6]">{mod.description}</p>
        </div>
        <div>
          <ProgressBar value={done} total={keys.length} />
          <p className="mt-1 text-[0.7rem] text-[#aeb0a6]">
            {done}/{keys.length} solved
          </p>
        </div>
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(280px,0.72fr)_1.28fr]">
        {/* Module rail: study material + challenge list */}
        <aside className="order-2 space-y-6 xl:order-1">
          {lessons.length > 0 && (
            <div className="border border-[#b7eb2d]/40 bg-[#121510] p-4">
              <div className="mb-3 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">Learn it first</div>
              <ul className="space-y-3">
                {lessons.map((c) => (
                  <li key={c.id}>
                    <Link href={`/learn/${c.id}`} className="group flex gap-2.5">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#b7eb2d]" />
                      <span>
                        <span className="text-sm font-semibold text-[#f4f1e8] group-hover:underline">{c.title}</span>
                        <span className="block text-[0.7rem] text-[#8d9084]">{c.short}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-white/15 bg-[#121510] p-4">
            <div className="mb-3 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">Study</div>
            <ul className="space-y-3">
              {mod.resources.map((r) => {
                const Icon = RESOURCE_ICON[r.kind];
                return (
                  <li key={r.title}>
                    <a href={r.url} target="_blank" rel="noreferrer" className="group flex gap-2.5">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#aeb0a6] group-hover:text-[#b7eb2d]" />
                      <span>
                        <span className="text-sm font-semibold text-[#f4f1e8] group-hover:underline">
                          {r.title} <ExternalLink className="inline h-3 w-3 opacity-60" />
                        </span>
                        <span className="block text-[0.7rem] text-[#8d9084]">
                          {r.kind} · {r.source}
                        </span>
                        {r.note && <span className="block text-[0.7rem] italic text-[#8d9084]">{r.note}</span>}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border border-white/15 bg-[#121510] p-2">
            <div className="px-2 pb-2 pt-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">Challenges</div>
            <ul>
              {mod.challenges.map((c) => {
                const isSolved = Boolean(solved[challengeKey(dojo.id, mod.id, c.id)]);
                const isActive = c.id === active.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => select(c.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex w-full items-center gap-2.5 border px-2.5 py-2 text-left text-sm transition-colors ${
                        isActive ? "border-[#b7eb2d] bg-[#1c2118] text-[#f4f1e8]" : "border-transparent text-[#d9d9d0] hover:border-white/20"
                      }`}
                    >
                      {isSolved ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b7eb2d]" aria-label="Solved" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-[#5c6055]" aria-label="Unsolved" />
                      )}
                      <span className="flex-1">{c.name}</span>
                      <span className={`text-[0.58rem] font-bold uppercase tracking-[0.1em] ${c.guided ? "text-sky-300" : "text-amber-300"}`}>
                        {c.guided ? "Guided" : "Solo"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Active challenge */}
        <div className="order-1 min-w-0 border border-white/15 bg-[#121510] p-5 sm:p-7 xl:order-2">
          <ChallengePanel key={active.id} dojo={dojo} module={mod} challenge={active} onNext={onNext} />
        </div>
      </div>
    </DojoShell>
  );
}
