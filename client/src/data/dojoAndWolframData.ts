export interface WolframConcept {
  id: string;
  title: string;
  category: string;
  summary: string;
  definition: string;
  formula: string;
  defaultExpr: string;
  domain: [number, number];
  integralBounds: [number, number];
  related: string[];
}

export type Difficulty = "Easy" | "Medium" | "Hard" | "Insane";

export interface DojoChallenge {
  id: string;
  code: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  xp: number;
  brief: string;
  parameters: string[];
  hint: string;
  flag: string;
  walkthrough: string;
  starterCommand: string;
}

export interface BeltRank {
  name: string;
  minXp: number;
  color: string;
}

export const DOJO_BELTS: BeltRank[] = [
  { name: "White Belt", minXp: 0, color: "#f4f1e8" },
  { name: "Yellow Belt", minXp: 100, color: "#facc15" },
  { name: "Orange Belt", minXp: 250, color: "#fb923c" },
  { name: "Green Belt", minXp: 450, color: "#b7eb2d" },
  { name: "Blue Belt", minXp: 700, color: "#38bdf8" },
  { name: "Black Belt", minXp: 950, color: "#121510" },
];

export const WOLFRAM_CONCEPTS: WolframConcept[] = [
  {
    id: "polynomial-calculus",
    title: "Polynomial & Critical Points",
    category: "Calculus · Analysis",
    summary: "Local extrema occur where the first derivative vanishes and the tangent turns horizontal.",
    definition:
      "For a smooth function f(x), a critical point x₀ satisfies f'(x₀) = 0. The definite integral ∫[a,b] f(x) dx measures the signed net area between the curve and the x-axis.",
    formula: "f(x) = x³ − 3x   |   f'(x) = 3x² − 3",
    defaultExpr: "x^3 - 3*x",
    domain: [-3, 3],
    integralBounds: [0, 2],
    related: ["Derivative", "Stationary Point", "Riemann Sum", "Inflection Point"],
  },
  {
    id: "fourier-harmonics",
    title: "Harmonic Superposition",
    category: "Signal Processing · Fourier",
    summary: "Complex periodic waveforms emerge by summing simple sine and cosine harmonics.",
    definition:
      "Fourier's theorem states that any periodic function can be decomposed into a weighted sum of sinusoidal basis functions at integer multiples of a fundamental frequency.",
    formula: "f(x) = sin(x) + 0.5·sin(3x) + 0.25·sin(5x)",
    defaultExpr: "sin(x) + 0.5*sin(3*x) + 0.25*sin(5*x)",
    domain: [-6.28, 6.28],
    integralBounds: [0, 3.14],
    related: ["Fourier Series", "Orthogonality", "Square Wave", "Spectrum"],
  },
  {
    id: "gaussian-bell",
    title: "Gaussian Bell Curve",
    category: "Probability · Statistics",
    summary: "The normal distribution's exponential decay governs noise, diffusion, and the Central Limit Theorem.",
    definition:
      "The standard Gaussian kernel exp(−x²) is infinitely differentiable, symmetric around zero, and its integral over (−∞, ∞) equals √π.",
    formula: "f(x) = exp(−x² / 2)   |   ∫ exp(−x²/2) dx = √(2π)",
    defaultExpr: "exp(-x^2 / 2)",
    domain: [-4, 4],
    integralBounds: [-1, 1],
    related: ["Normal Distribution", "Error Function", "Standard Deviation", "Heat Equation"],
  },
  {
    id: "damped-oscillation",
    title: "Damped Harmonic Oscillator",
    category: "Differential Equations",
    summary: "Exponentially decaying amplitude models real-world springs, RLC circuits, and mechanical damping.",
    definition:
      "A second-order linear ODE with friction produces solutions of the form e^(−αx)·cos(ωx), where α controls decay rate and ω sets oscillation frequency.",
    formula: "f(x) = exp(−0.35x) · cos(3x)",
    defaultExpr: "exp(-0.35*x)*cos(3*x)",
    domain: [0, 8],
    integralBounds: [0, 4],
    related: ["ODE", "Eigenvalues", "Resonance", "Decay Constant"],
  },
];

