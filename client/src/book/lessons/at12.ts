/**
 * Algebra and Trigonometry 2e (OpenStax), Chapter 12: Analytic Geometry.
 * Sections and learning objectives follow the book; every explanation, picture
 * and exercise here is original to MathematLab (the book is CC BY-NC-SA).
 */
import type { BookLesson } from "../library";

const R2 = Math.SQRT2;

export const AT12: Record<string, BookLesson> = {
  /* ---------------------------------------------------------------- 12.1 */
  "at-12-1": {
    minutes: 40,
    palette: { curve: "sky", focus: "amber", sum: "lime" },
    terms: [
      { term: "Ellipse", def: "All points whose distances to two fixed foci add to a constant, 2a." },
      { term: "Standard form", def: "(x − h)²/a² + (y − k)²/b² = 1, centred at (h, k)." },
      { term: "Vertices / co-vertices", def: "Ends of the major / minor axis." },
      { term: "Foci", def: "On the major axis, at distance c from the centre, with c² = a² − b² (a > b)." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Push two pins into a board, loop a string around them, and trace with a pencil keeping the string tight. The curve you draw is an ellipse, and in an elliptical room a whisper at one pin can be heard clearly at the other.",
      },
      { t: "h", text: "Standard form", obj: 1 },
      {
        t: "p",
        text: "An ellipse centred at the origin is `x²/a² + y²/b² = 1`. The larger denominator sits under the variable of the **major** axis. The {{focus|foci}} lie on the major axis at distance c from the centre, with `c² = a² − b²` (larger minus smaller). To reach standard form, divide so the right side is 1.",
      },
      { t: "visual", v: "ellipse", caption: "Drag the point along the ellipse. The two green distances always add to 2a." },
      {
        t: "notice",
        items: [
          "{{=eq}}: foci at distance c = {{=c}} from the centre. Right now d₁ + d₂ = {{=d1}} + {{=d2}} = {{=sum}}, the major axis {{=major}}.",
          "Set a = b: the foci merge at the centre and the ellipse becomes a circle.",
          "Make it long and thin: the foci move toward the ends.",
        ],
      },
      {
        t: "exercise",
        id: "at121-e1",
        obj: 1,
        q: "An ellipse has vertices `(±5, 0)` and co-vertices `(0, ±3)`. How far is each focus from the centre?",
        answer: { kind: "number", value: 4 },
        solution: "`c² = 25 − 9 = 16`, so `c = 4`.",
      },
      {
        t: "exercise",
        id: "at121-e2",
        obj: 1,
        q: "Write `4x² + 9y² = 36` in standard form `x²/a² + y²/b² = 1`. Give a² and b².",
        answer: { kind: "vector", values: [9, 4] },
        solution: "Divide by 36: `x²/9 + y²/4 = 1`.",
      },
      { t: "h", text: "Ellipses centred at the origin", obj: 2 },
      {
        t: "exercise",
        id: "at121-e3",
        obj: 2,
        q: "`x²/16 + y²/49 = 1`. How long is the major axis?",
        answer: { kind: "number", value: 14 },
        solution: "The larger denominator, 49, is under y: the major axis is vertical, with `a = 7` and length 14.",
      },
      { t: "h", text: "Ellipses not centred at the origin", obj: 3 },
      {
        t: "p",
        text: "`(x − h)²/a² + (y − k)²/b² = 1` is the same ellipse shifted so its centre is `(h, k)`. Find the centre, then measure a and b from it.",
      },
      {
        t: "exercise",
        id: "at121-e4",
        obj: 3,
        q: "Centre of `(x − 2)²/9 + (y + 1)²/4 = 1`?",
        answer: { kind: "vector", values: [2, -1] },
        solution: "`(2, −1)`.",
      },
      {
        t: "exercise",
        id: "at121-e5",
        obj: 3,
        q: "Same ellipse: give the x-coordinate of the right-hand focus (exact).",
        answer: { kind: "number", value: 2 + Math.sqrt(5) },
        canonical: "2 + √5",
        solution: "`c² = 9 − 4 = 5`; the foci are `(2 ± √5, −1)`.",
      },
      { t: "h", text: "Applications", obj: 4 },
      {
        t: "predict",
        id: "at121-circle",
        q: "What happens to the foci as an ellipse becomes a circle?",
        options: ["They move to the edge", "They merge at the centre", "They vanish to infinity", "They stay fixed"],
        answer: 1,
        explain: "`a = b` gives `c = 0`: both foci at the centre. A circle is an ellipse with zero eccentricity.",
      },
      {
        t: "exercise",
        id: "at121-e6",
        obj: 4,
        q: "An elliptical whispering gallery is 100 ft long and 40 ft wide. How far from the centre should two people stand (at the foci)? (2 decimal places.)",
        answer: { kind: "number", value: Math.sqrt(2100), tol: 0.006 },
        solution: "`a = 50`, `b = 20`: `c = √(2500 − 400) = √2100 ≈ 45.83` ft.",
      },
      {
        t: "life",
        items: [
          { title: "Orbits", text: "Planets orbit the Sun in ellipses with the Sun at one focus (Kepler's first law)." },
          { title: "Medicine", text: "Lithotripters focus shock waves from one focus of an elliptical reflector onto a kidney stone at the other." },
          { title: "Architecture", text: "Whispering galleries, like those in St Paul's Cathedral, carry sound between foci." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 12.2 */
  "at-12-2": {
    minutes: 40,
    palette: { curve: "sky", focus: "amber", asym: "violet", diff: "lime" },
    terms: [
      { term: "Hyperbola", def: "All points whose distances to two foci differ by a constant, 2a." },
      { term: "Standard form", def: "x²/a² − y²/b² = 1 (opens left/right) or y²/a² − x²/b² = 1 (opens up/down)." },
      { term: "Foci", def: "c² = a² + b²: further out than the vertices." },
      { term: "Asymptotes", def: "y − k = ±(b/a)(x − h) for the horizontal type." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Two microphones 1 km apart hear the same bang 2 seconds apart. That doesn't say where the bang was, only that it was 680 m closer to one microphone than the other. All such points lie on one curve: a hyperbola.",
      },
      { t: "h", text: "Vertices and foci", obj: 1 },
      {
        t: "p",
        text: "For `x²/a² − y²/b² = 1`, the vertices are `(±a, 0)` and the foci `(±c, 0)` with `c² = a² + b²`: a **plus** this time, so the foci lie beyond the vertices. The positive term tells you which way it opens.",
      },
      { t: "visual", v: "hyperbola", caption: "Drag the point along a branch: the difference of its focal distances stays 2a." },
      {
        t: "notice",
        items: [
          "{{=eq}}: c = {{=c}}, asymptote slopes ±{{=slope}}. |d₁ − d₂| = {{=diff}}.",
          "The dashed box is 2a by 2b, and its diagonals are the asymptotes.",
          "Flip the orientation: the positive term moves to y, and the branches open up and down.",
        ],
      },
      {
        t: "exercise",
        id: "at122-e1",
        obj: 1,
        q: "`x²/9 − y²/16 = 1`. How far is each focus from the centre?",
        answer: { kind: "number", value: 5 },
        solution: "`c² = 9 + 16 = 25`, so `c = 5`.",
      },
      { t: "h", text: "Standard form", obj: 2 },
      {
        t: "exercise",
        id: "at122-e2",
        obj: 2,
        q: "A hyperbola has vertices `(0, ±2)` and foci `(0, ±4)`. Its equation is `y²/4 − x²/b² = 1`. Find b².",
        answer: { kind: "number", value: 12 },
        solution: "`b² = c² − a² = 16 − 4 = 12`.",
      },
      { t: "h", text: "Hyperbolas centred at the origin", obj: 3 },
      {
        t: "exercise",
        id: "at122-e3",
        obj: 3,
        q: "Positive slope of the asymptotes of `x²/9 − y²/16 = 1`?",
        answer: { kind: "number", value: 4 / 3 },
        canonical: "4/3",
        solution: "`b/a = 4/3`.",
      },
      { t: "h", text: "Hyperbolas not centred at the origin", obj: 4 },
      {
        t: "exercise",
        id: "at122-e4",
        obj: 4,
        q: "Centre of `(y − 1)²/4 − (x + 3)²/9 = 1`?",
        answer: { kind: "vector", values: [-3, 1] },
        solution: "`(−3, 1)`. It opens up and down, since y is the positive term.",
      },
      { t: "h", text: "Applications", obj: 5 },
      {
        t: "predict",
        id: "at122-plus",
        q: "For a hyperbola, how do a, b and c relate?",
        options: ["c² = a² − b²", "c² = a² + b²", "c = a + b", "c = ab"],
        answer: 1,
        explain: "For hyperbolas `c² = a² + b²` (foci outside the vertices). For ellipses it's `a² − b²`.",
      },
      {
        t: "exercise",
        id: "at122-e5",
        obj: 5,
        q: "The two microphones: sound at 340 m/s, heard 2 s apart. The source lies on a hyperbola with `2a = ` that path difference. Find a (metres).",
        answer: { kind: "number", value: 340 },
        solution: "Path difference `340 × 2 = 680 = 2a`, so `a = 340` m.",
      },
      {
        t: "life",
        items: [
          { title: "Navigation", text: "LORAN located ships from time differences between radio stations, placing them on intersecting hyperbolas." },
          { title: "Cooling towers", text: "Power-station cooling towers are hyperboloids: strong, and built from straight beams." },
          { title: "Comets", text: "An object passing the Sun too fast to be captured follows a hyperbolic path and never returns." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 12.3 */
  "at-12-3": {
    minutes: 35,
    palette: { curve: "sky", focus: "amber", directrix: "violet", ray: "lime" },
    terms: [
      { term: "Parabola (geometric)", def: "All points equidistant from a focus and a line, the directrix." },
      { term: "Standard form", def: "x² = 4py (opens up/down) or y² = 4px (opens left/right); focus p from the vertex." },
      { term: "Latus rectum", def: "The chord through the focus perpendicular to the axis; its length is |4p|." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Why are satellite dishes and car headlights shaped like parabolas, and not like spheres? Because a parabola sends every incoming parallel ray to one single point. A sphere doesn't quite.",
      },
      { t: "h", text: "Parabolas with vertex at the origin", obj: 1 },
      {
        t: "p",
        text: "A parabola is every point as far from its {{focus|focus}} as from its {{directrix|directrix}}. With the vertex at the origin and focus `(0, p)`, that's `x² = 4py`: it opens up if p > 0, down if p < 0, with directrix `y = −p`. Swap x and y for one that opens sideways: `y² = 4px`.",
      },
      { t: "visual", v: "parabola-focus", caption: "Drag the point: its two distances always match. The thin lines show rays bouncing to the focus." },
      {
        t: "notice",
        items: [
          "{{=eq}}: focus {{=focus}}, directrix {{=directrix}}. The point is {{=dF}} from the focus and {{=dD}} from the directrix.",
          "Shrink p: the focus moves toward the vertex and the parabola narrows.",
          "Every incoming vertical ray reflects through the focus. That's why dishes collect signals there.",
        ],
      },
      {
        t: "exercise",
        id: "at123-e1",
        obj: 1,
        q: "Find the focus of `y² = 12x`.",
        answer: { kind: "vector", values: [3, 0] },
        solution: "`4p = 12`, so `p = 3`: focus `(3, 0)`.",
      },
      {
        t: "exercise",
        id: "at123-e2",
        obj: 1,
        q: "The directrix of `x² = −8y` is `y = ?`",
        answer: { kind: "number", value: 2 },
        solution: "`4p = −8`, so `p = −2` (it opens downward); the directrix is `y = −p = 2`.",
      },
      { t: "h", text: "Standard form", obj: 2 },
      {
        t: "exercise",
        id: "at123-e3",
        obj: 2,
        q: "A parabola has vertex at the origin and focus `(0, 5)`. Its equation is `x² = ky`. Find k.",
        answer: { kind: "number", value: 20 },
        solution: "`p = 5`, so `x² = 20y`.",
      },
      { t: "h", text: "Vertex not at the origin", obj: 3 },
      {
        t: "p",
        text: "`(x − h)² = 4p(y − k)` and `(y − k)² = 4p(x − h)` are the same parabolas with vertex moved to `(h, k)`. The focus and directrix move with it.",
      },
      {
        t: "exercise",
        id: "at123-e4",
        obj: 3,
        q: "Find the focus of `(y − 2)² = 8(x + 1)`.",
        answer: { kind: "vector", values: [1, 2] },
        solution: "Vertex `(−1, 2)`, `p = 2`, opening right: focus `(1, 2)`.",
      },
      { t: "h", text: "Applications", obj: 4 },
      {
        t: "predict",
        id: "at123-wide",
        q: "Increasing |p| makes the parabola…",
        options: ["narrower", "wider", "shift up", "open the other way"],
        answer: 1,
        explain: "`y = x²/(4p)`: a larger p divides by more, so it rises more slowly: wider.",
      },
      {
        t: "exercise",
        id: "at123-e5",
        obj: 4,
        q: "A satellite dish is 6 m across and 1 m deep. How far from the vertex should the receiver be (at the focus), in metres?",
        answer: { kind: "number", value: 2.25 },
        hint: "Use `x² = 4py` with the rim point `(3, 1)`.",
        solution: "`9 = 4p(1)`, so `p = 2.25` m.",
      },
      {
        t: "life",
        items: [
          { title: "Telescopes", text: "Parabolic mirrors focus starlight to a point without the blur a spherical mirror gives." },
          { title: "Solar cookers", text: "Parabolic troughs concentrate sunlight on a pipe at the focal line." },
          { title: "Bridges", text: "The cables of a suspension bridge carrying an even load hang as parabolas." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 12.4 */
  "at-12-4": {
    minutes: 40,
    palette: { curve: "sky", axes: "amber", kind: "lime" },
    terms: [
      { term: "General form", def: "Ax² + Bxy + Cy² + Dx + Ey + F = 0." },
      { term: "Rotation of axes", def: "x = x′cos θ − y′sin θ, y = x′sin θ + y′cos θ." },
      { term: "Angle that removes xy", def: "cot 2θ = (A − C)/B." },
      { term: "Discriminant test", def: "B² − 4AC < 0: ellipse (circle if B = 0, A = C); = 0: parabola; > 0: hyperbola." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "`xy = 1` is a hyperbola, but tilted 45°, so its equation looks nothing like the standard forms. The `xy` term is the sign of a tilt. Turn your head (or the axes) by the right angle and it straightens out.",
      },
      { t: "h", text: "Identifying conics from the general form", obj: 1 },
      {
        t: "p",
        text: "With no xy term (B = 0), compare A and C. Same sign means an ellipse (a circle if A = C). Opposite signs mean a hyperbola. If one of them is 0, it's a parabola.",
      },
      {
        t: "exercise",
        id: "at124-e1",
        obj: 1,
        q: "`4x² + 9y² − 16x = 0` is a…",
        answer: { kind: "choice", options: ["circle", "ellipse", "parabola", "hyperbola"], correct: 1 },
        solution: "A and C are both positive and unequal: an ellipse.",
      },
      {
        t: "exercise",
        id: "at124-e2",
        obj: 1,
        q: "`x² − 4y² + 2x = 3` is a…",
        answer: { kind: "choice", options: ["circle", "ellipse", "parabola", "hyperbola"], correct: 3 },
        solution: "A and C have opposite signs: a hyperbola.",
      },
      { t: "h", text: "Rotation of axes formulas", obj: 2 },
      {
        t: "p",
        text: "Rotating the axes by θ gives new coordinates `x′ = x cos θ + y sin θ` and `y′ = −x sin θ + y cos θ`. Equivalently `x = x′cos θ − y′sin θ`, `y = x′sin θ + y′cos θ`, which is what you substitute into the equation.",
      },
      {
        t: "exercise",
        id: "at124-e3",
        obj: 2,
        q: "Rotate the axes by 45°. What are the new coordinates `(x′, y′)` of the point `(1, 0)`? (Exact.)",
        answer: { kind: "vector", values: [R2 / 2, -R2 / 2] },
        canonical: "√2/2, -√2/2",
        solution: "`x′ = cos 45° = √2/2`, `y′ = −sin 45° = −√2/2`.",
      },
      { t: "h", text: "Writing rotated conics in standard form", obj: 3 },
      {
        t: "p",
        text: "Choose θ with `cot 2θ = (A − C)/B`; substituting the rotation formulas then makes the x′y′ term vanish, leaving a standard conic in x′ and y′.",
      },
      { t: "visual", v: "rotated-conic", caption: "Change A, B, C and F. The dashed axes are the rotated x′ and y′." },
      {
        t: "notice",
        items: [
          "{{=eq}}: B² − 4AC = {{=disc}}, so it's a {{=kind}}. Rotating the axes by {{=theta}}° removes the xy term.",
          "Set B = 0: no tilt, so the rotated axes line up with the usual ones.",
          "Keep A = C and change B: the conic always tilts by 45°.",
        ],
      },
      {
        t: "exercise",
        id: "at124-e4",
        obj: 3,
        q: "Through what angle (degrees, between 0 and 90) should the axes be rotated to remove the xy term from `x² + 2√3xy + 3y² = 16`?",
        answer: { kind: "number", value: 60 },
        solution: "`cot 2θ = (1 − 3)/(2√3) = −1/√3`, so `2θ = 120°` and `θ = 60°`.",
      },
      { t: "h", text: "Identifying conics without rotating", obj: 4 },
      {
        t: "p",
        text: "The discriminant `B² − 4AC` doesn't change under rotation, so it identifies the conic directly: negative means an ellipse, zero a parabola, positive a hyperbola (assuming the conic is non-degenerate).",
      },
      {
        t: "predict",
        id: "at124-xy",
        q: "What kind of conic is `xy = 1`?",
        options: ["Ellipse", "Parabola", "Hyperbola", "Circle"],
        answer: 2,
        explain: "`A = C = 0`, `B = 1`: `B² − 4AC = 1 > 0`. A hyperbola, tilted 45°.",
      },
      {
        t: "exercise",
        id: "at124-e5",
        obj: 4,
        q: "`2x² + 3xy + y² − 5 = 0` is a…",
        answer: { kind: "choice", options: ["ellipse", "parabola", "hyperbola"], correct: 2 },
        solution: "`9 − 8 = 1 > 0`: hyperbola.",
      },
      {
        t: "exercise",
        id: "at124-e6",
        obj: 4,
        q: "`x² + xy + y² = 1` is a…",
        answer: { kind: "choice", options: ["ellipse", "parabola", "hyperbola"], correct: 0 },
        solution: "`1 − 4 = −3 < 0`: ellipse.",
      },
      {
        t: "life",
        items: [
          { title: "Statistics", text: "Contours of a correlated normal distribution are tilted ellipses; rotating to remove xy finds the principal axes (MML chapter 10)." },
          { title: "Engineering", text: "Stress analysis rotates axes to find the principal stresses in a material." },
          { title: "Graphics", text: "Drawing a rotated ellipse on screen applies exactly these formulas." },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 12.5 */
  "at-12-5": {
    minutes: 35,
    palette: { curve: "sky", focus: "amber", directrix: "violet" },
    terms: [
      { term: "Eccentricity e", def: "The ratio PF/PD for every point P: distance to the focus over distance to the directrix." },
      { term: "Polar form of a conic", def: "r = ep/(1 ± e cos θ) or r = ep/(1 ± e sin θ), focus at the pole." },
      { term: "Classification by e", def: "e < 1 ellipse, e = 1 parabola, e > 1 hyperbola." },
    ],
    blocks: [
      {
        t: "wonder",
        text: "Ellipse, parabola and hyperbola were three separate definitions. One number unites them. Slide it from 0.5 to 1 to 1.5 and the same equation morphs from an orbit into a dish into a fly-by.",
      },
      { t: "h", text: "Identifying a conic in polar form", obj: 1 },
      {
        t: "p",
        text: "Put the focus at the pole. Then every conic is `r = ep/(1 ± e cos θ)` (or with sin θ), where p is the focus-to-directrix distance and e the **eccentricity**. To read e, make the constant in the denominator 1: divide top and bottom by it.",
      },
      {
        t: "exercise",
        id: "at125-e1",
        obj: 1,
        q: "`r = 4/(1 − 2 cos θ)` is a…",
        answer: { kind: "choice", options: ["ellipse", "parabola", "hyperbola"], correct: 2 },
        solution: "`e = 2 > 1`: hyperbola.",
      },
      {
        t: "exercise",
        id: "at125-e2",
        obj: 1,
        q: "Find the eccentricity of `r = 6/(3 + 2 sin θ)`.",
        answer: { kind: "number", value: 2 / 3 },
        canonical: "2/3",
        hint: "Divide top and bottom by 3.",
        solution: "`r = 2/(1 + (2/3) sin θ)`: `e = 2/3`, an ellipse.",
      },
      { t: "h", text: "Graphing polar conics", obj: 2 },
      { t: "visual", v: "polar-conic", caption: "Slide the eccentricity through 1. The ratio PF/PD always equals e." },
      {
        t: "notice",
        items: [
          "{{=eq}}: e = {{=e}}, a {{=kind}}. For the test point, PF/PD = {{=ratio}}.",
          "Slide e up to exactly 1: the far end of the ellipse runs off to infinity and it opens into a parabola.",
          "Past 1, a second branch appears on the far side of the directrix: a hyperbola.",
        ],
      },
      {
        t: "exercise",
        id: "at125-e3",
        obj: 2,
        q: "`r = 3/(1 − cos θ)` is a parabola. How far is its vertex from the focus? (It's at θ = π.)",
        answer: { kind: "number", value: 1.5 },
        solution: "`r(π) = 3/(1 + 1) = 1.5`.",
      },
      { t: "h", text: "Conics from a focus and a directrix", obj: 3 },
      {
        t: "p",
        text: "A conic is every point P whose distance to the focus F is e times its distance to the directrix D: `PF = e · PD`. Writing that in polar coordinates, with the focus at the pole and the directrix `x = p`, gives `r = ep/(1 + e cos θ)`.",
      },
      {
        t: "predict",
        id: "at125-one",
        q: "PF = PD for every point (e = 1). The conic is…",
        options: ["an ellipse", "a parabola", "a hyperbola", "a circle"],
        answer: 1,
        explain: "Equidistant from focus and directrix: the definition of a parabola from 12.3.",
      },
      {
        t: "exercise",
        id: "at125-e4",
        obj: 3,
        q: "A conic has focus at the pole, e = 1/2, and directrix x = 4, so `r = 2/(1 + 0.5 cos θ)`. Find r at θ = 0.",
        answer: { kind: "number", value: 4 / 3 },
        canonical: "4/3",
        solution: "`2/1.5 = 4/3`.",
      },
      {
        t: "exercise",
        id: "at125-e5",
        obj: 3,
        q: "If PF/PD = 1.5 for every point on a conic, it is…",
        answer: { kind: "choice", options: ["an ellipse", "a parabola", "a hyperbola"], correct: 2 },
        solution: "`e = 1.5 > 1`: a hyperbola.",
      },
      {
        t: "life",
        items: [
          { title: "Orbital mechanics", text: "Space agencies describe every orbit by its eccentricity: Earth's is about 0.017, Halley's Comet's about 0.97." },
          { title: "Mission design", text: "A spacecraft's speed decides its e: below escape speed an ellipse, exactly at it a parabola, above it a hyperbola." },
          { title: "History", text: "Apollonius named the ellipse, parabola and hyperbola over 2000 years ago; Kepler showed planets need them." },
        ],
      },
    ],
  },
};
