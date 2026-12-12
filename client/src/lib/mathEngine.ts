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
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  max: Math.max,
  min: Math.min,
  pow: Math.pow,
};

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

export function evaluateExpression(
  expr: string,
  vars: Record<string, number> = {}
): number {
  const tokens = tokenize(expr);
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
    let left = parsePower();
    while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[*/%]$/)) {
      const op = (consume() as { value: string }).value;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") left /= right;
      else left %= right;
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === "op" && (peek() as { value: string }).value === "^") {
      consume();
      const exp = parsePower();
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
    return parsePrimary();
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

export function numericalDerivative(expr: string, x: number, h = 1e-5): number {
  const f1 = evaluateExpression(expr, { x: x + h });
  const f0 = evaluateExpression(expr, { x: x - h });
  return (f1 - f0) / (2 * h);
}

export function numericalIntegral(
  expr: string,
  a: number,
  b: number,
  steps = 200
): number {
  if (a === b) return 0;
  const n = steps % 2 === 0 ? steps : steps + 1;
  const h = (b - a) / n;
  let sum = evaluateExpression(expr, { x: a }) + evaluateExpression(expr, { x: b });
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    const coeff = i % 2 === 0 ? 2 : 4;
    sum += coeff * evaluateExpression(expr, { x });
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
