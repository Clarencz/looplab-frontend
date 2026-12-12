export type LabId = "calculus" | "trigonometry" | "linear-algebra" | "probability";

export interface CurriculumModule {
  number: string;
  title: string;
  domain: string;
  level: "Foundations" | "Core" | "Applied";
  duration: string;
  summary: string;
  concepts: string[];
  labId: LabId;
  labLabel: string;
}

export interface ChallengeQuestion {
  id: string;
  labId: LabId;
  domain: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export const curriculumModules: CurriculumModule[] = [
  {
    number: "01",
    title: "Differential Calculus",
    domain: "Rates of Change",
    level: "Core",
    duration: "25 min",
    summary:
      "See how a secant line between two points converges to an instantaneous tangent slope as the step size h approaches zero.",
    concepts: ["Secant slope", "Limit as h → 0", "Tangent line", "Local extrema"],
    labId: "calculus",
    labLabel: "Open Derivative Lab",
  },
  {
    number: "02",
    title: "Trigonometry & Waves",
    domain: "Periodic Geometry",
    level: "Foundations",
    duration: "20 min",
    summary:
      "Connect circular rotation directly to sinusoidal oscillation by projecting a point on the unit circle onto horizontal and vertical axes.",
    concepts: ["Unit circle", "Radians & degrees", "Sine & cosine waves", "Pythagorean identity"],
    labId: "trigonometry",
    labLabel: "Open Unit Circle Lab",
  },
  {
    number: "03",
    title: "Linear Transformations",
    domain: "Linear Algebra",
    level: "Core",
    duration: "30 min",
    summary:
      "Understand 2×2 matrices geometrically by watching how they stretch, rotate, shear, or collapse the entire coordinate grid.",
    concepts: ["Basis vectors î, ĵ", "Determinant as area", "Orientation flip", "Singular matrices"],
    labId: "linear-algebra",
    labLabel: "Open Matrix Lab",
  },
  {
    number: "04",
    title: "Probability & Distributions",
    domain: "Stochastic Systems",
    level: "Applied",
    duration: "25 min",
    summary:
      "Bridge theory and randomness by running live Bernoulli trials and watching empirical frequencies converge to the Binomial distribution.",
    concepts: ["Binomial PMF", "Expected value np", "Variance & spread", "Law of Large Numbers"],
    labId: "probability",
    labLabel: "Open Probability Lab",
  },
];

export const challengeQuestions: ChallengeQuestion[] = [
  {
    id: "calc-extrema",
    labId: "calculus",
    domain: "Calculus",
    prompt:
      "For f(x) = x³ − 3x, what is the slope of the tangent line at the local minimum x = 1?",
    options: ["3", "0", "−3", "1"],
    correctIndex: 1,
    hint: "Compute f'(x) = 3x² − 3 and evaluate at x = 1, or drag x₀ to 1.0 in the Derivative Lab.",
    explanation:
      "The derivative of f(x) = x³ − 3x is f'(x) = 3x² − 3. At x = 1, f'(1) = 3(1)² − 3 = 0, meaning the tangent line is completely horizontal at a local extremum.",
  },
  {
    id: "calc-secant",
    labId: "calculus",
    domain: "Calculus",
    prompt:
      "If f(x) = x² and you measure the secant slope from x₀ = 2 with step h = 1, what value do you get?",
    options: ["4", "5", "6", "3"],
    correctIndex: 1,
    hint: "Use the difference quotient (f(2 + 1) − f(2)) / 1 = (9 − 4) / 1.",
    explanation:
      "The secant slope is (f(3) − f(2)) / 1 = (9 − 4) / 1 = 5, which is slightly steeper than the exact tangent slope f'(2) = 4 because h = 1 is finite.",
  },
  {
    id: "trig-identity",
    labId: "trigonometry",
    domain: "Trigonometry",
    prompt:
      "At θ = 135° (3π/4 radians) on the unit circle, what are the signs of cos(θ) and sin(θ)?",
    options: [
      "cos(θ) > 0 and sin(θ) > 0",
      "cos(θ) < 0 and sin(θ) > 0",
      "cos(θ) < 0 and sin(θ) < 0",
      "cos(θ) > 0 and sin(θ) < 0",
    ],
    correctIndex: 1,
    hint: "135° lies in Quadrant II (upper-left). Check the x-coordinate (cos) and y-coordinate (sin).",
    explanation:
      "In Quadrant II, x-coordinates are negative and y-coordinates are positive. Specifically, cos(135°) = −√2/2 ≈ −0.707 and sin(135°) = +√2/2 ≈ +0.707.",
  },
  {
    id: "linalg-det",
    labId: "linear-algebra",
    domain: "Linear Algebra",
    prompt:
      "If a 2×2 transformation matrix has determinant det(A) = −2, what happens to the unit square?",
    options: [
      "Its area shrinks by half and orientation stays the same",
      "Its area doubles and its orientation flips",
      "It collapses onto a single line",
      "It rotates by 90° with area 1",
    ],
    correctIndex: 1,
    hint: "|det(A)| gives the area scaling factor, and the sign of det(A) indicates orientation.",
    explanation:
      "The absolute value |−2| = 2 means every region's area scales by 2×. The negative sign means space was inverted (like a reflection), flipping orientation.",
  },
  {
    id: "linalg-singular",
    labId: "linear-algebra",
    domain: "Linear Algebra",
    prompt:
      "When the transformed basis vectors T(î) and T(ĵ) point along the exact same line, what is det(A)?",
    options: ["1", "−1", "0", "2"],
    correctIndex: 2,
    hint: "Try the 'Singular Collapse' preset in the Matrix Lab and check the area of the unit parallelogram.",
    explanation:
      "When T(î) and T(ĵ) are collinear, the unit parallelogram is squashed flat into a 1D line segment with zero area, so det(A) = 0 and the matrix is not invertible.",
  },
  {
    id: "prob-mean",
    labId: "probability",
    domain: "Probability",
    prompt:
      "You flip a biased coin with p = 0.25 heads probability n = 20 times. What is the expected number of heads E[X]?",
    options: ["4", "5", "10", "2.5"],
    correctIndex: 1,
    hint: "For a Binomial(n, p) distribution, E[X] = n × p.",
    explanation:
      "The expected value of a Binomial distribution is E[X] = n · p = 20 × 0.25 = 5. Over many repeated experiments, the sample average converges to 5.",
  },
];
