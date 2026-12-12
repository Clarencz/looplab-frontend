import { ReactNode } from "react";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { PageLayout } from "@/components/Layout";

export function DojoShell({
  sideLabel,
  crumbs,
  children,
}: {
  sideLabel: string;
  crumbs?: { label: string; href?: string }[];
  children: ReactNode;
}) {
  return (
    <PageLayout>
      <section className="min-h-[calc(100vh-72px)] bg-[#191b17] text-[#f4f1e8]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[150px_1fr] lg:px-8">
          <aside className="hidden border-r border-white/15 pr-7 pt-12 lg:block">
            <div className="side-label text-[#b7eb2d]">{sideLabel}</div>
          </aside>
          <div className="min-w-0 px-5 py-10 lg:px-12 lg:py-14">
            {crumbs && (
              <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#aeb0a6]">
                {crumbs.map((c, i) => (
                  <span key={c.label} className="inline-flex items-center gap-1">
                    {i > 0 && <ChevronRight className="h-3 w-3" />}
                    {c.href ? (
                      <Link href={c.href} className="hover:text-[#b7eb2d]">
                        {c.label}
                      </Link>
                    ) : (
                      <span className="text-[#f4f1e8]">{c.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            )}
            {children}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}

export function ProgressBar({ value, total, className = "" }: { value: number; total: number; className?: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className={`h-1.5 w-full bg-white/10 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
      <div className="h-full bg-[#b7eb2d] transition-all duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}
