import { PageLayout, RelayGlyph } from "@/components/Layout";
import { WolframExplorer } from "@/components/WolframExplorer";

export default function WolframPage() {
  return (
    <PageLayout>
      <section className="border-b border-[#191b17]/15 bg-[#e7e4da]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-[#191b17]/15 pr-7 pt-12 lg:block">
            <div className="side-label">02 / Wolfram Notebook</div>
          </aside>
          <div className="px-5 py-12 lg:px-12 lg:py-16">
            <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div>
                <div className="section-kicker">
                  <RelayGlyph className="relay-glyph--small" /> Symbolic &amp; Numerical Engine
                </div>
                <h1 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
                  Compute, plot, and inspect any mathematical function.
                </h1>
              </div>
              <p className="max-w-[440px] font-serif text-[1.12rem] leading-[1.5] text-[#4d5047]">
                Type any expression in <code className="font-mono text-sm">x</code> or load a curated MathWorld concept to inspect derivatives, definite integrals, and roots.
              </p>
            </div>

            <WolframExplorer />
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
