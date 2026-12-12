import { FormEvent, KeyboardEvent, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Flag,
  HelpCircle,
  Lock,
  Terminal,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import {
  DOJO_BELTS,
  DOJO_CHALLENGES,
  Difficulty,
  DojoChallenge,
} from "@/data/dojoAndWolframData";
import {
  evaluateExpression,
  gcd,
  isPrime,
  modInverse,
  modPow,
  numericalDerivative,
  numericalIntegral,
  primeFactors,
} from "@/lib/mathEngine";

interface TerminalLine {
  id: number;
  kind: "cmd" | "out" | "err" | "sys";
  text: string;
}

interface MathDojoProps {
  pwnedIds: Record<string, boolean>;
  onPwnChallenge: (challenge: DojoChallenge) => void;
}

function difficultyBadgeStyle(diff: Difficulty): string {
  switch (diff) {
    case "Easy":
      return "border-[#b7eb2d]/50 bg-[#b7eb2d]/15 text-[#b7eb2d]";
    case "Medium":
      return "border-sky-400/50 bg-sky-400/15 text-sky-300";
    case "Hard":
      return "border-amber-400/50 bg-amber-400/15 text-amber-300";
    case "Insane":
      return "border-rose-400/50 bg-rose-400/15 text-rose-300";
  }
}

function runTerminalCommand(raw: string): string {
  const cmd = raw.trim();
  if (!cmd) return "";

  if (cmd === "help") {
    return [
      "Available Dojo Commands:",
      "  factor(n)                  -> Prime factorization of n",
      "  isprime(n)                 -> Check if n is prime",
      "  gcd(a, b)                  -> Greatest common divisor",
      "  modpow(base, exp, mod)     -> (base^exp) mod m",
      "  modinv(a, m)               -> Modular inverse a^-1 mod m",
      "  det(a, b, c, d)            -> Determinant of [[a,b],[c,d]]",
      "  deriv(\"expr\", x)           -> Numerical derivative at x",
      "  integrate(\"expr\", a, b)    -> Definite integral over [a, b]",
      "  clear                      -> Clear terminal output",
      "  <any math expression>      -> e.g. 2^10 + 7, round(0.558 * 100)",
    ].join("\n");
  }

  // Match deriv("expr", x)
  const derivMatch = cmd.match(/^deriv\(\s*["'](.+?)["']\s*,\s*([^)]+)\)$/i);
  if (derivMatch) {
    const expr = derivMatch[1];
    const x = evaluateExpression(derivMatch[2]);
    return numericalDerivative(expr, x).toFixed(6).replace(/\.?0+$/, "");
  }

  // Match integrate("expr", a, b)
  const intMatch = cmd.match(/^integrate\(\s*["'](.+?)["']\s*,\s*([^,]+),\s*([^)]+)\)$/i);
  if (intMatch) {
    const expr = intMatch[1];
    const a = evaluateExpression(intMatch[2]);
    const b = evaluateExpression(intMatch[3]);
    return numericalIntegral(expr, a, b).toFixed(6).replace(/\.?0+$/, "");
  }

  // Match factor(n)
  const factorMatch = cmd.match(/^factor\((.+)\)$/i);
  if (factorMatch) {
    const n = evaluateExpression(factorMatch[1]);
    const factors = primeFactors(n);
    return factors.length ? `${Math.floor(n)} = ${factors.join(" × ")}` : "No prime factors";
  }

  // Match isprime(n)
  const primeMatch = cmd.match(/^isprime\((.+)\)$/i);
  if (primeMatch) {
    const n = evaluateExpression(primeMatch[1]);
    return isPrime(n) ? "true (prime)" : "false (composite)";
  }

  // Match gcd(a, b)
  const gcdMatch = cmd.match(/^gcd\(([^,]+),([^)]+)\)$/i);
  if (gcdMatch) {
    const a = evaluateExpression(gcdMatch[1]);
    const b = evaluateExpression(gcdMatch[2]);
    return String(gcd(a, b));
  }

  // Match modpow(base, exp, mod)
  const modPowMatch = cmd.match(/^modpow\(([^,]+),([^,]+),([^)]+)\)$/i);
  if (modPowMatch) {
    const base = evaluateExpression(modPowMatch[1]);
    const exp = evaluateExpression(modPowMatch[2]);
    const mod = evaluateExpression(modPowMatch[3]);
    return String(modPow(base, exp, mod));
  }

  // Match modinv(a, m)
  const modInvMatch = cmd.match(/^modinv\(([^,]+),([^)]+)\)$/i);
  if (modInvMatch) {
    const a = evaluateExpression(modInvMatch[1]);
    const m = evaluateExpression(modInvMatch[2]);
    const inv = modInverse(a, m);
    return inv === null ? "No modular inverse exists (gcd != 1)" : String(inv);
  }

  // Match det(a, b, c, d)
  const detMatch = cmd.match(/^det\(([^,]+),([^,]+),([^,]+),([^)]+)\)$/i);
  if (detMatch) {
    const a = evaluateExpression(detMatch[1]);
    const b = evaluateExpression(detMatch[2]);
    const c = evaluateExpression(detMatch[3]);
    const d = evaluateExpression(detMatch[4]);
    return String(a * d - b * c);
  }

  // Fallback: general expression evaluation
  const val = evaluateExpression(cmd);
  return Number.isInteger(val) ? String(val) : val.toFixed(6).replace(/\.?0+$/, "");
}

export function MathDojo() {
  // Parent passes pwnedIds & onPwnChallenge via props
  return null;
}

export function MathDojoArena({ pwnedIds, onPwnChallenge }: MathDojoProps) {
  const [activeId, setActiveId] = useState<string>(DOJO_CHALLENGES[0].id);
  const [flagInput, setFlagInput] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [cmdInput, setCmdInput] = useState<string>("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: "sys",
      text: "MathematLab Dojo Terminal v1.0 — Type `help` for crypto, calculus & algebra commands.",
    },
  ]);

  const activeChallenge =
    DOJO_CHALLENGES.find((c) => c.id === activeId) ?? DOJO_CHALLENGES[0];
  const isPwned = Boolean(pwnedIds[activeChallenge.id]);

  const { totalXp, currentBelt, nextBelt, pwnedCount } = useMemo(() => {
    const xp = DOJO_CHALLENGES.reduce(
      (sum, c) => (pwnedIds[c.id] ? sum + c.xp : sum),
      0
    );
    const count = DOJO_CHALLENGES.filter((c) => pwnedIds[c.id]).length;
    let belt = DOJO_BELTS[0];
    let next: (typeof DOJO_BELTS)[number] | null = DOJO_BELTS[1];
    for (let i = 0; i < DOJO_BELTS.length; i++) {
      if (xp >= DOJO_BELTS[i].minXp) {
        belt = DOJO_BELTS[i];
        next = DOJO_BELTS[i + 1] ?? null;
      }
    }
    return { totalXp: xp, currentBelt: belt, nextBelt: next, pwnedCount: count };
  }, [pwnedIds]);

  const selectChallenge = (challenge: DojoChallenge) => {
    setActiveId(challenge.id);
    setFlagInput("");
    setShowHint(false);
  };

  const executeCmd = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    if (trimmed === "clear") {
      setLines([]);
      setCmdInput("");
      return;
    }

    const nextLines: TerminalLine[] = [
      ...lines,
      { id: Date.now(), kind: "cmd", text: `dojo@math:~$ ${trimmed}` },
    ];

    try {
      const output = runTerminalCommand(trimmed);
      nextLines.push({ id: Date.now() + 1, kind: "out", text: output });
    } catch (err) {
      nextLines.push({
        id: Date.now() + 1,
        kind: "err",
        text: err instanceof Error ? err.message : "Execution error",
      });
    }

    setLines(nextLines.slice(-40));
    setHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistoryIdx(-1);
    setCmdInput("");
  };

  const handleTerminalSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCmd(cmdInput);
  };

  const handleTerminalKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      if (history[nextIdx] !== undefined) {
        setHistoryIdx(nextIdx);
        setCmdInput(history[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = historyIdx - 1;
      if (nextIdx < 0) {
        setHistoryIdx(-1);
        setCmdInput("");
      } else if (history[nextIdx] !== undefined) {
        setHistoryIdx(nextIdx);
        setCmdInput(history[nextIdx]);
      }
    }
  };

  const handleFlagSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = flagInput.trim();
    if (!cleaned) return;

    if (cleaned.toUpperCase() === activeChallenge.flag.toUpperCase()) {
      if (!isPwned) {
        onPwnChallenge(activeChallenge);
        toast.success(`Target Pwned! +${activeChallenge.xp} XP`, {
          description: `${activeChallenge.code} (${activeChallenge.title}) solved.`,
        });
      } else {
        toast("Flag already captured", {
          description: "You have already pwned this target.",
        });
      }
      setFlagInput("");
    } else {
      toast.error("Incorrect flag", {
        description: "Check your computation in the Math Terminal and match MATH{...}.",
      });
    }
  };

  const beltProgressPct = nextBelt
    ? Math.min(
        100,
        Math.round(
          ((totalXp - currentBelt.minXp) / (nextBelt.minXp - currentBelt.minXp)) * 100
        )
      )
    : 100;

  return (
    <div className="space-y-8">
      {/* Dojo Belt & Rank Banner */}
      <div className="grid gap-4 border border-white/15 bg-[#121510] p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-2 border border-white/25 px-3 py-1 text-xs font-bold uppercase tracking-[0.13em]"
              style={{
                backgroundColor: currentBelt.color === "#121510" ? "#262b22" : currentBelt.color,
                color: currentBelt.color === "#121510" ? "#b7eb2d" : "#121510",
              }}
            >
              <Award className="h-3.5 w-3.5" /> {currentBelt.name}
            </span>
            <span className="font-mono text-sm font-semibold text-[#b7eb2d]">
              {totalXp} XP
            </span>
            <span className="text-xs text-[#aeb0a6]">
              {pwnedCount} / {DOJO_CHALLENGES.length} Targets Pwned
            </span>
          </div>

          <div className="mt-3 h-2 w-full max-w-[460px] bg-white/10">
            <div
              className="h-full bg-[#b7eb2d] transition-all duration-300"
              style={{ width: `${beltProgressPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[0.7rem] text-[#aeb0a6]">
            {nextBelt
              ? `${nextBelt.minXp - totalXp} XP to ${nextBelt.name}`
              : "Maximum Dojo Rank Achieved"}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DOJO_BELTS.map((b) => (
            <span
              key={b.name}
              title={`${b.name} (${b.minXp}+ XP)`}
              className={`h-3 w-7 border border-white/25 ${
                totalXp >= b.minXp ? "opacity-100" : "opacity-25"
              }`}
              style={{ backgroundColor: b.color }}
            />
          ))}
        </div>
      </div>

      {/* Main Dojo Split: Target List + Workspace */}
      <div className="grid gap-8 lg:grid-cols-[0.76fr_1.24fr]">
        {/* Target Machines List */}
        <div className="space-y-2 border border-white/15 bg-[#121510] p-4">
          <div className="border-b border-white/10 pb-3 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#b7eb2d]">
            Active Targets
          </div>
          {DOJO_CHALLENGES.map((c) => {
            const active = c.id === activeChallenge.id;
            const solved = Boolean(pwnedIds[c.id]);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectChallenge(c)}
                className={`flex w-full items-start justify-between gap-3 border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[#b7eb2d] bg-[#1c2118] text-[#f4f1e8]"
                    : "border-white/10 bg-transparent text-[#d9d9d0] hover:border-white/30"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[0.68rem] text-[#aeb0a6]">{c.code}</span>
                    <span
                      className={`border px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] ${difficultyBadgeStyle(
                        c.difficulty
                      )}`}
                    >
                      {c.difficulty}
                    </span>
                    <span className="font-mono text-[0.66rem] text-[#b7eb2d]">+{c.xp} XP</span>
                  </div>
                  <div className="mt-1.5 font-display text-sm font-semibold">{c.title}</div>
                  <div className="text-[0.68rem] text-[#aeb0a6]">{c.category}</div>
                </div>
                {solved ? (
                  <Unlock className="mt-1 h-4 w-4 shrink-0 text-[#b7eb2d]" aria-label="Pwned" />
                ) : (
                  <Lock className="mt-1 h-4 w-4 shrink-0 text-[#aeb0a6]" aria-label="Locked" />
                )}
              </button>
            );
          })}
        </div>

        {/* Target Workspace: Brief + Math Terminal + Flag Submission */}
        <div className="flex flex-col gap-6 border border-white/15 bg-[#121510] p-5 sm:p-7">
          {/* Brief */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-[#b7eb2d]">
                  {activeChallenge.code}
                </span>
                <span
                  className={`border px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${difficultyBadgeStyle(
                    activeChallenge.difficulty
                  )}`}
                >
                  {activeChallenge.difficulty} · {activeChallenge.xp} XP
                </span>
              </div>
              {isPwned && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#b7eb2d]">
                  <CheckCircle2 className="h-4 w-4" /> Pwned
                </span>
              )}
            </div>

            <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.04em] text-[#f4f1e8]">
              {activeChallenge.title}
            </h3>
            <p className="mt-2 font-serif text-[1.03rem] leading-relaxed text-[#d9d9d0]">
              {activeChallenge.brief}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {activeChallenge.parameters.map((param) => (
                <span
                  key={param}
                  className="border border-white/15 bg-[#191d15] px-2.5 py-1 font-mono text-xs text-[#e7e6dc]"
                >
                  {param}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Math Terminal */}
          <div className="border border-white/15 bg-[#0c0e0b]">
            <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[0.68rem] font-bold uppercase tracking-[0.13em] text-[#aeb0a6]">
              <span className="inline-flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-[#b7eb2d]" /> Math Terminal
              </span>
              <button
                type="button"
                onClick={() => setCmdInput(activeChallenge.starterCommand)}
                className="text-[#b7eb2d] hover:underline"
              >
                Load Starter Command
              </button>
            </div>

            <div className="max-h-[210px] space-y-1.5 overflow-y-auto p-3.5 font-mono text-xs">
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words ${
                    line.kind === "cmd"
                      ? "text-[#f4f1e8]"
                      : line.kind === "out"
                      ? "text-[#b7eb2d]"
                      : line.kind === "err"
                      ? "text-rose-400"
                      : "text-[#aeb0a6]"
                  }`}
                >
                  {line.text}
                </pre>
              ))}
            </div>

            <form
              onSubmit={handleTerminalSubmit}
              className="flex items-center gap-2 border-t border-white/10 px-3.5 py-2.5 font-mono text-xs"
            >
              <span className="shrink-0 text-[#b7eb2d]">dojo@math:~$</span>
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={handleTerminalKeyDown}
                placeholder="Type `help` or e.g. factor(3233)"
                aria-label="Math terminal command input"
                className="w-full bg-transparent text-[#f4f1e8] outline-none placeholder:text-[#6f7367]"
              />
              <button
                type="submit"
                className="border border-[#b7eb2d]/40 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#b7eb2d] hover:bg-[#b7eb2d] hover:text-[#121510]"
              >
                Run
              </button>
            </form>
          </div>

          {/* Flag Submission & Hint / Walkthrough */}
          <div className="space-y-4 border-t border-white/10 pt-4">
            <form onSubmit={handleFlagSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Flag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aeb0a6]" />
                <input
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  placeholder="Submit flag e.g. MATH{65}"
                  aria-label="Flag submission"
                  className="w-full border border-white/20 bg-[#171a14] py-2.5 pl-9 pr-3 font-mono text-sm text-[#f4f1e8] outline-none focus:border-[#b7eb2d]"
                />
              </div>
              <button type="submit" className="btn-lime inline-flex justify-center">
                Submit Flag
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#aeb0a6] hover:text-[#b7eb2d]"
              >
                <HelpCircle className="h-4 w-4" />
                {showHint ? "Hide Hint" : "Show Hint"}
              </button>
            </div>

            {showHint && (
              <p className="border-l-2 border-amber-400 pl-3 font-serif text-sm text-[#e6e6dd]">
                {activeChallenge.hint}
              </p>
            )}

            {isPwned && (
              <div className="border border-[#b7eb2d]/40 bg-[#b7eb2d]/10 p-4">
                <div className="text-[0.66rem] font-bold uppercase tracking-[0.13em] text-[#b7eb2d]">
                  Official Writeup Unlocked
                </div>
                <p className="mt-1.5 font-serif text-sm leading-relaxed text-[#f4f1e8]">
                  {activeChallenge.walkthrough}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
