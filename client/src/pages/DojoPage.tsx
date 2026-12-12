import { PageLayout, RelayGlyph } from "@/components/Layout";
import { MathDojoArena } from "@/components/MathDojo";
import { useProgress } from "@/contexts/ProgressContext";

export default function DojoPage() {
  const { pwnedIds, pwnChallenge } = useProgress();

  return (
    <PageLayout>
      <section className="min-h-[calc(100vh-72px)] bg-[#191b17] text-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-white/15 pr-7 pt-12 lg:block">
            <div className="side-label text-[#b7eb2d]">03 / Math Dojo</div>
          </aside>
          <div className="px-5 py-12 lg:px-12 lg:py-16">
            <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div>
                <div className="section-kicker text-[#b7eb2d]">
                  <RelayGlyph className="relay-glyph--small" /> Pwn &amp; Flag Arena
                </div>
                <h1 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
                  Solve targets in the terminal. Capture flags. Earn belts.
                </h1>
              </div>
              <p className="max-w-[440px] font-serif text-[1.12rem] leading-[1.5] text-[#d2d2c9]">
                Each target presents a real cryptographic, calculus, or linear algebra problem. Use the built-in Math Terminal to compute the answer and submit{" "}
                <code className="font-mono text-sm text-[#b7eb2d]">MATH&#123;...&#125;</code>.
              </p>
            </div>

            <MathDojoArena pwnedIds={pwnedIds} onPwnChallenge={pwnChallenge} />
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
