import { describe, expect, it } from "vitest";
import { checkAnswer } from "./check";

describe("checkAnswer", () => {
  it("accepts exact forms people type", () => {
    const half = { kind: "number", value: 0.5 } as const;
    for (const s of ["1/2", "0.5", "x = 1/2", " .5 ", "sin(pi/6)"]) expect(checkAnswer(half, s).correct, s).toBe(true);
    const r3 = { kind: "number", value: -Math.sqrt(3) / 2 } as const;
    for (const s of ["-√3/2", "-sqrt(3)/2", "−√3 / 2"]) expect(checkAnswer(r3, s).correct, s).toBe(true);
    expect(checkAnswer({ kind: "number", value: (3 * Math.PI) / 4 }, "3pi/4").correct).toBe(true);
  });

  it("gives formative feedback without the answer", () => {
    const res = checkAnswer({ kind: "number", value: 7 }, "-7");
    expect(res.correct).toBe(false);
    expect(res.feedback).toMatch(/sign/);
    expect(res.feedback).not.toMatch(/7/);
    expect(checkAnswer({ kind: "number", value: 7 }, "hello(").feedback).toMatch(/Couldn't read/);
  });

  it("checks expressions by sampling, with implicit multiplication", () => {
    const spec = { kind: "expression", expr: "3*x^2 - 2*x + 1", variables: ["x"] } as const;
    for (const s of ["3x^2 - 2x + 1", "1 - 2x + 3x²", "y = x(3x - 2) + 1", "f(x) = 3x**2-2x+1"]) {
      expect(checkAnswer(spec, s).correct, s).toBe(true);
    }
    expect(checkAnswer(spec, "3x^2 + 2x + 1").correct).toBe(false);
  });

  it("accepts any antiderivative when upToConstant", () => {
    const spec = { kind: "expression", expr: "x^3", variables: ["x"], upToConstant: true } as const;
    expect(checkAnswer(spec, "x^3 + 7").correct).toBe(true);
    expect(checkAnswer(spec, "x^3 + x").correct).toBe(false);
  });

  it("handles vectors, sets, order and witnesses", () => {
    expect(checkAnswer({ kind: "vector", values: [1, -2] }, "(1, -2)").correct).toBe(true);
    expect(checkAnswer({ kind: "vector", values: [1, -2] }, "[1; -2]").correct).toBe(true);
    expect(checkAnswer({ kind: "vector", values: [1, -2] }, "-2, 1").correct).toBe(false);
    expect(checkAnswer({ kind: "vector", values: [Math.sqrt(2), 1] }, "sqrt(2), 1").correct).toBe(true);
    expect(checkAnswer({ kind: "set", values: [3, -4] }, "-4, 3").correct).toBe(true);
    expect(checkAnswer({ kind: "set", values: [3, -4] }, "3, 3").correct).toBe(false);
    expect(checkAnswer({ kind: "order", lines: ["b", "a"], correctOrder: [1, 0] }, "1,0").correct).toBe(true);
    const w = { kind: "witness", test: (n: number) => n % 7 === 0 && n > 0, describe: "x" } as const;
    expect(checkAnswer(w, "14").correct).toBe(true);
    expect(checkAnswer(w, "15").correct).toBe(false);
  });
});
