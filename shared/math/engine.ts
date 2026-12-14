/**
 * Safe recursive-descent mathematical expression parser, evaluator,
 * numerical calculus engine, and number-theory toolkit (no eval).
 */

type Token =
  | { type: "num"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: string }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "comma" };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  cbrt: Math.cbrt,
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  sec: (x: number) => 1 / Math.cos(x),
  csc: (x: number) => 1 / Math.sin(x),
  cot: (x: number) => 1 / Math.tan(x),
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  // log(x) is base 10; log(x, b) is base b (log_2(8) and log₂(8) are rewritten to logb(2, 8)).
  log: (x: number, b?: number) => (b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b)),
  logb: (b: number, x: number) => Math.log(x) / Math.log(b),
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  max: Math.max,
  min: Math.min,
  pow: Math.pow,
  // Discrete maths & number theory
  fact: (n: number) => factorial(n),
  choose: (n: number, k: number) => choose(n, k),
  gcd: (a: number, b: number) => gcd(a, b),
  lcm: (a: number, b: number) => lcm(a, b),
  mod: (a: number, m: number) => ((a % m) + m) % m,
  modpow: (b: number, e: number, m: number) => modPow(b, e, m),
  modinv: (a: number, m: number) => modInverse(a, m) ?? NaN,
  isprime: (n: number) => (isPrime(n) ? 1 : 0),
  // Statistics
  sum: (...xs: number[]) => xs.reduce((s, x) => s + x, 0),
  mean: (...xs: number[]) => mean(xs),
  median: (...xs: number[]) => median(xs),
  var: (...xs: number[]) => sampleVariance(xs),
  std: (...xs: number[]) => Math.sqrt(sampleVariance(xs)),
  binompmf: (n: number, k: number, p: number) => choose(n, k) * p ** k * (1 - p) ** (n - k),
  normcdf: (z: number) => normalCdf(z),
  // Machine learning
  sigmoid: (z: number) => 1 / (1 + Math.exp(-z)),
  relu: (z: number) => Math.max(0, z),
  // Linear algebra: det(a,b,c,d) for 2x2 or det(a..i) for 3x3, row-major
  det: (...m: number[]) => det(m),
};

/** Accept the way people actually type maths: unicode symbols, x², 2x, 3(x+1). */
export function normalizeMathInput(input: string): string {
  return input
    .replace(/[−–]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/θ/g, "theta")
    .replace(/ε/g, "epsilon")
    .replace(/(sin|cos|tan)\s*(?:⁻¹|\^\s*\(\s*-1\s*\)|\^-1)/g, "a$1")
    .replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080))
    .replace(/log(?:_|(?=\d))(\d+(?:\.\d+)?|e)\s*\(/g, "logb($1,")
    .replace(/∛\s*(\d+(?:\.\d+)?|[a-zA-Z]\w*)/g, "cbrt($1)")
    .replace(/∛/g, "cbrt")
    .replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z]\w*)/g, "sqrt($1)")
    .replace(/√/g, "sqrt")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\*\*/g, "^")
    // |x − 1| → abs(x − 1). Bars do not nest: type abs() for that.
    .replace(/\|([^|]*)\|/g, (_m, inner: string) => `abs(${inner})`);
}

