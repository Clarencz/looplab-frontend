import { describe, expect, it } from "vitest";
import { runCommand, type Vars } from "./terminal";

function run(lines: string[]): string[] {
  let vars: Vars = {};
  return lines.map((l) => {
    const r = runCommand(l, vars);
    vars = r.vars;
    return r.output;
  });
}

describe("Math Workspace", () => {
  it("supports variables and ans", () => {
    expect(run(["p = 53", "q = 61", "phi = (p-1)(q-1)", "d = modinv(17, phi)", "modpow(2790, d, p*q)"])).toEqual([
      "p = 53",
      "q = 61",
      "phi = 3120",
      "d = 2753",
      "65",
    ]);
    expect(run(["2^10", "ans + 1"])).toEqual(["1024", "1025"]);
  });

  it("does calculus, root finding and tables", () => {
    expect(run(['deriv("x^3 - 12x + 7", 2)'])).toEqual(["0"]);
    expect(run(['integrate("3x^2 + 2x", 0, 4)'])).toEqual(["80"]);
    expect(Number(run(['solve("x^2 - 2", 0, 2)'])[0])).toBeCloseTo(Math.SQRT2, 10);
    expect(run(['table("isprime(n^2 + n + 41)", 39, 40)'])[0]).toBe("n = 39: 1\nn = 40: 0");
    expect(run(["k = 3", 'integrate("k*x", 0, 2)'])[1]).toBe("6");
  });

  it("factors and rejects reserved names", () => {
    expect(run(["factor(3233)"])).toEqual(["3233 = 53 × 61"]);
    expect(() => runCommand("sin = 3", {})).toThrow(/reserved/);
  });
});
