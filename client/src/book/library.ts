/**
 * The library: the authored books MathematLab teaches from, in reading order.
 * Chapter and section titles and learning objectives follow the books themselves
 * (checked against openstax.org and mml-book.github.io). Lessons follow a section's
 * structure and objectives; their explanations, pictures and exercises are our own.
 */
import type { ColorKey } from "@/learn/palette";
import type { Block, Exercise } from "@/learn/types";
import { AT1 } from "./lessons/at1";
import { AT2 } from "./lessons/at2";
import { AT3 } from "./lessons/at3";
import { AT4 } from "./lessons/at4";
import { AT5 } from "./lessons/at5";
import { AT6 } from "./lessons/at6";
import { AT7 } from "./lessons/at7";
import { AT8 } from "./lessons/at8";
import { AT9 } from "./lessons/at9";
import { AT10 } from "./lessons/at10";
import { AT11 } from "./lessons/at11";
import { AT12 } from "./lessons/at12";
import { AT13 } from "./lessons/at13";
import { CA1_1 } from "./lessons/ca1-1";
import { CA1_2 } from "./lessons/ca1-2";
import { CA1_3 } from "./lessons/ca1-3";
import { CA1_4 } from "./lessons/ca1-4";
import { CA1_5 } from "./lessons/ca1-5";
import { CA1_6 } from "./lessons/ca1-6";
import { CA2_3 } from "./lessons/ca2-3";
import { CA2_4 } from "./lessons/ca2-4";
import { CA2_5 } from "./lessons/ca2-5";

export interface BookSection {
  /** e.g. "at-1-3" */
  id: string;
  /** e.g. "AT 1.3" */
  code: string;
  /** e.g. "1.3" */
  n: string;
  title: string;
  /** The section's learning objectives, in the book's order. */
  objectives: string[];
  url: string;
}

export interface BookChapter {
  n: number;
  title: string;
  /** Listed once the chapter's lessons are being written. */
  sections?: BookSection[];
  /** This chapter repeats another book's chapter (e.g. Calculus Vol 2 opens with Vol 1's integration). */
  sameAs?: string;
}

export interface Book {
  id: string;
  /** Ticker code, e.g. "AT". */
  code: string;
  title: string;
  authors: string;
  publisher: string;
  url: string;
  licence: { name: string; url: string };
  /** Foundations (OpenStax) or the machine-learning stretch. */
  part: "foundations" | "ml";
  chapters: BookChapter[];
}

export interface BookLesson {
  minutes: number;
  palette?: Record<string, ColorKey>;
  blocks: Block[];
  terms: { term: string; def: string }[];
}