export function isKnownFunction(name: string): boolean {
  return name.toLowerCase() in FUNCTIONS;
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < s.length && /[0-9.]/.test(s[i])) {
        numStr += s[i++];
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error(`Invalid number: ${numStr}`);
      tokens.push({ type: "num", value: val });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let ident = "";
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        ident += s[i++];
      }
      tokens.push({ type: "ident", value: ident.toLowerCase() });
      continue;
    }

    if ("+-*/^%".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "comma" });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: '${ch}'`);
  }
  return tokens;
}

/** 2x -> 2*x, 3(x+1) -> 3*(x+1), (a)(b) -> (a)*(b), x(x+1) -> x*(x+1). */
function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const prev = out[out.length - 1];
    const cur = tokens[i];
    if (prev) {
      const prevEndsValue =
        prev.type === "num" ||
        prev.type === "rparen" ||
        (prev.type === "ident" && !(prev.value in FUNCTIONS));
      const curStartsValue = cur.type === "num" || cur.type === "ident" || cur.type === "lparen";
      const numAfterIdent = prev.type === "ident" && cur.type === "num";
      if (prevEndsValue && curStartsValue && !numAfterIdent && !(prev.type === "num" && cur.type === "num")) {
        out.push({ type: "op", value: "*" });
      }
    }
    out.push(cur);
  }
  return out;
}

export function evaluateExpression(
  expr: string,
  vars: Record<string, number> = {}
): number {
  const tokens = insertImplicitMultiplication(tokenize(normalizeMathInput(expr)));
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { value: string }).value;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[*/%]$/)) {
      const op = (consume() as { value: string }).value;
      const right = parseUnary();
      if (op === "*") left *= right;
      else if (op === "/") left /= right;
      else left %= right;
    }
    return left;
  }

  // Unary minus binds looser than ^, as in written maths: -2^2 = -(2^2) = -4, while 2^-3 still works.
  function parsePower(): number {
    const base = parsePrimary();
    if (peek()?.type === "op" && (peek() as { value: string }).value === "^") {
      consume();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === "op" && ((peek() as { value: string }).value === "-" || (peek() as { value: string }).value === "+")) {
      const op = (consume() as { value: string }).value;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePower();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression");

    if (tok.type === "num") {
      consume();
      return tok.value;
    }

    if (tok.type === "lparen") {
      consume();
      const val = parseExpr();
      if (peek()?.type !== "rparen") throw new Error("Missing closing parenthesis");
      consume();
      return val;
    }

    if (tok.type === "ident") {
      consume();
      const name = tok.value;

      if (peek()?.type === "lparen") {
        consume();
        const args: number[] = [];
        if (peek()?.type !== "rparen") {
          args.push(parseExpr());
          while (peek()?.type === "comma") {
            consume();
            args.push(parseExpr());
          }
        }
        if (peek()?.type !== "rparen") throw new Error(`Missing ')' after ${name}(...)`);
        consume();
        const fn = FUNCTIONS[name];
        if (!fn) throw new Error(`Unknown function: ${name}`);
        return fn(...args);
      }

      if (name in vars) return vars[name];
      if (name in CONSTANTS) return CONSTANTS[name];
      throw new Error(`Unknown variable: ${name}`);
    }

    throw new Error("Invalid syntax");
  }

  if (tokens.length === 0) throw new Error("Empty expression");
  const result = parseExpr();
  if (pos < tokens.length) throw new Error("Unexpected trailing tokens");
  return result;
}

export function numericalDerivative(expr: string, x: number, h = 1e-5, vars: Record<string, number> = {}): number {
  const f1 = evaluateExpression(expr, { ...vars, x: x + h });
  const f0 = evaluateExpression(expr, { ...vars, x: x - h });
  return (f1 - f0) / (2 * h);
}

export function numericalIntegral(
  expr: string,
  a: number,
  b: number,
  steps = 200,
  vars: Record<string, number> = {}
): number {
  if (a === b) return 0;
  const n = steps % 2 === 0 ? steps : steps + 1;
  const h = (b - a) / n;
  let sum = evaluateExpression(expr, { ...vars, x: a }) + evaluateExpression(expr, { ...vars, x: b });
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    const coeff = i % 2 === 0 ? 2 : 4;
    sum += coeff * evaluateExpression(expr, { ...vars, x });
  }
  return (sum * h) / 3;
}

// Number Theory & Dojo Helpers
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function modPow(base: number, exp: number, mod: number): number {
  if (mod <= 0) throw new Error("Modulus must be positive");
  let result = 1;
  let b = ((base % mod) + mod) % mod;
  let e = Math.floor(exp);
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

export function modInverse(a: number, m: number): number | null {
  const m0 = m;
  let y = 0;
  let x = 1;
  let aa = ((a % m) + m) % m;
  let mm = m;
  if (mm === 1) return 0;
  while (aa > 1) {
    if (mm === 0) return null;
    const q = Math.floor(aa / mm);
    let t = mm;
    mm = aa % mm;
    aa = t;
    t = y;
    y = x - q * y;
    x = t;
  }
  if (aa !== 1) return null;
  return x < 0 ? x + m0 : x;
}

export function primeFactors(n: number): number[] {
  let num = Math.abs(Math.floor(n));
  const factors: number[] = [];
  if (num < 2) return factors;
  for (let d = 2; d * d <= num; d++) {
    while (num % d === 0) {
      factors.push(d);
      num /= d;
    }
  }
  if (num > 1) factors.push(num);
  return factors;
}

export function isPrime(n: number): boolean {
  const num = Math.floor(n);
  if (num < 2) return false;
  for (let d = 2; d * d <= num; d++) {
    if (num % d === 0) return false;
  }
  return true;
}

export function lcm(a: number, b: number): number {
  const g = gcd(a, b);
  return g === 0 ? 0 : Math.abs(Math.round(a) * Math.round(b)) / g;
}

export function factorial(n: number): number {
  const k = Math.round(n);
  if (k < 0) return NaN;
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
}

export function choose(n: number, k: number): number {
  const nn = Math.round(n);
  let kk = Math.round(k);
  if (kk < 0 || kk > nn) return 0;
  kk = Math.min(kk, nn - kk);
  let r = 1;
  for (let i = 1; i <= kk; i++) r = (r * (nn - kk + i)) / i;
  return Math.round(r);
}

export function mean(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function sampleVariance(xs: number[]): number {
  if (xs.length < 2) return 0;
  const mu = mean(xs);
  return xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (xs.length - 1);
}

/** Standard normal CDF (Abramowitz & Stegun 7.1.26, |error| < 1.5e-7). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.3275911 * (Math.abs(z) / Math.SQRT2));
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

export function det(m: number[]): number {
  if (m.length === 4) return m[0] * m[3] - m[1] * m[2];
  if (m.length === 9) {
    const [a, b, c, d, e, f, g, h, i] = m;
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  }
  throw new Error("det expects 4 (2x2) or 9 (3x3) numbers, row by row");
}
