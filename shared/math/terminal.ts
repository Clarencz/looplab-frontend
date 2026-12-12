/**
 * The Math Workspace command language: the "environment" learners work inside,
 * the way pwn.college drops you into a real shell. Pure function: state in, state out.
 */
import {
  evaluateExpression,
  isKnownFunction,
  numericalDerivative,
  numericalIntegral,
  primeFactors,
} from "./engine";

export type Vars = Record<string, number>;

export interface CommandResult {
  output: string;
  vars: Vars;
  /** true if the UI should clear the screen. */
  clear?: boolean;
}

const RESERVED = new Set(["pi", "e", "tau", "help", "vars", "clear", "reset"]);

export const HELP_TEXT = [
  "Math Workspace. Every line is evaluated; the last result is stored in `ans`.",
  "",
  "  a = 3*4 + 1                 assign a variable (use it later: a^2 - 1)",
  "  vars | reset | clear        list variables | forget them | clear screen",
  "",
  "  Algebra & calculus",
  '  deriv("x^3 - 2x", 2)        derivative at a point',
  '  integrate("3x^2", 0, 4)     definite integral',
  '  solve("x^2 - 2", 0, 2)      root of an expression between two bounds',
  '  table("n^2 + n + 41", 0, 10)  values of an expression at n (or x) = a..b',
  "",
  "  Number theory: factor(n) isprime(n) gcd(a,b) lcm(a,b) mod(a,m) modpow(b,e,m) modinv(a,m)",
  "  Counting:      fact(n) choose(n,k)",
  "  Statistics:    sum(..) mean(..) median(..) var(..) std(..) binompmf(n,k,p) normcdf(z)",
  "  Linear alg.:   det(a,b,c,d) or det(a,…,i) for 3×3, row by row",
  "  ML:            sigmoid(z) relu(z) exp ln log sqrt abs round …",
].join("\n");

function fmt(v: number): string {
  if (Number.isNaN(v)) return "NaN (undefined, e.g. no modular inverse)";
  if (Number.isInteger(v)) return String(v);
  return String(+v.toPrecision(12));
}

/** Parse name("expr", arg1, …) into the quoted expression and the raw numeric arguments. */
function parseStringCall(cmd: string, name: string, argCount: number): { expr: string; args: string[] } | null {
  const re = new RegExp(`^${name}\\(\\s*["'](.+?)["']\\s*((?:,[^,]+){${argCount}})\\)$`, "i");
  const m = cmd.match(re);
  if (!m) return null;
  return { expr: m[1], args: m[2].split(",").slice(1).map((s) => s.trim()) };
}

/** Bisection root finder on [lo, hi]. */
function bisect(expr: string, lo: number, hi: number, vars: Vars): number {
  const v = (x: number) => evaluateExpression(expr, { ...vars, x });
  let a = lo;
  let b = hi;
  let fa = v(a);
  const fb = v(b);
  if (fa === 0) return a;
  if (fb === 0) return b;
  if (Math.sign(fa) === Math.sign(fb)) throw new Error("solve needs the expression to change sign between the bounds");
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2;
    const fm = v(m);
    if (fm === 0 || b - a < 1e-13) return m;
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m;
      fa = fm;
    } else b = m;
  }
  return (a + b) / 2;
}

export function runCommand(raw: string, vars: Vars): CommandResult {
  const cmd = raw.trim();
  if (!cmd) return { output: "", vars };
  const lower = cmd.toLowerCase();
  if (lower === "help") return { output: HELP_TEXT, vars };
  if (lower === "clear") return { output: "", vars, clear: true };
  if (lower === "reset") return { output: "Variables cleared.", vars: {} };
  if (lower === "vars") {
    const entries = Object.entries(vars);
    return { output: entries.length ? entries.map(([k, v]) => `${k} = ${fmt(v)}`).join("\n") : "(no variables yet)", vars };
  }

  const ev = (s: string) => evaluateExpression(s, vars);

  // Assignment: name = expr
  const assign = cmd.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
  if (assign && !assign[2].startsWith("=")) {
    const name = assign[1].toLowerCase();
    if (RESERVED.has(name) || isKnownFunction(name)) throw new Error(`'${name}' is reserved`);
    const value = runCommand(assign[2], vars);
    const num = value.vars.ans;
    return { output: `${name} = ${value.output}`, vars: { ...value.vars, [name]: num } };
  }

  const done = (v: number): CommandResult => ({ output: fmt(v), vars: { ...vars, ans: v } });

  const deriv = parseStringCall(cmd, "deriv", 1);
  if (deriv) {
    return done(+numericalDerivative(deriv.expr, ev(deriv.args[0]), 1e-5, vars).toFixed(6));
  }

  const integ = parseStringCall(cmd, "integrate", 2);
  if (integ) {
    const [a, b] = integ.args.map(ev);
    return done(+numericalIntegral(integ.expr, a, b, 2000, vars).toFixed(8));
  }

  const solve = parseStringCall(cmd, "solve", 2);
  if (solve) {
    const [a, b] = solve.args.map(ev);
    return done(+bisect(solve.expr, a, b, vars).toPrecision(12));
  }

  const table = parseStringCall(cmd, "table", 2);
  if (table) {
    const { expr } = table;
    const [a, b] = table.args;
    const lo = Math.round(ev(a));
    const hi = Math.round(ev(b));
    if (hi - lo > 200) throw new Error("table is limited to 200 rows");
    const variable = /\bn\b/.test(expr) ? "n" : "x";
    const rows: string[] = [];
    for (let i = lo; i <= hi; i++) rows.push(`${variable} = ${i}: ${fmt(evaluateExpression(expr, { ...vars, [variable]: i }))}`);
    return { output: rows.join("\n"), vars };
  }

  const factor = cmd.match(/^factor\((.+)\)$/i);
  if (factor) {
    const n = Math.floor(ev(factor[1]));
    const fs = primeFactors(n);
    return {
      output: fs.length ? `${n} = ${fs.join(" × ")}${fs.length === 1 ? " (prime)" : ""}` : "No prime factors",
      vars: { ...vars, ans: n },
    };
  }

  return done(ev(cmd));
}