const NC_SA = { name: "CC BY-NC-SA 4.0", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/" };
const OS = "https://openstax.org/books";

function sections(book: string, ch: number, base: string, list: [string, string, string[]][], codePrefix = book.toUpperCase()): BookSection[] {
  return list.map(([slug, title, objectives], i) => ({
    id: `${book}-${ch}-${i + 1}`,
    code: `${codePrefix} ${ch}.${i + 1}`,
    n: `${ch}.${i + 1}`,
    title,
    objectives,
    url: `${base}/pages/${slug}`,
  }));
}

const chapters = (titles: string[]): BookChapter[] => titles.map((title, i) => ({ n: i + 1, title }));

export const BOOKS: Book[] = [
  {
    id: "at",
    code: "AT",
    title: "Algebra and Trigonometry 2e",
    authors: "Jay Abramson et al.",
    publisher: "OpenStax",
    url: `${OS}/algebra-and-trigonometry-2e`,
    licence: NC_SA,
    part: "foundations",
    chapters: [
      {
        n: 1,
        title: "Prerequisites",
        sections: sections("at", 1, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "1-1-real-numbers-algebra-essentials",
            "Real Numbers: Algebra Essentials",
            [
              "Classify a real number as natural, whole, integer, rational or irrational",
              "Perform calculations using the order of operations",
              "Use the commutative, associative, distributive, inverse and identity properties",
              "Evaluate algebraic expressions",
              "Simplify algebraic expressions",
            ],
          ],
          [
            "1-2-exponents-and-scientific-notation",
            "Exponents and Scientific Notation",
            [
              "Use the product, quotient and power rules of exponents",
              "Use the zero and negative exponent rules",
              "Find the power of a product and of a quotient",
              "Simplify exponential expressions",
              "Use scientific notation",
            ],
          ],
          [
            "1-3-radicals-and-rational-exponents",
            "Radicals and Rational Exponents",
            [
              "Evaluate square roots",
              "Use the product and quotient rules to simplify square roots",
              "Add and subtract square roots",
              "Rationalize denominators",
              "Use rational roots and rational exponents",
            ],
          ],
          [
            "1-4-polynomials",
            "Polynomials",
            [
              "Identify the degree and leading coefficient of a polynomial",
              "Add and subtract polynomials",
              "Multiply polynomials, including binomials with FOIL",
              "Recognise perfect square trinomials and differences of squares",
              "Perform operations with polynomials of several variables",
            ],
          ],
          [
            "1-5-factoring-polynomials",
            "Factoring Polynomials",
            [
              "Factor out the greatest common factor",
              "Factor a trinomial, including by grouping",
              "Factor perfect square trinomials and differences of squares",
              "Factor sums and differences of cubes",
              "Factor expressions with fractional or negative exponents",
            ],
          ],
          [
            "1-6-rational-expressions",
            "Rational Expressions",
            [
              "Simplify rational expressions",
              "Multiply and divide rational expressions",
              "Add and subtract rational expressions",
              "Simplify complex rational expressions",
            ],
          ],
        ]),
      },
      {
        n: 2,
        title: "Equations and Inequalities",
        sections: sections("at", 2, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "2-1-the-rectangular-coordinate-systems-and-graphs",
            "The Rectangular Coordinate Systems and Graphs",
            [
              "Plot ordered pairs in a Cartesian coordinate system",
              "Graph equations by plotting points",
              "Graph equations with a graphing utility",
              "Find x-intercepts and y-intercepts",
              "Use the distance formula",
              "Use the midpoint formula",
            ],
          ],
          [
            "2-2-linear-equations-in-one-variable",
            "Linear Equations in One Variable",
            [
              "Solve equations in one variable algebraically",
              "Solve a rational equation",
              "Find a linear equation",
              "Given the equations of two lines, determine whether their graphs are parallel or perpendicular",
              "Write the equation of a line parallel or perpendicular to a given line",
            ],
          ],
          [
            "2-3-models-and-applications",
            "Models and Applications",
            ["Set up a linear equation to solve a real-world application", "Use a formula to solve a real-world application"],
          ],
          ["2-4-complex-numbers", "Complex Numbers", ["Add and subtract complex numbers", "Multiply and divide complex numbers", "Simplify powers of i"]],
          [
            "2-5-quadratic-equations",
            "Quadratic Equations",
            [
              "Solve quadratic equations by factoring",
              "Solve quadratic equations by the square root property",
              "Solve quadratic equations by completing the square",
              "Solve quadratic equations by using the quadratic formula",
            ],
          ],
          [
            "2-6-other-types-of-equations",
            "Other Types of Equations",
            [
              "Solve equations involving rational exponents",
              "Solve equations using factoring",
              "Solve radical equations",
              "Solve absolute value equations",
              "Solve other types of equations",
            ],
          ],
          [
            "2-7-linear-inequalities-and-absolute-value-inequalities",
            "Linear Inequalities and Absolute Value Inequalities",
            [
              "Use interval notation",
              "Use properties of inequalities",
              "Solve inequalities in one variable algebraically",
              "Solve absolute value inequalities",
            ],
          ],
        ]),
      },
      {
        n: 3,
        title: "Functions",
        sections: sections("at", 3, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "3-1-functions-and-function-notation",
            "Functions and Function Notation",
            [
              "Determine whether a relation represents a function",
              "Find the value of a function",
              "Determine whether a function is one-to-one",
              "Use the vertical line test to identify functions",
              "Graph the functions listed in the library of functions",
            ],
          ],
          ["3-2-domain-and-range", "Domain and Range", ["Find the domain of a function defined by an equation", "Graph piecewise-defined functions"]],
          [
            "3-3-rates-of-change-and-behavior-of-graphs",
            "Rates of Change and Behavior of Graphs",
            [
              "Find the average rate of change of a function",
              "Use a graph to determine where a function is increasing, decreasing, or constant",
              "Use a graph to locate local maxima and local minima",
              "Use a graph to locate the absolute maximum and absolute minimum",
            ],
          ],
          [
            "3-4-composition-of-functions",
            "Composition of Functions",
            [
              "Combine functions using algebraic operations",
              "Create a new function by composition of functions",
              "Evaluate composite functions",
              "Find the domain of a composite function",
              "Decompose a composite function into its component functions",
            ],
          ],
          [
            "3-5-transformation-of-functions",
            "Transformation of Functions",
            [
              "Graph functions using vertical and horizontal shifts",
              "Graph functions using reflections about the x-axis and the y-axis",
              "Determine whether a function is even, odd, or neither from its graph",
              "Graph functions using compressions and stretches",
              "Combine transformations",
            ],
          ],
          ["3-6-absolute-value-functions", "Absolute Value Functions", ["Graph an absolute value function", "Solve an absolute value equation"]],
          [
            "3-7-inverse-functions",
            "Inverse Functions",
            [
              "Verify inverse functions",
              "Determine the domain and range of an inverse function, and restrict the domain of a function to make it one-to-one",
              "Find or evaluate the inverse of a function",
              "Use the graph of a one-to-one function to graph its inverse function on the same axes",
            ],
          ],
        ]),
      },
      {
        n: 4,
        title: "Linear Functions",
        sections: sections("at", 4, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "4-1-linear-functions",
            "Linear Functions",
            [
              "Represent a linear function",
              "Determine whether a linear function is increasing, decreasing, or constant",
              "Interpret slope as a rate of change",
              "Write and interpret an equation for a linear function",
              "Graph linear functions",
              "Determine whether lines are parallel or perpendicular",
              "Write the equation of a line parallel or perpendicular to a given line",
            ],
          ],
          ["4-2-modeling-with-linear-functions", "Modeling with Linear Functions", ["Build linear models from verbal descriptions", "Model a set of data with a linear function"]],
          [
            "4-3-fitting-linear-models-to-data",
            "Fitting Linear Models to Data",
            [
              "Draw and interpret scatter diagrams",
              "Use a graphing utility to find the line of best fit",
              "Distinguish between linear and nonlinear relations",
              "Fit a regression line to a set of data and use the linear model to make predictions",
            ],
          ],
        ]),
      },
      {
        n: 5,
        title: "Polynomial and Rational Functions",
        sections: sections("at", 5, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "5-1-quadratic-functions",
            "Quadratic Functions",
            [
              "Recognize characteristics of parabolas",
              "Understand how the graph of a parabola is related to its quadratic function",
              "Determine a quadratic function's minimum or maximum value",
              "Solve problems involving a quadratic function's minimum or maximum value",
            ],
          ],
          [
            "5-2-power-functions-and-polynomial-functions",
            "Power Functions and Polynomial Functions",
            ["Identify power functions", "Identify end behavior of power functions", "Identify polynomial functions", "Identify the degree and leading coefficient of polynomial functions"],
          ],
          [
            "5-3-graphs-of-polynomial-functions",
            "Graphs of Polynomial Functions",
            [
              "Recognize characteristics of graphs of polynomial functions",
              "Use factoring to find zeros of polynomial functions",
              "Identify zeros and their multiplicities",
              "Determine end behavior",
              "Understand the relationship between degree and turning points",
              "Graph polynomial functions",
              "Use the Intermediate Value Theorem",
            ],
          ],
          ["5-4-dividing-polynomials", "Dividing Polynomials", ["Use long division to divide polynomials", "Use synthetic division to divide polynomials"]],
          [
            "5-5-zeros-of-polynomial-functions",
            "Zeros of Polynomial Functions",
            [
              "Evaluate a polynomial using the Remainder Theorem",
              "Use the Factor Theorem to solve a polynomial equation",
              "Use the Rational Zero Theorem to find rational zeros",
              "Find zeros of a polynomial function",
              "Use the Linear Factorization Theorem to find polynomials with given zeros",
              "Use Descartes' Rule of Signs",
              "Solve real-world applications of polynomial equations",
            ],
          ],
          [
            "5-6-rational-functions",
            "Rational Functions",
            [
              "Use arrow notation",
              "Solve applied problems involving rational functions",
              "Find the domains of rational functions",
              "Identify vertical asymptotes",
              "Identify horizontal asymptotes",
              "Graph rational functions",
            ],
          ],
          [
            "5-7-inverses-and-radical-functions",
            "Inverses and Radical Functions",
            ["Find the inverse of an invertible polynomial function", "Restrict the domain to find the inverse of a polynomial function"],
          ],
          ["5-8-modeling-using-variation", "Modeling Using Variation", ["Solve direct variation problems", "Solve inverse variation problems", "Solve problems involving joint variation"]],
        ]),
      },
      {
        n: 6,
        title: "Exponential and Logarithm Functions",
        sections: sections("at", 6, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "6-1-exponential-functions",
            "Exponential Functions",
            ["Evaluate exponential functions", "Find the equation of an exponential function", "Use compound interest formulas", "Evaluate exponential functions with base e"],
          ],
          ["6-2-graphs-of-exponential-functions", "Graphs of Exponential Functions", ["Graph exponential functions", "Graph exponential functions using transformations"]],
          [
            "6-3-logarithmic-functions",
            "Logarithmic Functions",
            ["Convert from logarithmic to exponential form", "Convert from exponential to logarithmic form", "Evaluate logarithms", "Use common logarithms", "Use natural logarithms"],
          ],
          ["6-4-graphs-of-logarithmic-functions", "Graphs of Logarithmic Functions", ["Identify the domain of a logarithmic function", "Graph logarithmic functions"]],
          [
            "6-5-logarithmic-properties",
            "Logarithmic Properties",
            [
              "Use the product rule for logarithms",
              "Use the quotient rule for logarithms",
              "Use the power rule for logarithms",
              "Expand logarithmic expressions",
              "Condense logarithmic expressions",
              "Use the change-of-base formula for logarithms",
            ],
          ],
          [
            "6-6-exponential-and-logarithmic-equations",
            "Exponential and Logarithmic Equations",
            [
              "Use like bases to solve exponential equations",
              "Use logarithms to solve exponential equations",
              "Use the definition of a logarithm to solve logarithmic equations",
              "Use the one-to-one property of logarithms to solve logarithmic equations",
              "Solve applied problems involving exponential and logarithmic equations",
            ],
          ],
          [
            "6-7-exponential-and-logarithmic-models",
            "Exponential and Logarithmic Models",
            [
              "Model exponential growth and decay",
              "Use Newton's Law of Cooling",
              "Use logistic-growth models",
              "Choose an appropriate model for data",
              "Express an exponential model in base e",
            ],
          ],
          ["6-8-fitting-exponential-models-to-data", "Fitting Exponential Models to Data", ["Build an exponential model from data", "Build a logarithmic model from data", "Build a logistic model from data"]],
        ]),
      },
      {
        n: 7,
        title: "The Unit Circle: Sine and Cosine Functions",
        sections: sections("at", 7, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "7-1-angles",
            "Angles",
            [
              "Draw angles in standard position",
              "Convert between degrees and radians",
              "Find coterminal angles",
              "Find the length of a circular arc",
              "Use linear and angular speed to describe motion on a circular path",
            ],
          ],
          [
            "7-2-right-triangle-trigonometry",
            "Right Triangle Trigonometry",
            [
              "Use right triangles to evaluate trigonometric functions",
              "Find function values for 30° (π/6), 45° (π/4), and 60° (π/3)",
              "Use equal cofunctions of complementary angles",
              "Use the definitions of trigonometric functions of any angle",
              "Use right-triangle trigonometry to solve applied problems",
            ],
          ],
          [
            "7-3-unit-circle",
            "Unit Circle",
            [
              "Find function values for the sine and cosine of 30° (π/6), 45° (π/4), and 60° (π/3)",
              "Identify the domain and range of sine and cosine functions",
              "Find reference angles",
              "Use reference angles to evaluate trigonometric functions",
            ],
          ],
          [
            "7-4-the-other-trigonometric-functions",
            "The Other Trigonometric Functions",
            [
              "Find exact values of the trigonometric functions secant, cosecant, tangent, and cotangent of π/3, π/4, and π/6",
              "Use reference angles to evaluate the trigonometric functions secant, tangent, and cotangent",
              "Use properties of even and odd trigonometric functions",
              "Recognize and use fundamental identities",
              "Evaluate trigonometric functions with a calculator",
            ],
          ],
        ]),
      },
      {
        n: 8,
        title: "Periodic Functions",
        sections: sections("at", 8, `${OS}/algebra-and-trigonometry-2e`, [
          ["8-1-graphs-of-the-sine-and-cosine-functions", "Graphs of the Sine and Cosine Functions", ["Graph variations of y = sin(x) and y = cos(x)", "Use phase shifts of sine and cosine curves"]],
          [
            "8-2-graphs-of-the-other-trigonometric-functions",
            "Graphs of the Other Trigonometric Functions",
            [
              "Analyze the graph of y = tan x",
              "Graph variations of y = tan x",
              "Analyze the graphs of y = sec x and y = csc x",
              "Graph variations of y = sec x and y = csc x",
              "Analyze the graph of y = cot x",
              "Graph variations of y = cot x",
            ],
          ],
          [
            "8-3-inverse-trigonometric-functions",
            "Inverse Trigonometric Functions",
            [
              "Understand and use the inverse sine, cosine, and tangent functions",
              "Find the exact value of expressions involving the inverse sine, cosine, and tangent functions",
              "Use a calculator to evaluate inverse trigonometric functions",
              "Find exact values of composite functions with inverse trigonometric functions",
            ],
          ],
        ]),
      },
      {
        n: 9,
        title: "Trigonometric Identities and Equations",
        sections: sections("at", 9, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "9-1-verifying-trigonometric-identities-and-using-trigonometric-identities-to-simplify-trigonometric-expressions",
            "Verifying Trigonometric Identities and Using Trigonometric Identities to Simplify Trigonometric Expressions",
            ["Verify the fundamental trigonometric identities", "Simplify trigonometric expressions using algebra and the identities"],
          ],
          [
            "9-2-sum-and-difference-identities",
            "Sum and Difference Identities",
            [
              "Use sum and difference formulas for cosine",
              "Use sum and difference formulas for sine",
              "Use sum and difference formulas for tangent",
              "Use sum and difference formulas for cofunctions",
              "Use sum and difference formulas to verify identities",
            ],
          ],
          [
            "9-3-double-angle-half-angle-and-reduction-formulas",
            "Double-Angle, Half-Angle, and Reduction Formulas",
            [
              "Use double-angle formulas to find exact values",
              "Use double-angle formulas to verify identities",
              "Use reduction formulas to simplify an expression",
              "Use half-angle formulas to find exact values",
            ],
          ],
          ["9-4-sum-to-product-and-product-to-sum-formulas", "Sum-to-Product and Product-to-Sum Formulas", ["Express products as sums", "Express sums as products"]],
          [
            "9-5-solving-trigonometric-equations",
            "Solving Trigonometric Equations",
            [
              "Solve linear trigonometric equations in sine and cosine",
              "Solve equations involving a single trigonometric function",
              "Solve trigonometric equations using a calculator",
              "Solve trigonometric equations that are quadratic in form",
              "Solve trigonometric equations using fundamental identities",
              "Solve trigonometric equations with multiple angles",
              "Solve right triangle problems",
            ],
          ],
        ]),
      },
      {
        n: 10,
        title: "Further Applications of Trigonometry",
        sections: sections("at", 10, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "10-1-non-right-triangles-law-of-sines",
            "Non-right Triangles: Law of Sines",
            ["Use the Law of Sines to solve oblique triangles", "Find the area of an oblique triangle using the sine function", "Solve applied problems using the Law of Sines"],
          ],
          [
            "10-2-non-right-triangles-law-of-cosines",
            "Non-right Triangles: Law of Cosines",
            ["Use the Law of Cosines to solve oblique triangles", "Solve applied problems using the Law of Cosines", "Use Heron's formula to find the area of a triangle"],
          ],
          [
            "10-3-polar-coordinates",
            "Polar Coordinates",
            [
              "Plot points using polar coordinates",
              "Convert from polar coordinates to rectangular coordinates",
              "Convert from rectangular coordinates to polar coordinates",
              "Transform equations between polar and rectangular forms",
              "Identify and graph polar equations by converting to rectangular equations",
            ],
          ],
          ["10-4-polar-coordinates-graphs", "Polar Coordinates: Graphs", ["Test polar equations for symmetry", "Graph polar equations by plotting points"]],
          [
            "10-5-polar-form-of-complex-numbers",
            "Polar Form of Complex Numbers",
            [
              "Plot complex numbers in the complex plane",
              "Find the absolute value of a complex number",
              "Write complex numbers in polar form",
              "Convert a complex number from polar to rectangular form",
              "Find products of complex numbers in polar form",
              "Find quotients of complex numbers in polar form",
              "Find powers of complex numbers in polar form",
              "Find roots of complex numbers in polar form",
            ],
          ],
          [
            "10-6-parametric-equations",
            "Parametric Equations",
            [
              "Parameterize a curve",
              "Eliminate the parameter",
              "Find a rectangular equation for a curve defined parametrically",
              "Find parametric equations for curves defined by rectangular equations",
            ],
          ],
          ["10-7-parametric-equations-graphs", "Parametric Equations: Graphs", ["Graph plane curves described by parametric equations by plotting points", "Graph parametric equations"]],
          [
            "10-8-vectors",
            "Vectors",
            [
              "View vectors geometrically",
              "Find magnitude and direction",
              "Perform vector addition and scalar multiplication",
              "Find the component form of a vector",
              "Find the unit vector in the direction of v",
              "Perform operations with vectors in terms of i and j",
              "Find the dot product of two vectors",
            ],
          ],
        ]),
      },
      {
        n: 11,
        title: "Systems of Equations and Inequalities",
        sections: sections("at", 11, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "11-1-systems-of-linear-equations-two-variables",
            "Systems of Linear Equations: Two Variables",
            [
              "Solve systems of equations by graphing",
              "Solve systems of equations by substitution",
              "Solve systems of equations by addition",
              "Identify inconsistent systems of equations containing two variables",
              "Express the solution of a system of dependent equations containing two variables",
            ],
          ],
          [
            "11-2-systems-of-linear-equations-three-variables",
            "Systems of Linear Equations: Three Variables",
            [
              "Solve systems of three equations in three variables",
              "Identify inconsistent systems of equations containing three variables",
              "Express the solution of a system of dependent equations containing three variables",
            ],
          ],
          [
            "11-3-systems-of-nonlinear-equations-and-inequalities-two-variables",
            "Systems of Nonlinear Equations and Inequalities: Two Variables",
            [
              "Solve a system of nonlinear equations using substitution",
              "Solve a system of nonlinear equations using elimination",
              "Graph a nonlinear inequality",
              "Graph a system of nonlinear inequalities",
            ],
          ],
          [
            "11-4-partial-fractions",
            "Partial Fractions",
            [
              "Decompose P(x)/Q(x), where Q(x) has only nonrepeated linear factors",
              "Decompose P(x)/Q(x), where Q(x) has repeated linear factors",
              "Decompose P(x)/Q(x), where Q(x) has a nonrepeated irreducible quadratic factor",
              "Decompose P(x)/Q(x), where Q(x) has a repeated irreducible quadratic factor",
            ],
          ],
          [
            "11-5-matrices-and-matrix-operations",
            "Matrices and Matrix Operations",
            ["Find the sum and difference of two matrices", "Find scalar multiples of a matrix", "Find the product of two matrices"],
          ],
          [
            "11-6-solving-systems-with-gaussian-elimination",
            "Solving Systems with Gaussian Elimination",
            [
              "Write the augmented matrix of a system of equations",
              "Write the system of equations from an augmented matrix",
              "Perform row operations on a matrix",
              "Solve a system of linear equations using matrices",
            ],
          ],
          ["11-7-solving-systems-with-inverses", "Solving Systems with Inverses", ["Find the inverse of a matrix", "Solve a system of linear equations using an inverse matrix"]],
          [
            "11-8-solving-systems-with-cramers-rule",
            "Solving Systems with Cramer's Rule",
            [
              "Evaluate 2 × 2 determinants",
              "Use Cramer's Rule to solve a system of equations in two variables",
              "Evaluate 3 × 3 determinants",
              "Use Cramer's Rule to solve a system of three equations in three variables",
              "Know the properties of determinants",
            ],
          ],
        ]),
      },
      {
        n: 12,
        title: "Analytic Geometry",
        sections: sections("at", 12, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "12-1-the-ellipse",
            "The Ellipse",
            ["Write equations of ellipses in standard form", "Graph ellipses centered at the origin", "Graph ellipses not centered at the origin", "Solve applied problems involving ellipses"],
          ],
          [
            "12-2-the-hyperbola",
            "The Hyperbola",
            [
              "Locate a hyperbola's vertices and foci",
              "Write equations of hyperbolas in standard form",
              "Graph hyperbolas centered at the origin",
              "Graph hyperbolas not centered at the origin",
              "Solve applied problems involving hyperbolas",
            ],
          ],
          [
            "12-3-the-parabola",
            "The Parabola",
            ["Graph parabolas with vertices at the origin", "Write equations of parabolas in standard form", "Graph parabolas with vertices not at the origin", "Solve applied problems involving parabolas"],
          ],
          [
            "12-4-rotation-of-axes",
            "Rotation of Axes",
            [
              "Identify nondegenerate conic sections given their general form equations",
              "Use rotation of axes formulas",
              "Write equations of rotated conics in standard form",
              "Identify conics without rotating axes",
            ],
          ],
          [
            "12-5-conic-sections-in-polar-coordinates",
            "Conic Sections in Polar Coordinates",
            ["Identify a conic in polar form", "Graph the polar equations of conics", "Define conics in terms of a focus and a directrix"],
          ],
        ]),
      },
      {
        n: 13,
        title: "Sequences, Probability, and Counting Theory",
        sections: sections("at", 13, `${OS}/algebra-and-trigonometry-2e`, [
          [
            "13-1-sequences-and-their-notations",
            "Sequences and Their Notations",
            ["Write the terms of a sequence defined by an explicit formula", "Write the terms of a sequence defined by a recursive formula", "Use factorial notation"],
          ],
          [
            "13-2-arithmetic-sequences",
            "Arithmetic Sequences",
            [
              "Find the common difference for an arithmetic sequence",
              "Write terms of an arithmetic sequence",
              "Use a recursive formula for an arithmetic sequence",
              "Use an explicit formula for an arithmetic sequence",
            ],
          ],
          [
            "13-3-geometric-sequences",
            "Geometric Sequences",
            [
              "Find the common ratio for a geometric sequence",
              "List the terms of a geometric sequence",
              "Use a recursive formula for a geometric sequence",
              "Use an explicit formula for a geometric sequence",
            ],
          ],
          [
            "13-4-series-and-their-notations",
            "Series and Their Notations",
            [
              "Use summation notation",
              "Use the formula for the sum of the first n terms of an arithmetic series",
              "Use the formula for the sum of the first n terms of a geometric series",
              "Use the formula for the sum of an infinite geometric series",
              "Solve annuity problems",
            ],
          ],
          [
            "13-5-counting-principles",
            "Counting Principles",
            [
              "Solve counting problems using the Addition Principle",
              "Solve counting problems using the Multiplication Principle",
              "Solve counting problems using permutations involving n distinct objects",
              "Solve counting problems using combinations",
              "Find the number of subsets of a given set",
              "Solve counting problems using permutations involving n non-distinct objects",
            ],
          ],
          ["13-6-binomial-theorem", "Binomial Theorem", ["Apply the Binomial Theorem"]],
          [
            "13-7-probability",
            "Probability",
            [
              "Construct probability models",
              "Compute probabilities of equally likely outcomes",
              "Compute probabilities of the union of two events",
              "Use the complement rule to find probabilities",
              "Compute probability using counting theory",
            ],
          ],
        ]),
      },
    ],
  },
  {
    id: "calc1",
    code: "CA1",
    title: "Calculus Volume 1",
    authors: "Gilbert Strang, Edwin Herman et al.",
    publisher: "OpenStax",
    url: `${OS}/calculus-volume-1`,
    licence: NC_SA,
    part: "foundations",
    chapters: [
      {
        n: 1,
        title: "Functions and Graphs",
        sections: sections(
          "calc1",
          1,
          `${OS}/calculus-volume-1`,
          [
            [
              "1-1-review-of-functions",
              "Review of Functions",
              [
                "Use functional notation to evaluate a function",
                "Determine the domain and range of a function",
                "Draw the graph of a function",
                "Find the zeros of a function",
                "Recognize a function from a table of values",
                "Make new functions from two or more given functions",
                "Describe the symmetry properties of a function",
              ],
            ],
            [
              "1-2-basic-classes-of-functions",
              "Basic Classes of Functions",
              [
                "Calculate the slope of a linear function and interpret its meaning",
                "Recognize the degree of a polynomial",
                "Find the roots of a quadratic polynomial",
                "Describe the graphs of basic odd and even polynomial functions",
                "Identify a rational function",
                "Describe the graphs of power and root functions",
                "Explain the difference between algebraic and transcendental functions",
                "Graph a piecewise-defined function",
                "Sketch the graph of a function that has been shifted, stretched, or reflected from its initial graph position",
              ],
            ],
            [
              "1-3-trigonometric-functions",
              "Trigonometric Functions",
              [
                "Convert angle measures between degrees and radians",
                "Recognize the triangular and circular definitions of the basic trigonometric functions",
                "Write the basic trigonometric identities",
                "Identify the graphs and periods of the trigonometric functions",
                "Describe the shift of a sine or cosine graph from the equation of the function",
              ],
            ],
            [
              "1-4-inverse-functions",
              "Inverse Functions",
              [
                "Determine the conditions for when a function has an inverse",
                "Use the horizontal line test to recognize when a function is one-to-one",
                "Find the inverse of a given function",
                "Draw the graph of an inverse function",
                "Evaluate inverse trigonometric functions",
              ],
            ],
            [
              "1-5-exponential-and-logarithmic-functions",
              "Exponential and Logarithmic Functions",
              [
                "Identify the form of an exponential function",
                "Explain the difference between the graphs of xᵇ and bˣ",
                "Recognize the significance of the number e",
                "Identify the form of a logarithmic function",
                "Explain the relationship between exponential and logarithmic functions",
                "Describe how to calculate a logarithm to a different base",
                "Identify the hyperbolic functions, their graphs, and basic identities",
              ],
            ],
          ],
          "CA1",
        ),
      },
      {
        n: 2,
        title: "Limits",
        sections: sections(
          "calc1",
          2,
          `${OS}/calculus-volume-1`,
          [
            [
              "2-1-a-preview-of-calculus",
              "A Preview of Calculus",
              [
                "Describe the tangent problem and how it led to the idea of a derivative",
                "Explain how the idea of a limit is involved in solving the tangent problem",
                "Recognize a tangent to a curve at a point as the limit of secant lines",
                "Identify instantaneous velocity as the limit of average velocity over a small time interval",
                "Describe the area problem and how it was solved by the integral",
                "Explain how the idea of a limit is involved in solving the area problem",
                "Recognize how the ideas of limit, derivative, and integral led to the studies of infinite series and multivariable calculus",
              ],
            ],
            [
              "2-2-the-limit-of-a-function",
              "The Limit of a Function",
              [
                "Using correct notation, describe the limit of a function",
                "Use a table of values to estimate the limit of a function or to identify when the limit does not exist",
                "Use a graph to estimate the limit of a function or to identify when the limit does not exist",
                "Define one-sided limits and provide examples",
                "Explain the relationship between one-sided and two-sided limits",
                "Using correct notation, describe an infinite limit",
                "Define a vertical asymptote",
              ],
            ],
            [
              "2-3-the-limit-laws",
              "The Limit Laws",
              [
                "Recognize the basic limit laws",
                "Use the limit laws to evaluate the limit of a function",
                "Evaluate the limit of a function by factoring",
                "Use the limit laws to evaluate the limit of a polynomial or rational function",
                "Evaluate the limit of a function by factoring or by using conjugates",
                "Evaluate the limit of a function by using the squeeze theorem",
              ],
            ],
            [
              "2-4-continuity",
              "Continuity",
              [
                "Explain the three conditions for continuity at a point",
                "Describe three kinds of discontinuities",
                "Define continuity on an interval",
                "State the theorem for limits of composite functions",
                "Provide an example of the intermediate value theorem",
              ],
            ],
            [
              "2-5-the-precise-definition-of-a-limit",
              "The Precise Definition of a Limit",
              [
                "Describe the epsilon-delta definition of a limit",
                "Apply the epsilon-delta definition to find the limit of a function",
                "Describe the epsilon-delta definitions of one-sided limits and infinite limits",
                "Use the epsilon-delta definition to prove the limit laws",
              ],
            ],
          ],
          "CA1",
        ),
      },
      {
        n: 3,
        title: "Derivatives",
        sections: sections(
          "calc1",
          3,
          `${OS}/calculus-volume-1`,
          [
            [
              "3-1-defining-the-derivative",
              "Defining the Derivative",
              [
                "Recognize the meaning of the tangent to a curve at a point",
                "Calculate the slope of a tangent line",
                "Identify the derivative as the limit of a difference quotient",
                "Calculate the derivative of a given function at a point",
                "Describe the velocity as a rate of change",
                "Explain the difference between average velocity and instantaneous velocity",
                "Estimate the derivative from a table of values",
              ],
            ],
            [
              "3-2-the-derivative-as-a-function",
              "The Derivative as a Function",
              [
                "Define the derivative function of a given function",
                "Graph a derivative function from the graph of a given function",
                "State the connection between derivatives and continuity",
                "Describe three conditions for when a function does not have a derivative",
                "Explain the meaning of a higher-order derivative",
              ],
            ],
            [
              "3-3-differentiation-rules",
              "Differentiation Rules",
              [
                "State the constant, constant multiple, and power rules",
                "Apply the sum and difference rules to combine derivatives",
                "Use the product rule for finding the derivative of a product of functions",
                "Use the quotient rule for finding the derivative of a quotient of functions",
                "Extend the power rule to functions with negative exponents",
                "Combine the differentiation rules to find the derivative of a polynomial or rational function",
              ],
            ],
            [
              "3-4-derivatives-as-rates-of-change",
              "Derivatives as Rates of Change",
              [
                "Determine a new value of a quantity from the old value and the amount of change",
                "Calculate the average rate of change and explain how it differs from the instantaneous rate of change",
                "Apply rates of change to displacement, velocity, and acceleration of an object moving along a straight line",
                "Predict the future population from the present value and the population growth rate",
                "Use derivatives to calculate marginal cost and revenue in a business situation",
              ],
            ],
            [
              "3-5-derivatives-of-trigonometric-functions",
              "Derivatives of Trigonometric Functions",
              ["Find the derivatives of the sine and cosine function", "Find the derivatives of the standard trigonometric functions", "Calculate the higher-order derivatives of the sine and cosine"],
            ],
            [
              "3-6-the-chain-rule",
              "The Chain Rule",
              [
                "State the chain rule for the composition of two functions",
                "Apply the chain rule together with the power rule",
                "Apply the chain rule and the product/quotient rules correctly in combination when both are necessary",
                "Recognize the chain rule for a composition of three or more functions",
                "Describe the proof of the chain rule",
              ],
            ],
            [
              "3-7-derivatives-of-inverse-functions",
              "Derivatives of Inverse Functions",
              ["Calculate the derivative of an inverse function", "Recognize the derivatives of the standard inverse trigonometric functions"],
            ],
            [
              "3-8-implicit-differentiation",
              "Implicit Differentiation",
              ["Find the derivative of a complicated function by using implicit differentiation", "Use implicit differentiation to determine the equation of a tangent line"],
            ],
            [
              "3-9-derivatives-of-exponential-and-logarithmic-functions",
              "Derivatives of Exponential and Logarithmic Functions",
              ["Find the derivative of exponential functions", "Find the derivative of logarithmic functions", "Use logarithmic differentiation to determine the derivative of a function"],
            ],
          ],
          "CA1",
        ),
      },
      {
        n: 4,
        title: "Applications of Derivatives",
        sections: sections(
          "calc1",
          4,
          `${OS}/calculus-volume-1`,
          [
            [
              "4-1-related-rates",
              "Related Rates",
              [
                "Express changing quantities in terms of derivatives",
                "Find relationships among the derivatives in a given problem",
                "Use the chain rule to find the rate of change of one quantity that depends on the rate of change of other quantities",
              ],
            ],
            [
              "4-2-linear-approximations-and-differentials",
              "Linear Approximations and Differentials",
              [
                "Describe the linear approximation to a function at a point",
                "Write the linearization of a given function",
                "Draw a graph that illustrates the use of differentials to approximate the change in a quantity",
                "Calculate the relative error and percentage error in using a differential approximation",
              ],
            ],
            [
              "4-3-maxima-and-minima",
              "Maxima and Minima",
              [
                "Define absolute extrema",
                "Define local extrema",
                "Explain how to find the critical points of a function over a closed interval",
                "Describe how to use critical points to locate absolute extrema over a closed interval",
              ],
            ],
            [
              "4-4-the-mean-value-theorem",
              "The Mean Value Theorem",
              ["Explain the meaning of Rolle's theorem", "Describe the significance of the Mean Value Theorem", "State three important consequences of the Mean Value Theorem"],
            ],
            [
              "4-5-derivatives-and-the-shape-of-a-graph",
              "Derivatives and the Shape of a Graph",
              [
                "Explain how the sign of the first derivative affects the shape of a function's graph",
                "State the first derivative test for critical points",
                "Use concavity and inflection points to explain how the sign of the second derivative affects the shape of a function's graph",
                "Explain the concavity test for a function over an open interval",
                "Explain the relationship between a function and its first and second derivatives",
                "State the second derivative test for local extrema",
              ],
            ],
            [
              "4-6-limits-at-infinity-and-asymptotes",
              "Limits at Infinity and Asymptotes",
              [
                "Calculate the limit of a function as x increases or decreases without bound",
                "Recognize a horizontal asymptote on the graph of a function",
                "Estimate the end behavior of a function as x increases or decreases without bound",
                "Recognize an oblique asymptote on the graph of a function",
                "Analyze a function and its derivatives to draw its graph",
              ],
            ],
            ["4-7-applied-optimization-problems", "Applied Optimization Problems", ["Set up and solve optimization problems in several applied fields"]],
            [
              "4-8-lhopitals-rule",
              "L'Hôpital's Rule",
              [
                "Recognize when to apply L'Hôpital's rule",
                "Identify indeterminate forms produced by quotients, products, subtractions, and powers, and apply L'Hôpital's rule in each case",
                "Describe the relative growth rates of functions",
              ],
            ],
            [
              "4-9-newtons-method",
              "Newton's Method",
              ["Describe the steps of Newton's method", "Explain what an iterative process means", "Recognize when Newton's method does not work", "Apply iterative processes to various situations"],
            ],
            [
              "4-10-antiderivatives",
              "Antiderivatives",
              [
                "Find the general antiderivative of a given function",
                "Explain the terms and notation used for an indefinite integral",
                "State the power rule for integrals",
                "Use antidifferentiation to solve simple initial-value problems",
              ],
            ],
          ],
          "CA1",
        ),
      },
      {
        n: 5,
        title: "Integration",
        sections: sections(
          "calc1",
          5,
          `${OS}/calculus-volume-1`,
          [
            [
              "5-1-approximating-areas",
              "Approximating Areas",
              [
                "Use sigma (summation) notation to calculate sums and powers of integers",
                "Use the sum of rectangular areas to approximate the area under a curve",
                "Use Riemann sums to approximate area",
              ],
            ],
            [
              "5-2-the-definite-integral",
              "The Definite Integral",
              [
                "State the definition of the definite integral",
                "Explain the terms integrand, limits of integration, and variable of integration",
                "Explain when a function is integrable",
                "Describe the relationship between the definite integral and net area",
                "Use geometry and the properties of definite integrals to evaluate them",
                "Calculate the average value of a function",
              ],
            ],
            [
              "5-3-the-fundamental-theorem-of-calculus",
              "The Fundamental Theorem of Calculus",
              [
                "Describe the meaning of the Mean Value Theorem for Integrals",
                "State the meaning of the Fundamental Theorem of Calculus, Part 1",
                "Use the Fundamental Theorem of Calculus, Part 1, to evaluate derivatives of integrals",
                "State the meaning of the Fundamental Theorem of Calculus, Part 2",
                "Use the Fundamental Theorem of Calculus, Part 2, to evaluate definite integrals",
                "Explain the relationship between differentiation and integration",
              ],
            ],
            [
              "5-4-integration-formulas-and-the-net-change-theorem",
              "Integration Formulas and the Net Change Theorem",
              [
                "Apply the basic integration formulas",
                "Explain the significance of the net change theorem",
                "Use the net change theorem to solve applied problems",
                "Apply the integrals of odd and even functions",
              ],
            ],
            ["5-5-substitution", "Substitution", ["Use substitution to evaluate indefinite integrals", "Use substitution to evaluate definite integrals"]],
            [
              "5-6-integrals-involving-exponential-and-logarithmic-functions",
              "Integrals Involving Exponential and Logarithmic Functions",
              ["Integrate functions involving exponential functions", "Integrate functions involving logarithmic functions"],
            ],
            [
              "5-7-integrals-resulting-in-inverse-trigonometric-functions",
              "Integrals Resulting in Inverse Trigonometric Functions",
              ["Integrate functions resulting in inverse trigonometric functions"],
            ],
          ],
          "CA1",
        ),
      },
      {
        n: 6,
        title: "Applications of Integration",
        sections: sections(
          "calc1",
          6,
          `${OS}/calculus-volume-1`,
          [
            [
              "6-1-areas-between-curves",
              "Areas between Curves",
              [
                "Determine the area of a region between two curves by integrating with respect to the independent variable",
                "Find the area of a compound region",
                "Determine the area of a region between two curves by integrating with respect to the dependent variable",
              ],
            ],
            [
              "6-2-determining-volumes-by-slicing",
              "Determining Volumes by Slicing",
              [
                "Determine the volume of a solid by integrating a cross-section (the slicing method)",
                "Find the volume of a solid of revolution using the disk method",
                "Find the volume of a solid of revolution with a cavity using the washer method",
              ],
            ],
            [
              "6-3-volumes-of-revolution-cylindrical-shells",
              "Volumes of Revolution: Cylindrical Shells",
              ["Calculate the volume of a solid of revolution by using the method of cylindrical shells", "Compare the different methods for calculating a volume of revolution"],
            ],
            [
              "6-4-arc-length-of-a-curve-and-surface-area",
              "Arc Length of a Curve and Surface Area",
              ["Determine the length of a curve, y = f(x), between two points", "Determine the length of a curve, x = g(y), between two points", "Find the surface area of a solid of revolution"],
            ],
            [
              "6-5-physical-applications",
              "Physical Applications",
              [
                "Determine the mass of a one-dimensional object from its linear density function",
                "Determine the mass of a two-dimensional circular object from its radial density function",
                "Calculate the work done by a variable force acting along a line",
                "Calculate the work done in pumping a liquid from one height to another",
                "Find the hydrostatic force against a submerged vertical plate",
              ],
            ],
            [
              "6-6-moments-and-centers-of-mass",
              "Moments and Centers of Mass",
              [
                "Find the center of mass of objects distributed along a line",
                "Locate the center of mass of a thin plate",
                "Use symmetry to help locate the centroid of a thin plate",
                "Apply the theorem of Pappus for volume",
              ],
            ],
            [
              "6-7-integrals-exponential-functions-and-logarithms",
              "Integrals, Exponential Functions, and Logarithms",
              [
                "Write the definition of the natural logarithm as an integral",
                "Recognize the derivative of the natural logarithm",
                "Integrate functions involving the natural logarithmic function",
                "Define the number e through an integral",
                "Recognize the derivative and integral of the exponential function",
                "Prove properties of logarithms and exponential functions using integrals",
                "Express general logarithmic and exponential functions in terms of natural logarithms and exponentials",
              ],
            ],
            [
              "6-8-exponential-growth-and-decay",
              "Exponential Growth and Decay",
              [
                "Use the exponential growth model in applications, including population growth and compound interest",
                "Explain the concept of doubling time",
                "Use the exponential decay model in applications, including radioactive decay and Newton's law of cooling",
                "Explain the concept of half-life",
              ],
            ],
            [
              "6-9-calculus-of-the-hyperbolic-functions",
              "Calculus of the Hyperbolic Functions",
              [
                "Apply the formulas for derivatives and integrals of the hyperbolic functions",
                "Apply the formulas for the derivatives of the inverse hyperbolic functions and their associated integrals",
                "Describe the common applied conditions of a catenary curve",
              ],
            ],
          ],
          "CA1",
        ),
      },
    ],
  },
  {
    id: "calc2",
    code: "CA2",
    title: "Calculus Volume 2",
    authors: "Gilbert Strang, Edwin Herman et al.",
    publisher: "OpenStax",
    url: `${OS}/calculus-volume-2`,
    licence: NC_SA,
    part: "foundations",
    chapters: [
      { n: 1, title: "Integration", sameAs: "CA1 ch. 5" },
      { n: 2, title: "Applications of Integration", sameAs: "CA1 ch. 6" },
      {
        n: 3,
        title: "Techniques of Integration",
        sections: sections(
          "calc2",
          3,
          `${OS}/calculus-volume-2`,
          [
            [
              "3-1-integration-by-parts",
              "Integration by Parts",
              ["Recognize when to use integration by parts", "Use the integration-by-parts formula to solve integration problems", "Use the integration-by-parts formula for definite integrals"],
            ],
            [
              "3-2-trigonometric-integrals",
              "Trigonometric Integrals",
              [
                "Solve integration problems involving products and powers of sin x and cos x",
                "Solve integration problems involving products and powers of tan x and sec x",
                "Use reduction formulas to solve trigonometric integrals",
              ],
            ],
            ["3-3-trigonometric-substitution", "Trigonometric Substitution", ["Solve integration problems involving the square root of a sum or difference of two squares"]],
            [
              "3-4-partial-fractions",
              "Partial Fractions",
              [
                "Integrate a rational function using the method of partial fractions",
                "Recognize simple linear factors in a rational function",
                "Recognize repeated linear factors in a rational function",
                "Recognize quadratic factors in a rational function",
              ],
            ],
            [
              "3-5-other-strategies-for-integration",
              "Other Strategies for Integration",
              ["Use a table of integrals to solve integration problems", "Use a computer algebra system (CAS) to solve integration problems"],
            ],
            [
              "3-6-numerical-integration",
              "Numerical Integration",
              [
                "Approximate the value of a definite integral by using the midpoint and trapezoidal rules",
                "Determine the absolute and relative error in using a numerical integration technique",
                "Estimate the absolute and relative error using an error-bound formula",
                "Recognize when the midpoint and trapezoidal rules over- or underestimate the true value of an integral",
                "Use Simpson's rule to approximate the value of a definite integral to a given accuracy",
              ],
            ],
            [
              "3-7-improper-integrals",
              "Improper Integrals",
              [
                "Evaluate an integral over an infinite interval",
                "Evaluate an integral over a closed interval with an infinite discontinuity within the interval",
                "Use the comparison theorem to determine whether a definite integral is convergent",
              ],
            ],
          ],
          "CA2",
        ),
      },
      {
        n: 4,
        title: "Introduction to Differential Equations",
        sections: sections(
          "calc2",
          4,
          `${OS}/calculus-volume-2`,
          [
            [
              "4-1-basics-of-differential-equations",
              "Basics of Differential Equations",
              [
                "Identify the order of a differential equation",
                "Explain what is meant by a solution to a differential equation",
                "Distinguish between the general solution and a particular solution of a differential equation",
                "Identify an initial-value problem",
                "Identify whether a given function is a solution to a differential equation or an initial-value problem",
              ],
            ],
            [
              "4-2-direction-fields-and-numerical-methods",
              "Direction Fields and Numerical Methods",
              [
                "Draw the direction field for a given first-order differential equation",
                "Use a direction field to draw a solution curve of a first-order differential equation",
                "Use Euler's Method to approximate the solution to a first-order differential equation",
              ],
            ],
            ["4-3-separable-equations", "Separable Equations", ["Use separation of variables to solve a differential equation", "Solve applications using separation of variables"]],
            [
              "4-4-the-logistic-equation",
              "The Logistic Equation",
              [
                "Describe the concept of environmental carrying capacity in the logistic model of population growth",
                "Draw a direction field for a logistic equation and interpret the solution curves",
                "Solve a logistic equation and interpret the results",
              ],
            ],
            [
              "4-5-first-order-linear-equations",
              "First-order Linear Equations",
              [
                "Write a first-order linear differential equation in standard form",
                "Find an integrating factor and use it to solve a first-order linear differential equation",
                "Solve applied problems involving first-order linear differential equations",
              ],
            ],
          ],
          "CA2",
        ),
      },
      {
        n: 5,
        title: "Sequences and Series",
        sections: sections(
          "calc2",
          5,
          `${OS}/calculus-volume-2`,
          [
            [
              "5-1-sequences",
              "Sequences",
              ["Find the formula for the general term of a sequence", "Calculate the limit of a sequence if it exists", "Determine the convergence or divergence of a given sequence"],
            ],
            ["5-2-infinite-series", "Infinite Series", ["Explain the meaning of the sum of an infinite series", "Calculate the sum of a geometric series", "Evaluate a telescoping series"]],
            [
              "5-3-the-divergence-and-integral-tests",
              "The Divergence and Integral Tests",
              [
                "Use the divergence test to demonstrate that a series diverges",
                "Use the integral test to determine the convergence of a series",
                "Estimate the value of a series by finding bounds on its remainder term",
              ],
            ],
            ["5-4-comparison-tests", "Comparison Tests", ["Use the comparison test to test a series for convergence", "Use the limit comparison test to determine convergence of a series"]],
            [
              "5-5-alternating-series",
              "Alternating Series",
              [
                "Use the alternating series test to test an alternating series for convergence",
                "Estimate the sum of an alternating series",
                "Explain the meaning of absolute convergence and conditional convergence",
              ],
            ],
            [
              "5-6-ratio-and-root-tests",
              "Ratio and Root Tests",
              [
                "Use the ratio test to determine absolute convergence of a series",
                "Use the root test to determine absolute convergence of a series",
                "Describe a strategy for testing the convergence of a given series",
              ],
            ],
          ],
          "CA2",
        ),
      },
      ...chapters(["Power Series", "Parametric Equations and Polar Coordinates"]).map((c) => ({
        ...c,
        n: c.n + 5,
      })),
    ],
  },
  {
    id: "calc3",
    code: "CA3",
    title: "Calculus Volume 3",
    authors: "Gilbert Strang, Edwin Herman et al.",
    publisher: "OpenStax",
    url: `${OS}/calculus-volume-3`,
    licence: NC_SA,
    part: "foundations",
    chapters: [
      { n: 1, title: "Parametric Equations and Polar Coordinates", sameAs: "CA2 ch. 7" },
      ...chapters([
        "Vectors in Space",
        "Vector-Valued Functions",
        "Differentiation of Functions of Several Variables",
        "Multiple Integration",
        "Vector Calculus",
        "Second-Order Differential Equations",
      ]).map((c) => ({ ...c, n: c.n + 1 })),
    ],
  },
  {
    id: "stats",
    code: "STA",
    title: "Introductory Statistics 2e",
    authors: "Barbara Illowsky, Susan Dean et al.",
    publisher: "OpenStax",
    url: `${OS}/introductory-statistics-2e`,
    licence: NC_SA,
    part: "foundations",
    chapters: chapters([
      "Sampling and Data",
      "Descriptive Statistics",
      "Probability Topics",
      "Discrete Random Variables",
      "Continuous Random Variables",
      "The Normal Distribution",
      "The Central Limit Theorem",
      "Confidence Intervals",
      "Hypothesis Testing with One Sample",
      "Hypothesis Testing with Two Samples",
      "The Chi-Square Distribution",
      "Linear Regression and Correlation",
      "F Distribution and One-Way ANOVA",
    ]),
  },
  {
    id: "mml",
    code: "MML",
    title: "Mathematics for Machine Learning",
    authors: "Marc Peter Deisenroth, A. Aldo Faisal, Cheng Soon Ong",
    publisher: "Cambridge University Press",
    url: "https://mml-book.github.io/",
    licence: { name: "© the authors; free PDF, structure followed only", url: "https://mml-book.github.io/" },
    part: "ml",
    chapters: chapters([
      "Introduction and Motivation",
      "Linear Algebra",
      "Analytic Geometry",
      "Matrix Decompositions",
      "Vector Calculus",
      "Probability and Distributions",
      "Continuous Optimization",
      "When Models Meet Data",
      "Linear Regression",
      "Dimensionality Reduction with Principal Component Analysis",
      "Density Estimation with Gaussian Mixture Models",
      "Classification with Support Vector Machines",
    ]),
  },
];

