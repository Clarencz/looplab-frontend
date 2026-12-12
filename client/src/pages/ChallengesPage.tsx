import { useLocation } from "wouter";
import { PageLayout, RelayGlyph } from "@/components/Layout";
import { ConceptChallenge } from "@/components/ConceptChallenge";
import { useProgress } from "@/contexts/ProgressContext";
import { LabId } from "@/data/mathCurriculum";

export default function ChallengesPage() {
  const [, setLocation] = useLocation();
  const { solvedIds, markSolved } = useProgress();

  const handleOpenLab = (labId: LabId) => {
    setLocation(`/labs?lab=${labId}`);
  };

  return (
    <PageLayout>
      <section className="min-h-[calc(100vh-72px)] bg-[#121510] text-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-white/15 pr-7 pt-12 lg:block">
            <div className="side-label text-[#b7eb2d]">04 / Concept Checks</div>
          </aside>
          <div className="px-5 py-12 lg:px-12 lg:py-16">
            <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div>
                <div className="section-kicker text-[#b7eb2d]">
                  <RelayGlyph className="relay-glyph--small" /> Intuition Verification
                </div>
                <h1 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
                  Test your intuition against real problems.
                </h1>
              </div>
              <p className="max-w-[440px] font-serif text-[1.12rem] leading-[1.5] text-[#d2d2c9]">
                Unsure about an answer? Click{" "}
                <strong className="text-[#b7eb2d]">Test in Lab</strong> on any question to jump directly to the interactive simulation before committing.
              </p>
            </div>

            <ConceptChallenge
              solvedIds={solvedIds}
              onMarkSolved={markSolved}
              onOpenLab={handleOpenLab}
            />
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
