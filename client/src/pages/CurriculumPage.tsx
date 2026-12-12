import { Link } from "wouter";
import { MoveRight } from "lucide-react";
import { PageLayout, RelayGlyph } from "@/components/Layout";
import { useProgress } from "@/contexts/ProgressContext";
import { curriculumModules } from "@/data/mathCurriculum";

export default function CurriculumPage() {
  const { exploredLabs } = useProgress();

  return (
    <PageLayout>
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-[#191b17]/15 pr-7 pt-12 lg:block">
            <div className="side-label">05 / Curriculum</div>
          </aside>
          <div className="px-5 py-12 lg:px-12 lg:py-16">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,0.72fr)] lg:items-end">
              <h1 className="font-display text-[clamp(2.3rem,4.8vw,4.8rem)] font-semibold leading-[0.93] tracking-[-0.07em]">
                Four foundational tracks, built around visual proof.
              </h1>
              <p className="max-w-[440px] font-serif text-[1.15rem] leading-[1.5] text-[#4d5047]">
                Each module pairs an interactive laboratory with core concepts so you understand both why a theorem holds and how it behaves.
              </p>
            </div>

            <div className="mt-12 grid gap-px bg-[#191b17]/15 md:grid-cols-2 xl:grid-cols-4">
              {curriculumModules.map((mod, index) => {
                const explored = Boolean(exploredLabs[mod.labId]);
                return (
                  <article
                    className="service-card group flex flex-col justify-between bg-[#f4f1e8] p-6 sm:p-8"
                    key={mod.number}
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <span className="font-display text-sm font-semibold tracking-[-0.04em] text-[#5c6055]">
                          {mod.number} · {mod.level}
                        </span>
                        <RelayGlyph
                          className={`service-relay relay-glyph--variant-${(index % 3) + 1}`}
                        />
                      </div>
                      <h2 className="mt-12 font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.05em]">
                        {mod.title}
                      </h2>
                      <p className="mt-3 text-[0.92rem] leading-[1.6] text-[#4d5047]">
                        {mod.summary}
                      </p>
                    </div>

                    <div>
                      <p className="mt-6 border-t border-[#191b17]/15 pt-4 text-[0.67rem] font-semibold uppercase leading-[1.6] tracking-[0.11em] text-[#5c6055]">
                        {mod.concepts.join(" · ")}
                      </p>
                      <Link
                        href={`/labs?lab=${mod.labId}`}
                        className="mt-6 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#191b17] hover:text-[#557609]"
                      >
                        {explored ? "Revisit Lab" : mod.labLabel} <MoveRight className="h-4 w-4" />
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
    </PageLayout>
  );
}
