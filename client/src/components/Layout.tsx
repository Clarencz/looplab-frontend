import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, Award, CheckCircle2, Menu, X } from "lucide-react";
import { useDojoProgress } from "@/contexts/DojoProgressContext";
import { useLearnProgress } from "@/contexts/LearnProgressContext";
import { CONCEPTS, isWritten } from "@/learn/content";

const LESSONS = CONCEPTS.filter(isWritten).length;

export function RelayGlyph({ className = "" }: { className?: string }) {
  return (
    <span className={`relay-glyph ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Book", href: "/book" },
  { label: "Learn", href: "/learn" },
  { label: "Practice", href: "/dojo" },
  { label: "Workspace", href: "/workspace" },
];

function isActive(href: string, location: string) {
  return href === "/" ? location === "/" : location === href || location.startsWith(`${href}/`);
}

export function PageLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { understoodCount, nextUp } = useLearnProgress();
  const { belt, solvedCount, totalChallenges } = useDojoProgress();
  const beltLabel = `${belt ? belt.name : "No belt"} · ${solvedCount}/${totalChallenges}`;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setMenuOpen(false);
  }, [location]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#f4f1e8] text-[#191b17]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#121510]/92 text-[#f4f1e8] backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 lg:px-8">
          <Link href="/" className="group flex items-center gap-3" aria-label="MathematLab home">
            <RelayGlyph className="brand-glyph transition-transform duration-200 group-hover:rotate-[-6deg]" />
            <span className="font-display text-[1.08rem] font-semibold tracking-[-0.05em]">
              MathematLab
            </span>
          </Link>

          <nav
            className="hidden items-center gap-6 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#d9d9d0] lg:flex"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href, location);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link ${active ? "text-[#b7eb2d]" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/learn"
              className="flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#d9d9d0] hover:border-[#b7eb2d]"
              title="Lessons you've marked as understood"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#b7eb2d]" />
              <span>
                {understoodCount}/{LESSONS} understood
              </span>
            </Link>
            <Link
              href="/dojo"
              className="flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#d9d9d0] hover:border-[#b7eb2d]"
              title="Practice belt and problems solved"
            >
              <Award className="h-3.5 w-3.5 text-[#b7eb2d]" />
              <span>{beltLabel}</span>
            </Link>
            <Link className="btn-lime inline-flex" href={nextUp ? `/learn/${nextUp}` : "/learn"}>
              Keep learning <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            className="grid h-10 w-10 place-items-center border border-white/15 text-[#f4f1e8] lg:hidden"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="border-t border-white/10 bg-[#121510] px-5 py-5 lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href, location);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-nav-link ${active ? "text-[#b7eb2d]" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                );
              })}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#b7eb2d]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> {understoodCount}/{LESSONS} understood
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4" /> {beltLabel}
                </span>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 pt-[72px]">{children}</main>

      <footer className="bg-[#121510] text-[#d9d9d0]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-5 py-8 sm:flex-row sm:items-end sm:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-3 text-[#f4f1e8]">
              <RelayGlyph className="brand-glyph" />
              <span className="font-display text-lg font-semibold tracking-[-0.05em]">
                MathematLab
              </span>
            </div>
            <p className="mt-3 text-sm text-[#aeb0a6]">
              Mathematics you can see move, from school algebra to machine learning.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#aeb0a6]">
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[#b7eb2d]">
                {item.label}
              </Link>
            ))}
            <span>© {new Date().getFullYear()} MathematLab</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