/** Written lessons by section id. */
export const LESSONS: Record<string, BookLesson> = { ...AT1, ...AT2, ...AT3, ...AT4, ...AT5, ...AT6, ...AT7, ...AT8, ...AT9, ...AT10, ...AT11, ...AT12, ...AT13, ...CA1_1, ...CA1_2, ...CA1_3, ...CA1_4, ...CA1_5, ...CA1_6, ...CA2_3, ...CA2_4, ...CA2_5 };

export interface SectionRef {
  book: Book;
  chapter: BookChapter;
  section: BookSection;
}

/** Every listed section in reading order. */
export const SECTIONS: SectionRef[] = BOOKS.flatMap((book) =>
  book.chapters.flatMap((chapter) => (chapter.sections ?? []).map((section) => ({ book, chapter, section }))),
);

const byId = new Map(SECTIONS.map((r) => [r.section.id, r]));
export const sectionById = (id: string) => byId.get(id);
export const lessonFor = (id: string): BookLesson | undefined => LESSONS[id];
export const isWrittenSection = (id: string) => Boolean(LESSONS[id]);

export function exercisesOf(id: string): Exercise[] {
  return (LESSONS[id]?.blocks ?? []).filter((b): b is Exercise => b.t === "exercise");
}

export function neighbours(id: string): { prev?: SectionRef; next?: SectionRef } {
  const i = SECTIONS.findIndex((r) => r.section.id === id);
  return { prev: SECTIONS[i - 1], next: SECTIONS[i + 1] };
}

/** "1.3", "at 1.3", "AT1.3" → section. */
export function findSectionByCode(raw: string): SectionRef | undefined {
  const m = raw.trim().toLowerCase().match(/^([a-z]+\d?)?\s*(\d+)\.(\d+)$/);
  if (!m) return undefined;
  const code = m[1];
  return SECTIONS.find(
    (r) => r.section.n === `${m[2]}.${m[3]}` && (!code || r.book.id === code || r.book.code.toLowerCase() === code),
  );
}

export const FIRST_SECTION = SECTIONS[0];
