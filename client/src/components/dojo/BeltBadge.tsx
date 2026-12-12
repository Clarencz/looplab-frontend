import { Award } from "lucide-react";
import type { Belt } from "@shared/dojo/types";

export function BeltBadge({ belt, className = "" }: { belt: Belt | null; className?: string }) {
  const dark = belt?.id === "black";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border border-white/25 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.13em] ${className}`}
      style={{
        backgroundColor: belt ? (dark ? "#262b22" : belt.color) : "transparent",
        color: belt ? (dark ? "#b7eb2d" : "#121510") : "#d9d9d0",
      }}
    >
      <Award className="h-3.5 w-3.5" /> {belt ? belt.name : "No belt yet"}
    </span>
  );
}
