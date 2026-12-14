/**
 * Algebra and Trigonometry 2e (OpenStax), Chapter 11: Systems of Equations and Inequalities.
 * Sections and learning objectives follow the book; every explanation, picture
 * and exercise here is original to MathematLab (the book is CC BY-NC-SA).
 */
import type { BookLesson } from "../library";

const rowByRow = "entries row by row, e.g. 6, 1, 3, 6";

export const AT11: Record<string, BookLesson> = {
  /* ---------------------------------------------------------------- 11.1 */
  "at-11-1": {
    minutes: 40,
    palette: { one: "sky", two: "amber", sol: "lime" },
    terms: [
      { term: "System of equations", def: "Two or more equations to be satisfied at the same time." },
      { term: "Consistent / inconsistent", def: "Has at least one solution / has none (parallel lines)." },
      { term: "Dependent", def: "The equations describe the same line: infinitely many solutions." },
      { term: "Elimination (addition)", def: "Add multiples of the equations so one variable cancels." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "A theatre sold 50 tickets for `$470`: adults pay `$12` and children `$7`. How many were adults? One equation in two unknowns has endless answers. Two equations, both true at once, usually pin down exactly one.",
      },
      { t: "h", text: "Solving by graphing", obj: 1 },
      {
        t: "p",
        text: "Each linear equation is a line, and a solution of the system is a point on **both** lines: their intersection. Graphing shows the answer and how many there are, but reading exact values off a graph is unreliable.",
      },
      { t: "visual", v: "system-2", caption: "Set the two lines with ax + by = c. Try the parallel and same-line buttons." },
      {
        t: "notice",
        items: [
          "{{=eq1}} and {{=eq2}}: {{=kind}}, at {{=sol}}.",
          "Press **make parallel**: same slope, different intercept. The lines never meet, so the system is inconsistent.",
          "Press **make the same line**: every point is a solution. The second equation is just the first one doubled.",
        ],
      },
      {
        t: "exercise",
        id: "at111-e1",
        obj: 1,
        q: "Where do `y = x + 1` and `y = −x + 5` intersect?",
        answer: { kind: "vector", values: [2, 3] },
        format: "e.g. (2, 3)",
        solution: "`x + 1 = −x + 5` gives `x = 2`, `y = 3`.",
      },
      { t: "h", text: "Substitution", obj: 2 },
      {
        t: "p",
        text: "Solve one equation for one variable and substitute into the other, leaving one equation in one unknown. Best when a variable already stands alone, as in `y = 2x − 1`.",
      },
      {
        t: "exercise",
        id: "at111-e2",
        obj: 2,
        q: "Solve: `y = 2x − 1` and `3x + y = 9`.",
        answer: { kind: "vector", values: [2, 3] },
        solution: "`3x + 2x − 1 = 9` gives `x = 2`; `y = 3`.",
      },
      { t: "h", text: "Addition (elimination)", obj: 3 },
      {
        t: "p",
        text: "Multiply the equations so one variable has opposite coefficients, then add: that variable cancels. Best when no variable is isolated.",
      },
      {
        t: "exercise",
        id: "at111-e3",
        obj: 3,
        q: "Solve: `2x + 3y = 12` and `4x − 3y = 6`.",
        answer: { kind: "vector", values: [3, 2] },
        solution: "Add: `6x = 18`, so `x = 3`; then `3y = 6`, so `y = 2`.",
      },
      {
        t: "exercise",
        id: "at111-e4",
        obj: 3,
        q: "The theatre: 50 tickets, `$470`, adults `$12`, children `$7`. How many adult tickets?",
        answer: { kind: "number", value: 24 },
        solution: "`a + c = 50` and `12a + 7c = 470`. Substitute `c = 50 − a`: `5a + 350 = 470`, so `a = 24`.",
      },
      { t: "h", text: "Inconsistent systems", obj: 4 },
      {
        t: "predict",
        id: "at111-false",
        q: "Eliminating x from a system leaves `0 = 4`. What does that mean?",
        options: ["x = 0", "Infinitely many solutions", "No solution: the lines are parallel", "You made an error"],
        answer: 2,
        explain: "Both variables vanished and left a false statement: no point satisfies both equations.",
      },
      {
        t: "exercise",
        id: "at111-e5",
        obj: 4,
        q: "`x + 2y = 4` and `2x + 4y = 10`. How many solutions?",
        answer: { kind: "choice", options: ["One", "None", "Infinitely many"], correct: 1 },
        solution: "Double the first: `2x + 4y = 8 ≠ 10`. Parallel lines: no solution.",
      },
      { t: "h", text: "Dependent systems", obj: 5 },
      {
        t: "p",
        text: "If elimination leaves `0 = 0`, the equations are the same line. Express the solution in terms of one variable: all points `(x, 2x − 3)`, for example.",
      },
      {
        t: "exercise",
        id: "at111-e6",
        obj: 5,
        q: "`2x − y = 3` and `4x − 2y = 6` are dependent. Write the solutions as `(x, y(x))`. Give `y(x)`.",
        answer: { kind: "expression", expr: "2x - 3", variables: ["x"] },
        solution: "Both say `y = 2x − 3`: the solutions are `(x, 2x − 3)` for every x.",
      },
      {
        t: "life",
        items: [
          { title: "Business", text: "Break-even and mixture problems (two products, two constraints) are 2 × 2 systems." },
          { title: "Chemistry", text: "Balancing equations and mixing solutions to a target concentration both set up linear systems." },
          { title: "Machine learning", text: "Fitting a line exactly through two points is solving a 2 × 2 system for slope and intercept." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.2 */
  "at-11-2": {
    minutes: 40,
    palette: { pivot: "lime", row: "amber", result: "sky" },
    terms: [
      { term: "Linear equation in three variables", def: "ax + by + cz = d: geometrically, a plane." },
      { term: "Solution of a 3 × 3 system", def: "An ordered triple (x, y, z) satisfying all three equations." },
      { term: "Back-substitution", def: "Solve the last (simplest) equation first, then work upward." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Three numbers add to 20. The first is twice the second, and the third is 4 more than the second. With three unknowns you need three facts, and you need a systematic way to untangle them.",
      },
      { t: "h", text: "Solving three equations in three variables", obj: 1 },
      {
        t: "p",
        text: "Eliminate one variable from two different pairs of equations, which leaves a 2 × 2 system. Solve that, then back-substitute. Geometrically, each equation is a plane, and a unique solution is the single point where all three planes meet.",
      },
      { t: "visual", v: "row-reduce", caption: "Step through elimination one row operation at a time." },
      {
        t: "notice",
        items: [
          "For the {{=system}}: step {{=step}} of {{=steps}} is {{=op}}. Outcome: {{=result}}.",
          "Each step changes one row (highlighted). The solutions never change, only how easy they are to read.",
          "Try the inconsistent system: a row ends up as `0 0 0 | 1`, which reads `0 = 1`.",
        ],
      },
      {
        t: "exercise",
        id: "at112-e1",
        obj: 1,
        q: "Solve: `x + y + z = 6`, `2x − y + z = 3`, `x + 2y − z = 2`. Give (x, y, z).",
        answer: { kind: "vector", values: [1, 2, 3] },
        solution: "Add equations 1 and 3: `2x + 3y = 8`. Add 2 and 3: `3x + y = 5`. Solve these: `x = 1`, `y = 2`, then `z = 3`.",
      },
      {
        t: "exercise",
        id: "at112-e2",
        obj: 1,
        q: "Solve: `x + y + z = 2`, `x − y + 2z = 6`, `2x + y − z = −1`.",
        answer: { kind: "vector", values: [1, -1, 2] },
        solution: "Add equations 1 and 3: `3x + 2y = 1`. Double 3 and add 2: `5x + y = 4`. Solve: `x = 1`, `y = −1`, `z = 2`.",
      },
      {
        t: "exercise",
        id: "at112-e3",
        obj: 1,
        q: "Three numbers add to 20; the first is twice the second; the third is 4 more than the second. Give all three.",
        answer: { kind: "vector", values: [8, 4, 8] },
        solution: "`2b + b + (b + 4) = 20`, so `b = 4`, then `a = 8` and `c = 8`.",
      },
      { t: "h", text: "Inconsistent systems in three variables", obj: 2 },
      {
        t: "exercise",
        id: "at112-e4",
        obj: 2,
        q: "`x + y + z = 2`, `2x + 2y + 2z = 5`, `x − y = 0`. How many solutions?",
        answer: { kind: "choice", options: ["One", "None", "Infinitely many"], correct: 1 },
        solution: "The second equation says `x + y + z = 2.5`, contradicting the first: parallel planes, no solution.",
      },
      { t: "h", text: "Dependent systems in three variables", obj: 3 },
      {
        t: "p",
        text: "If one equation is a combination of the others, you effectively have fewer equations than unknowns, and infinitely many solutions (the planes share a line). Express them using one free variable.",
      },
      {
        t: "predict",
        id: "at112-free",
        q: "A system of 3 equations reduces to 2 independent equations in 3 unknowns. The solutions form…",
        options: ["a single point", "a line (one free variable)", "nothing", "all of space"],
        answer: 1,
        explain: "Two planes meeting in a line: one variable can be anything, and the others follow from it.",
      },
      {
        t: "exercise",
        id: "at112-e5",
        obj: 3,
        q: "`x + y + z = 4`, `2x + 2y + 2z = 8`, `x − y = 0`. With x free, the solutions are `(x, x, z(x))`. Give `z(x)`.",
        answer: { kind: "expression", expr: "4 - 2x", variables: ["x"] },
        solution: "`y = x`, so `x + x + z = 4` and `z = 4 − 2x`.",
      },
      {
        t: "life",
        items: [
          { title: "Nutrition", text: "Mixing three foods to hit exact protein, carbohydrate and fat targets is a 3 × 3 system." },
          { title: "Circuits", text: "Kirchhoff's laws turn a circuit with three loops into three equations in three currents." },
          { title: "GPS", text: "A receiver solves a system (with a fourth unknown for clock error) to find where it is." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.3 */
  "at-11-3": {
    minutes: 35,
    palette: { circle: "sky", curve: "amber", sol: "lime" },
    terms: [
      { term: "Nonlinear system", def: "A system where at least one equation is not linear." },
      { term: "Solution region", def: "For a system of inequalities, the set of points satisfying all of them at once." },
      { term: "Dashed vs solid boundary", def: "Dashed for strict (< or >), solid when the boundary is included (≤ or ≥)." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "A circular sprinkler covers everything within 5 m. A straight path runs past it. Where exactly does the path get wet? A line and a circle can meet twice, once (touching), or not at all.",
      },
      { t: "h", text: "Substitution", obj: 1 },
      {
        t: "p",
        text: "Solve the simpler equation (often the line) for one variable and substitute into the other. The result is usually a quadratic, so expect up to two solutions. Then find the matching value of the other variable for each.",
      },
      { t: "visual", v: "nonlinear-system", caption: "Move the line or parabola against the circle; count the crossings. Then shade a system of inequalities." },
      {
        t: "notice",
        items: [
          "x² + y² = {{=r}}² with {{=curve}}: {{=count}} intersection(s), at {{=sols}}.",
          "Slide the line outward until it just touches the circle: one solution, where the line is tangent.",
          "Switch to the parabola: up to four crossings, because substituting gives a quartic in x.",
        ],
      },
      {
        t: "exercise",
        id: "at113-e1",
        obj: 1,
        q: "Solve `y = x²` and `y = x + 2`. Give the x-coordinates of the solutions.",
        answer: { kind: "set", values: [2, -1] },
        solution: "`x² = x + 2`, so `(x − 2)(x + 1) = 0`: `x = 2` (point (2, 4)) and `x = −1` (point (−1, 1)).",
      },
      {
        t: "exercise",
        id: "at113-e2",
        obj: 1,
        q: "Solve `x² + y² = 25` and `y = x − 1`. Give the x-coordinates.",
        answer: { kind: "set", values: [4, -3] },
        solution: "`x² + (x − 1)² = 25` gives `x² − x − 12 = 0`: `x = 4` (y = 3) and `x = −3` (y = −4).",
      },
      { t: "h", text: "Elimination", obj: 2 },
      {
        t: "p",
        text: "When both equations have `x²` and `y²` terms, add or subtract them to cancel one of the squares, just like linear elimination.",
      },
      {
        t: "exercise",
        id: "at113-e3",
        obj: 2,
        q: "`x² + y² = 13` and `x² − y² = 5`. How many solutions does the system have?",
        answer: { kind: "number", value: 4 },
        solution: "Add: `2x² = 18`, so `x = ±3`; then `y² = 4`, so `y = ±2`. Four points: `(±3, ±2)`.",
      },
      { t: "h", text: "Graphing a nonlinear inequality", obj: 3 },
      {
        t: "p",
        text: "Draw the boundary curve (dashed for < or >, solid for ≤ or ≥), then test one point not on it, such as the origin. If it satisfies the inequality, shade its side; if not, shade the other side.",
      },
      {
        t: "exercise",
        id: "at113-e4",
        obj: 3,
        q: "Is the point `(2, 2)` in the region `x² + y² < 9`?",
        answer: { kind: "choice", options: ["Yes", "No"], correct: 0 },
        solution: "`4 + 4 = 8 < 9`: yes, inside the circle.",
      },
      { t: "h", text: "Systems of nonlinear inequalities", obj: 4 },
      {
        t: "p",
        text: "Shade each inequality's region; the solution of the system is where **all** the shadings overlap.",
      },
      {
        t: "predict",
        id: "at113-overlap",
        q: "The solution region of a system of inequalities is…",
        options: ["everything shaded by any inequality", "only where all the shadings overlap", "the boundary curves", "the intersection points"],
        answer: 1,
        explain: "A point solves the system only if it satisfies every inequality: the overlap.",
      },
      {
        t: "exercise",
        id: "at113-e5",
        obj: 4,
        q: "Is `(−1, 0.5)` a solution of the system `y > x²`, `y < 4`?",
        answer: { kind: "choice", options: ["Yes", "No"], correct: 1 },
        solution: "`0.5 > (−1)² = 1` is false, so it fails the first inequality.",
      },
      {
        t: "life",
        items: [
          { title: "Coverage", text: "Where a road enters and leaves a mobile mast's circular range is a line-circle system." },
          { title: "Collision detection", text: "Games test whether a moving object's path crosses a circle or a curve using these systems." },
          { title: "Optimisation", text: "Feasible regions bounded by curves define what's possible under several constraints at once." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.4 */
  "at-11-4": {
    minutes: 40,
    palette: { whole: "sky", p1: "amber", p2: "violet" },
    terms: [
      { term: "Partial fraction decomposition", def: "Rewriting P(x)/Q(x) as a sum of simpler fractions, one per factor of Q." },
      { term: "Repeated factor", def: "(x − a)ⁿ contributes A₁/(x − a) + A₂/(x − a)² + … + Aₙ/(x − a)ⁿ." },
      { term: "Irreducible quadratic factor", def: "A quadratic with no real roots, like x² + 1. Its numerator is linear: (Bx + C)." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Adding `2/(x − 1) + 3/(x + 1)` is routine: you get `(5x − 1)/(x² − 1)`. Going **backwards**, from the combined fraction to its simple pieces, is far less obvious, and in calculus it's the way to integrate rational functions.",
      },
      { t: "h", text: "Nonrepeated linear factors", obj: 1 },
      {
        t: "p",
        text: "For a proper fraction (top degree below bottom), factor the denominator. Each distinct linear factor `(x − a)` gets one term `A/(x − a)`. Multiply through by the denominator, then substitute each root to read off each constant directly.",
      },
      { t: "visual", v: "partial-fractions", caption: "The solid curve equals the sum of the dashed pieces at every x." },
      {
        t: "notice",
        items: [
          "{{=f}} = {{=decomp}}. At x = {{=x}}, f gives {{=fx}}, and the pieces add up to {{=sum}}.",
          "Each dashed piece has only one vertical asymptote. Together they rebuild all of f's.",
        ],
      },
      {
        t: "exercise",
        id: "at114-e1",
        obj: 1,
        q: "`(5x − 1)/((x − 1)(x + 1)) = A/(x − 1) + B/(x + 1)`. Find A and B.",
        answer: { kind: "vector", values: [2, 3] },
        solution: "`5x − 1 = A(x + 1) + B(x − 1)`. At `x = 1`: `4 = 2A`, so `A = 2`. At `x = −1`: `−6 = −2B`, so `B = 3`.",
      },
      {
        t: "exercise",
        id: "at114-e2",
        obj: 1,
        q: "`(x + 7)/(x² − x − 6) = A/(x − 3) + B/(x + 2)`. Find A and B.",
        answer: { kind: "vector", values: [2, -1] },
        solution: "`x + 7 = A(x + 2) + B(x − 3)`. At `x = 3`: `A = 2`. At `x = −2`: `5 = −5B`, so `B = −1`.",
      },
      { t: "h", text: "Repeated linear factors", obj: 2 },
      {
        t: "p",
        text: "A factor `(x − a)ⁿ` needs a term for **every** power from 1 to n: `A/(x − a) + B/(x − a)²` for n = 2. Root substitution finds the top-power constant; compare coefficients for the rest.",
      },
      {
        t: "predict",
        id: "at114-repeat",
        q: "How many terms does the decomposition of `1/(x(x − 2)³)` have?",
        options: ["2", "3", "4", "6"],
        answer: 2,
        explain: "One for x, plus three for `(x − 2)`, `(x − 2)²` and `(x − 2)³`: four.",
      },
      {
        t: "exercise",
        id: "at114-e3",
        obj: 2,
        q: "`(3x + 1)/(x − 1)² = A/(x − 1) + B/(x − 1)²`. Find A and B.",
        answer: { kind: "vector", values: [3, 4] },
        solution: "`3x + 1 = A(x − 1) + B`. Compare x-coefficients: `A = 3`. At `x = 1`: `B = 4`.",
      },
      { t: "h", text: "Nonrepeated irreducible quadratic factors", obj: 3 },
      {
        t: "p",
        text: "A quadratic factor that won't factor over the reals, like `x² + 1`, gets a **linear** numerator: `(Bx + C)/(x² + 1)`.",
      },
      {
        t: "exercise",
        id: "at114-e4",
        obj: 3,
        q: "`(2x² + x + 3)/(x(x² + 1)) = A/x + (Bx + C)/(x² + 1)`. Find A, B and C.",
        answer: { kind: "vector", values: [3, -1, 1] },
        solution: "`2x² + x + 3 = A(x² + 1) + (Bx + C)x`. At `x = 0`: `A = 3`. x²: `A + B = 2`, so `B = −1`. x: `C = 1`.",
      },
      { t: "h", text: "Repeated irreducible quadratic factors", obj: 4 },
      {
        t: "exercise",
        id: "at114-e5",
        obj: 4,
        q: "`x³/(x² + 1)² = (Ax + B)/(x² + 1) + (Cx + D)/(x² + 1)²`. Find A, B, C and D.",
        answer: { kind: "vector", values: [1, 0, -1, 0] },
        solution: "`x³ = (Ax + B)(x² + 1) + Cx + D = Ax³ + Bx² + (A + C)x + (B + D)`. So `A = 1`, `B = 0`, `C = −1`, `D = 0`.",
      },
      {
        t: "life",
        items: [
          { title: "Calculus", text: "Integrating a rational function starts with partial fractions: each piece integrates to a log or an arctangent." },
          { title: "Control engineering", text: "Laplace-transform methods split a system's response into partial fractions, one per mode." },
          { title: "Probability", text: "Generating functions are decomposed this way to find exact formulas for counts." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.5 */
  "at-11-5": {
    minutes: 35,
    palette: { i: "sky", j: "amber", square: "lime", vec: "violet" },
    terms: [
      { term: "Matrix", def: "A rectangular array of numbers; m × n means m rows and n columns." },
      { term: "Matrix addition", def: "Add entries in matching positions; the sizes must be equal." },
      { term: "Scalar multiple", def: "Multiply every entry by the scalar." },
      { term: "Matrix product AB", def: "Entry (i, j) is row i of A dotted with column j of B. Needs A's columns = B's rows." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Every time a phone rotates a photo, it multiplies millions of coordinate pairs by the same small grid of four numbers. That grid is a matrix, and multiplying by it is a transformation of the whole plane.",
      },
      { t: "h", text: "Sums and differences", obj: 1 },
      {
        t: "p",
        text: "Matrices of the **same size** add and subtract entry by entry. Answers here are typed row by row: `[[6, 1], [3, 6]]` is entered as `6, 1, 3, 6`.",
      },
      {
        t: "exercise",
        id: "at115-e1",
        obj: 1,
        q: "`[[1, 2], [3, 4]] + [[5, −1], [0, 2]]`. Enter the sum row by row.",
        answer: { kind: "vector", values: [6, 1, 3, 6] },
        format: rowByRow,
        solution: "`[[6, 1], [3, 6]]`.",
      },
      {
        t: "exercise",
        id: "at115-e2",
        obj: 1,
        q: "`[[1, 2], [3, 4]] − [[5, −1], [0, 2]]`, row by row.",
        answer: { kind: "vector", values: [-4, 3, 3, 2] },
        format: rowByRow,
        solution: "`[[−4, 3], [3, 2]]`.",
      },
      { t: "h", text: "Scalar multiples", obj: 2 },
      {
        t: "exercise",
        id: "at115-e3",
        obj: 2,
        q: "`3 · [[2, −1], [0, 4]]`, row by row.",
        answer: { kind: "vector", values: [6, -3, 0, 12] },
        format: rowByRow,
        solution: "`[[6, −3], [0, 12]]`.",
      },
      { t: "h", text: "Matrix multiplication", obj: 3 },
      {
        t: "p",
        text: "To multiply AB, the entry in row i, column j is the dot product of row i of A with column j of B. So A's column count must equal B's row count, and an m × n times an n × p gives an m × p. Order matters: in general `AB ≠ BA`, because doing two transformations in a different order gives a different result.",
      },
      { t: "visual", v: "matrix-grid", caption: "Set the four entries and watch the whole grid transform. The columns are where (1, 0) and (0, 1) land." },
      {
        t: "notice",
        items: [
          "M = {{=M}} sends the input vector to {{=Mv}}.",
          "Set b = 1 and the rest to the identity: a shear. Every horizontal line slides sideways.",
          "Rotate 90° twice in your head: M·M sends (1, 0) to (−1, 0). Multiplying matrices composes transformations.",
        ],
      },
      {
        t: "predict",
        id: "at115-order",
        q: "Rotating then shearing, versus shearing then rotating: the same result?",
        options: ["Always", "Usually not: matrix products depend on order", "Only for squares", "Never"],
        answer: 1,
        explain: "AB and BA are different transformations in general. Matrix multiplication isn't commutative.",
      },
      {
        t: "exercise",
        id: "at115-e4",
        obj: 3,
        q: "`[[1, 2], [3, 4]] · [[2, 0], [1, 1]]`, row by row.",
        answer: { kind: "vector", values: [4, 2, 10, 4] },
        format: rowByRow,
        solution: "Row 1: `(2 + 2, 0 + 2) = (4, 2)`. Row 2: `(6 + 4, 0 + 4) = (10, 4)`.",
      },
      {
        t: "exercise",
        id: "at115-e5",
        obj: 3,
        q: "With the same A and B, is `AB = BA`?",
        answer: { kind: "choice", options: ["Yes", "No"], correct: 1 },
        solution: "`BA = [[2, 4], [4, 6]]`, while `AB = [[4, 2], [10, 4]]`. Not equal.",
      },
      {
        t: "exercise",
        id: "at115-e6",
        obj: 3,
        q: "A 2 × 3 matrix times a 3 × 4 matrix gives a matrix of what size? Enter rows, columns.",
        answer: { kind: "vector", values: [2, 4] },
        solution: "The inner 3s match and the outer sizes remain: 2 × 4.",
      },
      {
        t: "life",
        items: [
          { title: "Graphics", text: "Every rotation, scale and shear in 2-D and 3-D graphics is a matrix multiplication." },
          { title: "Spreadsheets", text: "Price lists times quantity tables give totals: a matrix product." },
          { title: "Machine learning", text: "A neural-network layer is a matrix times a vector; GPUs exist largely to do this fast (MML chapter 2)." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.6 */
  "at-11-6": {
    minutes: 40,
    palette: { pivot: "lime", row: "amber", result: "sky" },
    terms: [
      { term: "Augmented matrix", def: "The coefficients and constants of a system in one matrix, with a bar before the constants." },
      { term: "Row operations", def: "Swap rows; multiply a row by a nonzero number; add a multiple of one row to another." },
      { term: "Row-echelon form", def: "Leading 1s staircasing down to the right, with zeros below each." },
      { term: "Gaussian elimination", def: "Row operations to reach row-echelon form, then back-substitution." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Writing x, y, z and = over and over is wasted effort: only the numbers change during elimination. Strip the letters away and you're left with a grid of numbers and three legal moves: exactly what a computer needs.",
      },
      { t: "h", text: "The augmented matrix", obj: 1 },
      {
        t: "p",
        text: "Write each equation as a row: its coefficients in variable order, a bar, then the constant. `2x − y = 5` and `x + 3y = −1` become `[[2, −1 | 5], [1, 3 | −1]]`. A missing variable gets a 0.",
      },
      {
        t: "exercise",
        id: "at116-e1",
        obj: 1,
        q: "Write the augmented matrix of `2x − y = 5`, `x + 3y = −1`, row by row (6 numbers).",
        answer: { kind: "vector", values: [2, -1, 5, 1, 3, -1] },
        format: "e.g. 2, -1, 5, 1, 3, -1",
        solution: "`[[2, −1 | 5], [1, 3 | −1]]`.",
      },
      { t: "h", text: "From matrix back to equations", obj: 2 },
      {
        t: "exercise",
        id: "at116-e2",
        obj: 2,
        q: "The augmented matrix `[[1, 0 | 4], [0, 1 | −2]]` represents which solution (x, y)?",
        answer: { kind: "vector", values: [4, -2] },
        solution: "Row 1: `x = 4`. Row 2: `y = −2`.",
      },
      { t: "h", text: "Row operations", obj: 3 },
      {
        t: "p",
        text: "Three moves never change the solution set: **swap** two rows, **scale** a row by a nonzero number, and **replace** a row by itself plus a multiple of another. Use them to make zeros below (and above) each leading 1.",
      },
      { t: "visual", v: "row-reduce", caption: "Each press applies one legal row operation." },
      {
        t: "notice",
        items: [
          "Step {{=step}}: {{=op}}. Pivots (leading 1s) are highlighted.",
          "Pick the 2 × 2 system and finish: the left block becomes the identity, and the right column is the solution.",
        ],
      },
      {
        t: "exercise",
        id: "at116-e3",
        obj: 3,
        q: "Apply `R2 → R2 − 3R1` to `[[1, 2 | 5], [3, 4 | 6]]`. Give the new row 2.",
        answer: { kind: "vector", values: [0, -2, -9] },
        solution: "`(3, 4, 6) − 3(1, 2, 5) = (0, −2, −9)`.",
      },
      { t: "h", text: "Solving with matrices", obj: 4 },
      {
        t: "predict",
        id: "at116-zero",
        q: "Row reduction produces the row `[0 0 | 0]`. What does it mean?",
        options: ["No solution", "That equation was redundant: possibly infinitely many solutions", "x = 0", "An arithmetic error"],
        answer: 1,
        explain: "`0 = 0` is always true: one equation depended on the others. With fewer independent equations than unknowns, there's a free variable.",
      },
      {
        t: "exercise",
        id: "at116-e4",
        obj: 4,
        q: "Solve `x + 2y = 5`, `3x + 4y = 6` with matrices. Give (x, y).",
        answer: { kind: "vector", values: [-4, 4.5] },
        solution: "From the last exercise, `−2y = −9`, so `y = 4.5`; then `x = 5 − 9 = −4`.",
      },
      {
        t: "exercise",
        id: "at116-e5",
        obj: 4,
        q: "Solve `x + y = 3`, `y + z = 5`, `x + z = 4`. Give (x, y, z).",
        answer: { kind: "vector", values: [1, 2, 3] },
        hint: "Adding all three gives `2(x + y + z) = 12`.",
        solution: "`x + y + z = 6`; subtract each equation: `z = 3`, `x = 1`, `y = 2`.",
      },
      {
        t: "life",
        items: [
          { title: "Computing", text: "Every linear-algebra library solves systems by (a refined) Gaussian elimination: LU decomposition." },
          { title: "Engineering", text: "Structural analysis solves systems with thousands of unknowns this way." },
          { title: "Machine learning", text: "Least squares (MML chapter 9) reduces to solving a linear system with exactly these operations." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.7 */
  "at-11-7": {
    minutes: 35,
    palette: { i: "sky", j: "amber", square: "lime", vec: "violet" },
    terms: [
      { term: "Identity matrix I", def: "1s on the diagonal, 0s elsewhere: AI = IA = A." },
      { term: "Inverse A⁻¹", def: "The matrix with AA⁻¹ = A⁻¹A = I, which exists only if det A ≠ 0." },
      { term: "2 × 2 inverse", def: "[[a, b], [c, d]]⁻¹ = (1/(ad − bc))·[[d, −b], [−c, a]]." },
      { term: "Solving AX = B", def: "X = A⁻¹B." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "To solve `3x = 12`, multiply both sides by `1/3`. A system can be written as one matrix equation, `AX = B`. Is there a matrix version of \"divide by 3\"?",
      },
      { t: "h", text: "Finding the inverse of a matrix", obj: 1 },
      {
        t: "p",
        text: "For a 2 × 2 matrix, swap the diagonal entries, negate the off-diagonal ones, and divide by the determinant `ad − bc`. If the determinant is 0, there is no inverse: the matrix squashes the plane flat, and no matrix can un-squash it. For larger matrices, row-reduce `[A | I]` until it becomes `[I | A⁻¹]`.",
      },
      { t: "visual", v: "matrix-grid", caption: "Set a matrix, then apply M followed by M⁻¹: the grid returns to normal." },
      {
        t: "notice",
        items: [
          "M = {{=M}} has determinant {{=det}} and inverse {{=inv}}.",
          "Press **apply M, then M⁻¹**: the grid snaps back to the original squares. The inverse undoes the transformation.",
          "Press **a singular matrix**: the grid collapses onto a line, the determinant is 0, and no inverse exists.",
        ],
      },
      {
        t: "exercise",
        id: "at117-e1",
        obj: 1,
        q: "Find the inverse of `[[2, 1], [5, 3]]`, row by row.",
        answer: { kind: "vector", values: [3, -1, -5, 2] },
        format: rowByRow,
        solution: "`det = 6 − 5 = 1`; the inverse is `[[3, −1], [−5, 2]]`.",
      },
      {
        t: "exercise",
        id: "at117-e2",
        obj: 1,
        q: "Find the inverse of `[[4, 2], [3, 2]]`, row by row.",
        answer: { kind: "vector", values: [1, -1, -1.5, 2] },
        format: rowByRow,
        solution: "`det = 8 − 6 = 2`; `(1/2)[[2, −2], [−3, 4]] = [[1, −1], [−1.5, 2]]`.",
      },
      {
        t: "exercise",
        id: "at117-e3",
        obj: 1,
        q: "Does `[[2, 4], [1, 2]]` have an inverse?",
        answer: { kind: "choice", options: ["Yes", "No"], correct: 1 },
        solution: "`det = 4 − 4 = 0`: no inverse (the second row is half the first).",
      },
      { t: "h", text: "Solving a system with an inverse", obj: 2 },
      {
        t: "p",
        text: "Write the system as `AX = B`, with A the coefficients, X the unknowns and B the constants. Multiply both sides on the **left** by `A⁻¹`: `X = A⁻¹B`. Once A⁻¹ is known, any new right-hand side B is solved by a single multiplication.",
      },
      {
        t: "predict",
        id: "at117-side",
        q: "From `AX = B`, which is correct?",
        options: ["X = BA⁻¹", "X = A⁻¹B", "X = B/A", "X = AB"],
        answer: 1,
        explain: "Multiply on the left: `A⁻¹AX = A⁻¹B`, so `X = A⁻¹B`. Order matters for matrices.",
      },
      {
        t: "exercise",
        id: "at117-e4",
        obj: 2,
        q: "Solve `2x + y = 4`, `5x + 3y = 11` using the inverse found above. Give (x, y).",
        answer: { kind: "vector", values: [1, 2] },
        solution: "`[[3, −1], [−5, 2]]·[4, 11] = [12 − 11, −20 + 22] = [1, 2]`.",
      },
      {
        t: "exercise",
        id: "at117-e5",
        obj: 2,
        q: "Solve `4x + 2y = 6`, `3x + 2y = 5`. Give (x, y).",
        answer: { kind: "vector", values: [1, 1] },
        solution: "`[[1, −1], [−1.5, 2]]·[6, 5] = [1, −9 + 10] = [1, 1]`.",
      },
      {
        t: "life",
        items: [
          { title: "Cryptography", text: "The Hill cipher encrypts with a matrix and decrypts with its inverse." },
          { title: "Graphics", text: "Clicking on a 3-D scene uses the inverse of the camera matrix to find what you clicked." },
          { title: "Economics", text: "Leontief input-output models find the production needed for a given demand with (I − A)⁻¹." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 11.8 */
  "at-11-8": {
    minutes: 40,
    palette: { i: "sky", j: "amber", square: "lime", vec: "violet" },
    terms: [
      { term: "Determinant (2 × 2)", def: "det [[a, b], [c, d]] = ad − bc." },
      { term: "Determinant (3 × 3)", def: "Expand along a row: a₁₁·M₁₁ − a₁₂·M₁₂ + a₁₃·M₁₃, using 2 × 2 minors." },
      { term: "Cramer's Rule", def: "x = Dₓ/D, y = Dᵧ/D (…), where Dₓ replaces x's column of the coefficients with the constants." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Cramer's Rule writes the solution of a system as ratios of determinants: no row operations, just a formula. And the determinant itself has a picture: it's how much the matrix scales area.",
      },
      { t: "h", text: "2 × 2 determinants", obj: 1 },
      {
        t: "p",
        text: "`det [[a, b], [c, d]] = ad − bc`. Geometrically, it's the signed area of the parallelogram the unit square becomes: negative if the transformation flips orientation, zero if it flattens everything onto a line.",
      },
      { t: "visual", v: "matrix-grid", caption: "The shaded parallelogram's area is |det M|." },
      {
        t: "notice",
        items: [
          "det M = {{=det}}: the unit square's image has that (signed) area.",
          "Swap the columns (set a ↔ b and c ↔ d): the parallelogram is mirrored and the determinant changes sign.",
          "Make the two columns parallel: the area collapses to 0.",
        ],
      },
      {
        t: "exercise",
        id: "at118-e1",
        obj: 1,
        q: "Evaluate `det [[3, 5], [2, 4]]`.",
        answer: { kind: "number", value: 2 },
        solution: "`12 − 10 = 2`.",
      },
      { t: "h", text: "Cramer's Rule for two variables", obj: 2 },
      {
        t: "p",
        text: "For `ax + by = e`, `cx + dy = f`: `D = ad − bc`, `Dₓ = ed − bf` (constants in x's column), `Dᵧ = af − ec` (constants in y's column). Then `x = Dₓ/D` and `y = Dᵧ/D`, provided `D ≠ 0`.",
      },
      {
        t: "exercise",
        id: "at118-e2",
        obj: 2,
        q: "Use Cramer's Rule: `3x + 5y = 7`, `2x + 4y = 6`. Give (x, y).",
        answer: { kind: "vector", values: [-1, 2] },
        solution: "`D = 2`, `Dₓ = 28 − 30 = −2`, `Dᵧ = 18 − 14 = 4`: `x = −1`, `y = 2`.",
      },
      { t: "h", text: "3 × 3 determinants", obj: 3 },
      {
        t: "p",
        text: "Expand along the first row: each entry times the determinant of the 2 × 2 **minor** left when you cross out its row and column, with alternating signs `+ − +`.",
      },
      {
        t: "exercise",
        id: "at118-e3",
        obj: 3,
        q: "Evaluate `det [[1, 2, 3], [0, 1, 4], [5, 6, 0]]`.",
        answer: { kind: "number", value: 1 },
        solution: "`1(0 − 24) − 2(0 − 20) + 3(0 − 5) = −24 + 40 − 15 = 1`.",
      },
      { t: "h", text: "Cramer's Rule for three variables", obj: 4 },
      {
        t: "exercise",
        id: "at118-e4",
        obj: 4,
        q: "For the system `x + y + z = 6`, `2x − y + z = 3`, `x + 2y − z = 2`, find D, the determinant of the coefficient matrix.",
        answer: { kind: "number", value: 7 },
        solution: "`1(1 − 2) − 1(−2 − 1) + 1(4 + 1) = −1 + 3 + 5 = 7`. (Then `Dₓ = 7`, so `x = 1`.)",
      },
      { t: "h", text: "Properties of determinants", obj: 5 },
      {
        t: "p",
        text: "Swapping two rows changes the sign. Multiplying one row by k multiplies the determinant by k, so scaling an entire n × n matrix by k multiplies it by kⁿ. A row of zeros, or two equal rows, gives 0. And `det(AB) = det A · det B`: area scales multiply.",
      },
      {
        t: "predict",
        id: "at118-scale",
        q: "A 2 × 2 matrix has determinant 3. What is the determinant of 2A?",
        options: ["6", "12", "3", "9"],
        answer: 1,
        explain: "Both rows are doubled, so the determinant is multiplied by `2 × 2 = 4`: 12. Doubling all lengths quadruples area.",
      },
      {
        t: "exercise",
        id: "at118-e5",
        obj: 5,
        q: "det A = 5. What is the determinant after swapping two rows?",
        answer: { kind: "number", value: -5 },
        solution: "A swap flips the sign: −5.",
      },
      {
        t: "exercise",
        id: "at118-e6",
        obj: 5,
        q: "A is 2 × 2 with det A = 3. Find det(2A).",
        answer: { kind: "number", value: 12 },
        solution: "`2² × 3 = 12`.",
      },
      {
        t: "life",
        items: [
          { title: "Geometry", text: "The area of any triangle from its corner coordinates is half a determinant." },
          { title: "Physics", text: "The cross product, used for torque and magnetic force, is computed as a 3 × 3 determinant." },
          { title: "Machine learning", text: "Determinants appear in the Gaussian density (MML chapter 6) as the volume-scaling factor." },
        ],
      },
    ],
  },
};
