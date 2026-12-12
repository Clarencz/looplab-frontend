import { PageLayout } from "@/components/Layout";
import { GraphExplorer } from "@/components/GraphExplorer";
import { MathWorkspace } from "@/components/dojo/MathWorkspace";

/** A free space to experiment: plot any function, and compute in a calculator terminal. */
export default function WorkspacePage() {
  return (
    <PageLayout>
      <section className="border-b border-[#191b17]/15 bg-[#e7e4da]">
        <div className="mx-auto max-w-[1600px] px-5 py-12 lg:px-8 lg:py-16">
          <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
            <div>
              <div className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#5c6055]">Workspace</div>
              <h1 className="mt-3 font-display text-[clamp(2.3rem,4.6vw,4.2rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
                Your scratch paper, but it can draw and calculate.
              </h1>
            </div>
            <p className="max-w-[460px] font-serif text-[1.12rem] leading-[1.5] text-[#4d5047]">
              Got a question a lesson didn't answer? Ask it here. Type any function of <code className="font-mono text-sm">x</code> to see its
              graph, slope and area, or use the terminal below for arithmetic, slopes at a point, roots, counting and more.
            </p>
          </div>
          <GraphExplorer />
        </div>
      </section>
      <section className="bg-[#121510] text-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] gap-8 px-5 py-12 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:px-8 lg:py-16">
          <div>
            <div className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#b7eb2d]">Terminal</div>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Compute anything</h2>
            <p className="mt-3 text-sm leading-[1.6] text-[#cfcfc6]">
              The same calculator you get beside every practice problem. Set variables with <code className="font-mono">a = 3</code>, then try{" "}
              <code className="font-mono">deriv("x^3", 2)</code>, <code className="font-mono">solve("x^2 - 2", 0, 2)</code> or{" "}
              <code className="font-mono">choose(10, 3)</code>. Type <code className="font-mono">help</code> for the full list.
            </p>
          </div>
          <MathWorkspace />
        </div>
      </section>
    </PageLayout>
  );
}