export const DOJO_CHALLENGES: DojoChallenge[] = [
  {
    id: "rsa-prime",
    code: "DOJO-01",
    title: "RSA-Prime Key Recovery",
    category: "Number Theory · Crypto",
    difficulty: "Easy",
    xp: 100,
    brief:
      "An intercepted RSA message was encrypted with a small public modulus N = 3233 and exponent e = 17. Factor N, compute φ(N) = (p−1)(q−1), find the private key d = e⁻¹ mod φ(N), and decrypt ciphertext c = 2790.",
    parameters: ["N = 3233", "e = 17", "c = 2790", "Flag format: MATH{plaintext_integer}"],
    hint: "Run `factor(3233)` in the terminal, then `modinv(17, (p-1)*(q-1))`, and finally `modpow(2790, d, 3233)`.",
    flag: "MATH{65}",
    walkthrough:
      "factor(3233) gives p = 53 and q = 61. Then φ(N) = 52 × 60 = 3120. Using modinv(17, 3120) yields d = 2753. Decrypting with modpow(2790, 2753, 3233) recovers m = 65.",
    starterCommand: "factor(3233)",
  },
  {
    id: "gradient-zero",
    code: "DOJO-02",
    title: "Gradient Descent Valley",
    category: "Calculus · Optimization",
    difficulty: "Easy",
    xp: 100,
    brief:
      "A loss surface is modeled by f(x) = x³ − 12x + 7. Locate the positive local minimum x > 0 where f'(x) = 0, then compute the minimum loss value f(x_min).",
    parameters: ["f(x) = x^3 - 12*x + 7", "Constraint: x > 0", "Flag format: MATH{value}"],
    hint: "Since f'(x) = 3x² − 12 = 0, check x = 2 using `deriv(\"x^3 - 12*x + 7\", 2)` and evaluate `2^3 - 12*2 + 7`.",
    flag: "MATH{-9}",
    walkthrough:
      "Setting f'(x) = 3x² − 12 = 0 gives x = ±2. For x > 0, x_min = 2 (where f''(2) = 12 > 0). Evaluating f(2) = 8 − 24 + 7 = −9.",
    starterCommand: "deriv(\"x^3 - 12*x + 7\", 2)",
  },
  {
    id: "eigen-vault",
    code: "DOJO-03",
    title: "Eigen-Vault Determinant",
    category: "Linear Algebra",
    difficulty: "Medium",
    xp: 150,
    brief:
      "A 2×2 transformation matrix A = [[4, 2], [1, 3]] guards the vault. Compute the product of its determinant and its trace: det(A) × trace(A).",
    parameters: ["Row 1: [4, 2]", "Row 2: [1, 3]", "Flag format: MATH{product}"],
    hint: "Use `det(4, 2, 1, 3)` in the terminal and multiply by the trace (4 + 3).",
    flag: "MATH{70}",
    walkthrough:
      "det(A) = (4×3) − (2×1) = 10. trace(A) = 4 + 3 = 7. Their product is 10 × 7 = 70.",
    starterCommand: "det(4, 2, 1, 3) * (4 + 3)",
  },
  {
    id: "integral-area",
    code: "DOJO-04",
    title: "Flux Integral Bypass",
    category: "Calculus · Integration",
    difficulty: "Medium",
    xp: 150,
    brief:
      "Compute the exact total energy accumulated by f(x) = 3x² + 2x over the interval [0, 4].",
    parameters: ["f(x) = 3*x^2 + 2*x", "Bounds: [0, 4]", "Flag format: MATH{integer}"],
    hint: "Run `integrate(\"3*x^2 + 2*x\", 0, 4)` in the Math Terminal.",
    flag: "MATH{80}",
    walkthrough:
      "The antiderivative of 3x² + 2x is x³ + x². Evaluating from 0 to 4 gives (4³ + 4²) − 0 = 64 + 16 = 80.",
    starterCommand: "integrate(\"3*x^2 + 2*x\", 0, 4)",
  },
  {
    id: "mod-cipher",
    code: "DOJO-05",
    title: "Modular Inverse Cipher",
    category: "Modular Arithmetic",
    difficulty: "Hard",
    xp: 200,
    brief:
      "Solve the congruence 19x ≡ 1 (mod 97) for x, then compute x³ mod 97 to unlock the final token.",
    parameters: ["19x ≡ 1 (mod 97)", "Target: x³ mod 97", "Flag format: MATH{token}"],
    hint: "First run `modinv(19, 97)` to find x, then compute `modpow(x, 3, 97)`.",
    flag: "MATH{45}",
    walkthrough:
      "modinv(19, 97) returns x = 46 (since 19 × 46 = 874 = 9×97 + 1). Then modpow(46, 3, 97) = 45.",
    starterCommand: "modinv(19, 97)",
  },
  {
    id: "bayes-intercept",
    code: "DOJO-06",
    title: "Bayes Signal Intercept",
    category: "Probability · Inference",
    difficulty: "Insane",
    xp: 300,
    brief:
      "An intrusion detector triggers an alert with 96% sensitivity P(Alert|Intrusion)=0.96 and 4% false-positive rate P(Alert|Normal)=0.04. Given prior P(Intrusion)=0.05, compute the posterior probability P(Intrusion|Alert) rounded to the nearest integer percent.",
    parameters: [
      "P(Alert|Intrusion) = 0.96",
      "P(Alert|Normal) = 0.04",
      "P(Intrusion) = 0.05",
      "Flag format: MATH{percent_int}",
    ],
    hint: "Use Bayes' theorem: (0.96 * 0.05) / (0.96 * 0.05 + 0.04 * 0.95) * 100 in the terminal.",
    flag: "MATH{56}",
    walkthrough:
      "P(Alert) = 0.96×0.05 + 0.04×0.95 = 0.048 + 0.038 = 0.086. Posterior = 0.048 / 0.086 ≈ 0.5581 → 56%.",
    starterCommand: "round((0.96 * 0.05) / (0.96 * 0.05 + 0.04 * 0.95) * 100)",
  },
];
