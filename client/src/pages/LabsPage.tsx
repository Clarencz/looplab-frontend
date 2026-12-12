import { useEffect, useState } from "react";
import { useSearch } from "wouter";
import { PageLayout, RelayGlyph } from "@/components/Layout";
import { InteractiveLabs } from "@/components/InteractiveLabs";
import { useProgress } from "@/contexts/ProgressContext";
import { LabId } from "@/data/mathCurriculum";

const VALID_LABS: LabId[] = ["calculus", "trigonometry", "linear-algebra", "probability"];

export default function LabsPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialParam = params.get("lab") as LabId | null;

  const [activeLab, setActiveLab] = useState<LabId>(
    initialParam && VALID_LABS.includes(initialParam) ? initialParam : "calculus"
  );

  useEffect(() => {
    if (initialParam && VALID_LABS.includes(initialParam)) {
      setActiveLab(initialParam);
    }
  }, [initialParam]);

  const { exploredLabs, markExplored } = useProgress();

  return (
    <PageLayout>
      <section className="border-b border-[#191b17]/15 bg-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-[#191b17]/15 pr-7 pt-12 lg:block">
            <div className="side-label">01 / Interactive Labs</div>
          </aside>
          <div className="px-5 py-12 lg:px-12 lg:py-16">
            <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div>
                <div className="section-kicker">
                  <RelayGlyph className="relay-glyph--small" /> Hands-on Explorations
                </div>
                <h1 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
                  Manipulate the variables. Watch the structure respond.
                </h1>
              </div>
              <p className="max-w-[440px] font-serif text-[1.12rem] leading-[1.5] text-[#4d5047]">
                Select any mathematical domain below. Every slider, preset, and draggable point updates the geometric model and symbolic telemetry simultaneously.
              </p>
            </div>

            <InteractiveLabs
              activeLab={activeLab}
              onSelectLab={setActiveLab}
              exploredLabs={exploredLabs}
              onMarkExplored={markExplored}
            />
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
