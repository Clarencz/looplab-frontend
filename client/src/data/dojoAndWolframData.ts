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
