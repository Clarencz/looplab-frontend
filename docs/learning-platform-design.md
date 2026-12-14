# MathematLab: Online Maths Teaching Design

How MathematLab teaches maths online, structured around the two reference roadmaps. Learning comes first: you meet each idea as an interactive lesson, then practise it in the Dojo (modelled on what makes pwn.college so learnable), then experiment freely in the Workspace.

## 0. Learning first: one flow instead of separate silos

The site used to be five separate places: Labs, Wolfram, Dojo, Challenges and Curriculum. None of them told you what to learn next or why. They are now one flow with three places:

| Place | Route | Job |
|---|---|---|
| **Learn** | `/learn`, `/learn/:concept` | A map of concepts. Each concept is a short lesson built around a picture you control. |
| **Practice** | `/dojo/…` | Problems generated for each learner and checked exactly. Every lesson links to its module, and every module links back to the lessons that teach it. |
| **Workspace** | `/workspace` | A grapher and a calculator terminal for open-ended experiments. |

The old addresses redirect: `/labs?lab=calculus` goes to `/learn/derivative` (and likewise for the others), `/wolfram` to `/workspace`, `/challenges` and `/curriculum` to `/learn`. The four original labs were not thrown away. They appear as "lab bench" pictures inside the lessons that explain them.

**The map.** Concepts are grouped into seven *lines* that follow the roadmap order: Numbers & Functions, Reasoning & Proof, Angles & Waves, Space, Change, Chance, Data. Each concept lists what it `buildsOn`, which may be on another line. Those links are the interchanges, so the map shows, for example, that the derivative borrows slope and least squares borrows the derivative. A recommended path (`PATH`) is a topological sort that prefers line order. A concept with no lesson yet stays on the map, marked dashed, with links to the best free reading, so the map is complete even where the lessons aren't.

**A lesson's order.** Each lesson runs in this order:
1. **Wonder:** a real question.
2. **Play:** a picture you drag or slide.
3. **Notice:** prompts that quote the picture's *live* numbers.
4. **Predict:** you commit to a guess before the answer is revealed. Guesses are stored, so they stay honest.
5. **Name it:** only now the definition and the formula.
6. **Worked example:** revealed step by step.
7. **Where you'll meet it:** real-world uses.
8. **Mark as understood:** this lights up the station on the map.
9. **Practise:** links into the Dojo.

**A reactive document.** Lessons are data (`client/src/learn/content/*.ts`), written in a small markup:
- `{{=name}}` shows a value that the picture publishes live (`usePublish`).
- `{{key|word}}` colour-links a word to a meaning. Hovering the word, or the same symbol in the formula, thickens that part of the picture (`useEmphasis`).
- `[[concept|label]]` links to another stop.

`client/src/learn/content.test.ts` checks the content:
- Every link resolves, and every picture exists.
- Every colour key is defined in the lesson's palette.
- Every prediction's answer is one of its options.
- Every lesson has a picture, a prediction and a definition.
- Prerequisites come before the concepts that need them on the path.

```
client/src/learn/types.ts, palette.ts        Block / Concept / Trail model, shared colours
client/src/learn/LessonContext.tsx           live values + hover highlight shared by text, formula and picture
client/src/learn/Markup.tsx, Blocks.tsx      lesson markup and block renderers (predict, example, formula, …)
client/src/learn/kit.tsx                     SVG kit: Stage/frame, Plot, draggable Handle, Seg, Slider, Readout
client/src/learn/visuals/*.tsx               the pictures (function machine, slope triangle, zoom lens, eigen spin, Bayes grid, …)
client/src/learn/content/*.ts                the concepts and lessons; index.ts holds trails, PATH, leadsTo, conceptsForModule
client/src/contexts/LearnProgressContext.tsx visited / understood / predictions (localStorage, same backend path as the Dojo later)
client/src/pages/{LearnMapPage,LessonPage,WorkspacePage,Home}.tsx
```

**Adding a lesson:**
1. Add `blocks` to a planned concept, or add a new concept to a line.
2. If it needs a new picture, write it with the kit and register it in `visuals/index.tsx`.
3. Run `pnpm test`.

The backend plan below covers learning progress as well. Add `lesson_progress(user_id, concept_id, visited_at, understood_at)` and `predictions(user_id, predict_id, choice, at)`. Predictions also tell us which misconceptions are common.

## 0b. The book terminal (`/book`)

The curriculum now follows authored books instead of invented lessons. The reading order is OpenStax *Algebra and Trigonometry 2e* → *Calculus* Vol 1–3 → *Introductory Statistics 2e*, then the structure of Deisenroth, Faisal & Ong, *Mathematics for Machine Learning*. Chapter titles, section titles and learning objectives come from the books (checked against openstax.org and mml-book.github.io). The OpenStax titles are CC BY-NC-SA and MML is not openly licensed, so lesson text, instruments and exercises are original; each section links to its source.

It's presented as a dark, keyboard-first terminal: a command line (section codes like `1.3`, search, verbs, arithmetic), a ticker of your own mastery per section with this session's movement, and a three-pane workstation (contents + objectives | lesson | live Watch readings with sparklines, event log, terms).

```
client/src/book/library.ts            BOOKS (all chapters), sections + objectives, LESSONS, lookups
client/src/book/lessons/at1.ts        AT ch. 1, sections 1.1–1.6
client/src/book/visuals/ch1.tsx       the chapter's instruments (theme via --lab-* CSS variables)
client/src/book/check.ts              exercise checking = Dojo checker + answer-form rules
client/src/book/BookProgressContext   solved / attempts / log, session baseline for the ticker
client/src/terminal/*                 shell, command bar, terminal block renderer
client/src/pages/Book{Library,Section}Page.tsx
```

Exercises carry the objective they evidence (`obj`). A section's mastery is the share of its exercises solved. `book.test.ts` checks that every objective has a heading and an exercise, that every canonical answer passes, and that typing the question back fails when a form (expanded, factored, simplest radical…) is asked for.

**Adding a chapter:** list its sections and objectives in `library.ts` (from the book), write `lessons/<book><ch>.ts`, add instruments, then run `pnpm test`.

## 1. Inputs

### Roadmap A: "Learn maths from zero: the free resources"
One subject at a time, start to finish:

1. **School maths** (Khan Academy Algebra 1 → Algebra 2 → Trigonometry → Precalculus). Take the course challenge first and skip what you know.
2. **What a proof is** (Hammack, *Book of Proof*). It comes before any new topic, because every book past calculus is written in proofs.
3. **Linear algebra** (Strang, MIT 18.06; practice with 18.06SC).
4. **Calculus** (MIT 18.01SC → 18.02SC).
5. **Probability** (Harvard Stat 110).
6. **Statistics** (MIT 18.05).

Practice advice:
- Work a bit past your level (Project Euler).
- Use tools that check every step (*Real Analysis, The Game*).
- Prove things yourself before reading the classic proof (Euclid's primes).
- Struggle about twenty minutes, then ask for a **hint, not the answer**. In Bastani et al. (PNAS 2025), students who practised with an answer-giving AI tutor scored 17% lower on the exam; with a hint-only tutor that drop largely disappeared.

The thesis: **"Self-study doesn't die from bad lectures. It dies when you have no way to check your own work."**

### Roadmap B: "Mathematics for ML"
Khan Academy (linear algebra, calculus), Math Is Fun and xaktly for quick gap-filling, MIT probability and statistics, Seeing Theory (visual probability), 3Blue1Brown (intuition), and the free *Mathematics for Machine Learning* book.

### pwn.college: what makes it so learnable
Sources: the open-source platform repo (`pwncollege/dojo`, including `docs/challenge.md` and `docs/architecture.md`) and how the platform works in use. pwn.college itself wasn't reachable from the build environment.

| pwn.college mechanic | Why it works |
|---|---|
| **Dojo → module → challenge** hierarchy; a module is a lecture (video + slides) next to a list of small challenges | You learn something and use it within minutes. Each challenge is one small step. |
| **A real environment per challenge** (a container with a terminal, VS Code or desktop in the browser) | You *do* the thing instead of reading about it. The environment is the teacher. |
| **Per-user flags** (a student-specific `/flag`) | You can't copy an answer. The only way to get the flag is to solve it, and verification is instant and exact. |
| **Binary, permanent progress**: solved or not, no failing state, no penalty for wrong attempts | It's safe to experiment, and you're never "behind". |
| **Many tiny levels**, often twinned: X.0 explains what's going on, X.1 is the same task without help | A built-in ladder from guided to independent practice. |
| **Belts and ranks** for finishing dojos; scoreboards | Visible long-term progress and motivation. |
| **Practice / privileged mode** | You can retry and debug without affecting graded state. |
| **Help that gives hints, not answers** (community; later an AI "sensei") | You keep the struggle that produces learning. |
| **Dojos are git repos** that anyone can author and host | Content scales beyond the core team, and courses can add access codes and deadlines. |

## 2. Design principles
Each principle combines a pwn.college mechanic with the roadmaps' advice:

1. **Learn → Do → Check, in one screen.** Every module shows its study material (lectures, readings, visuals, a MathematLab lab) next to its challenges and a live workspace.
2. **Problems are yours alone.** Every challenge is a *generator*. Parameters come from a seed of (learner, challenge, practice roll), so each learner gets different numbers, the way each pwn.college student gets a different flag. Answers have to be computed, not copied.
3. **Exact, instant checking.** Answers are checked as numbers (fractions, `sqrt`, `pi` allowed), vectors, unordered sets, formulas (by evaluating at sample points, optionally up to +C), multiple choice, proof-line orderings, or "any value with property P" (counterexamples).
4. **Guided twin, then solo** (X.0 / X.1). Guided levels reveal scaffolded steps one at a time. Solo levels don't. The solo levels double as the roadmap's "course challenge": skip ahead if you can solve them.
5. **Struggle first; hints, not answers.** Hint tiers unlock after time on the problem *or* honest wrong attempts. Wrong answers get formative feedback ("right size, wrong sign", "3 of 4 entries right", "your formula gives 4.1 where it should give 7.3 at x = 1.2") but never the answer. The worked solution appears only after solving.
6. **Solved is permanent; practice is free.** After solving, "Practice with new numbers" re-rolls the instance without touching progress.
7. **Nothing is locked.** The roadmap order is a recommendation ("best after…"), never a gate.
8. **Belts mark roadmap stages:** White (school maths) → Yellow (+proofs) → Orange (+linear algebra) → Green (+calculus) → Blue (+probability & statistics) → Black (everything, electives included).

## 3. Curriculum map
| Step | Dojo | Modules | Primary resources |
|---|---|---|---|
| 1 | School Maths, Repaired | Linear equations · Quadratics, exponents & logs · Trigonometry *(Unit Circle Lab)* · Functions & sequences | Khan Academy, Math Is Fun, xaktly |
| 2 | What Is a Proof? | Logic & quantifiers · Counterexamples & induction · Writing proofs (Parsons problems) | Book of Proof, Real Analysis The Game, Project Euler |
| 3 | Linear Algebra | Vectors · Matrices *(Matrix Lab)* · Solving Ax = b · Eigenvalues | MIT 18.06 / 18.06SC, 3Blue1Brown, MML ch. 4 |
| 4 | Calculus | Derivatives *(Derivative Lab)* · Integration · Optimisation · Many variables & gradients | MIT 18.01SC / 18.02SC, 3Blue1Brown, MML ch. 5 |
| 5 | Probability | Counting · Conditional & Bayes · Distributions *(Probability Lab)* · Expectation | Harvard Stat 110, Seeing Theory, MIT RES.6-012 |
| 6 | Statistics | Describing data · Estimation & testing · Least squares | MIT 18.05, Seeing Theory, MML ch. 9 |
| Elective | Mathematics for ML | Neurons & activations · Losses & training | MML book, 3Blue1Brown neural networks |
| Elective | Number Theory & Crypto | Modular arithmetic (incl. a generalised Project Euler #1) · RSA | Book of Proof, Project Euler |

That's 8 dojos, 26 modules and 123 challenges, each one randomized per learner.

**Proofs can be checked by machine** with formats that keep the learner thinking:
- **Truth tables:** count the true rows of a random formula.
- **Quantifier negation:** pick the correct negation.
- **Counterexample hunts:** any valid witness is accepted, so `n² + n + 41` has to be actually broken.
- **Closed forms** that an induction proof would confirm.
- **Parsons problems:** order the shuffled lines of Euclid's proof, √2's irrationality, a parity proof or an induction. Euclid's challenge asks you to try the proof on paper first, as Roadmap A suggests.

## 4. What is implemented (this branch)
```
shared/math/engine.ts      safe parser/evaluator (implicit multiplication, unicode input, stats/number-theory functions)
shared/math/terminal.ts    the workspace language: variables, ans, deriv/integrate/solve/table/factor
shared/dojo/types.ts       content model: DojoDef → ModuleDef → ChallengeDef(generate) → ChallengeInstance
shared/dojo/rng.ts         seeded RNG; instanceKey(learner, dojo, module, challenge, roll)
shared/dojo/check.ts       answer checking + formative feedback
shared/dojo/content/*.ts   the 8 dojos
shared/dojo/catalog.ts     ordering, belts, lookups, generateInstance
client/src/contexts/DojoProgressContext.tsx   progress + attempt log behind a ProgressStore interface (localStorage today)
client/src/lib/hintPolicy.ts                  struggle-first hint unlocking
client/src/components/dojo/*                  ChallengePanel, MathWorkspace, AnswerInput, …
client/src/pages/Dojo*.tsx                    /dojo, /dojo/:dojo, /dojo/:dojo/:module?c=challenge
```
`pnpm test` runs every challenge generator for 250 learners and checks four things:
- No NaN or undefined appears in any text.
- The canonical answer passes the checker.
- An off-by-one answer or a wrong formula is rejected.
- Different learners get different numbers.

### Authoring a challenge
```ts
...level(2, "slope", "Slope Between Two Points",
  ["Slope is rise over run.", "Keep the order the same top and bottom."],   // hint tiers
  (rng) => {
    const x1 = rng.int(-6, 6), y1 = rng.int(-6, 6);
    const x2 = x1 + rng.nonZero(-6, 6), y2 = y1 + rng.nonZero(-9, 9);
    return {
      statement: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
      answer: { kind: "number", value: (y2 - y1) / (x2 - x1) },
      steps: [/* guided scaffold */],
      solution: "…",                       // shown only after solving
      canonical: frac(y2 - y1, x2 - x1),   // must pass the checker (enforced by tests)
    };
  }),
```
`level()` produces the guided `2.0` and solo `2.1` pair. Use `single()` for one-off capstones.

## 5. Backend design (next phase)
This builds on the earlier backend evaluation (Supabase plus a few server functions, growing into Express + tRPC + Drizzle as needed).

**Known limitation of the current build:** generators and answers ship in the browser bundle, so a determined learner could read answers from DevTools. That's acceptable while progress is local and ungraded. It is the first thing to fix before scoreboards or course grades. pwn.college keeps the flag where the student can't read it; we keep the answer on the server.

### Move generation and checking server-side
`shared/` is already server-safe (no DOM, no React). The server imports the same catalog:

| Endpoint | Does |
|---|---|
| `GET /api/dojos` | catalog without generators (names, modules, resources, challenge names) |
| `GET /api/instance/:dojo/:module/:challenge` | `generateInstance(userId, …, roll)` → statement, givens, answer *kind and format only*, steps if guided |
| `POST /api/submit` `{ key, roll, answer }` | regenerates the instance from the seed, `checkAnswer`, records the attempt, returns `{ correct, feedback }` |
| `POST /api/hint` `{ key }` | enforces the hint policy server-side, returns the next tier |
| `POST /api/reroll` `{ key }` | only after solved |
| `GET /api/solution/:key` | only if solved |
| `GET /api/scoreboard/:dojo` | weekly/all-time solves (opt-in display names) |

Seeds should use an HMAC of `(userId, challengeKey, roll)` with a server secret. Then a leaked catalog can't predict another learner's numbers, the equivalent of pwn.college's per-user flag secret.

### Data model (Postgres)
```
users(id, display_name, created_at, show_on_scoreboard)
solves(user_id, challenge_key, roll, solved_at)                       -- permanent, PK (user_id, challenge_key)
attempts(id, user_id, challenge_key, roll, correct, answer_hash, at)  -- full log for analytics
challenge_state(user_id, challenge_key, roll, started_at, hints_revealed, wrong_attempts)
courses(id, name, owner_id, access_code)                              -- pwn.college-style course mode
course_dojos(course_id, dojo_id, due_at)
enrollments(course_id, user_id, role)                                 -- student / TA / instructor
```
`ProgressStore` in `DojoProgressContext` becomes a server-backed implementation. On first sign-in, local progress is imported once by replaying the local attempt log.

### Later features
- **Course mode:** access codes on dojos, due dates and instructor dashboards (solves per student, where the class gets stuck).
- **"Sensei" AI help, hint-only by design:** it sees the statement, the learner's attempts and workspace history, never the canonical answer, and is limited to Socratic hints. Unlock it on the same struggle-first policy. This is exactly the setup the PNAS study found harmless.
- **Dojos as git repos:** a `dojo.yml` (id, name, modules, resources) plus challenge generator modules, imported by a CI job and rendered alongside built-in dojos, so teachers can publish their own.
- **Richer environments:** a notebook (Python/Pyodide) workspace for statistics and ML, and Lean in the browser for checked proofs (Real Analysis The Game style).
- **Community:** per-challenge discussion threads that hide spoilers until you've solved it.

## 6. Delivery phases
1. **Done:** the dojo engine, 8 dojos / 123 challenges, guided/solo levels, struggle-first hints, local progress and belts.
1b. **Done:** the learning-first restructure: a map of 33 concepts on 7 lines, Learn / Practice / Workspace as one flow, and an interactive lesson for every stop (33 lessons, 33 pictures).
1c. **Next content:** new stops where the roadmaps go further: complex numbers, matrix decompositions (SVD/PCA), the chain rule and backpropagation, hypothesis tests, Markov chains.
2. **Accounts and sync:** Supabase Auth plus the `solves`/`attempts` tables, with local progress imported on first sign-in.
3. **Server-side checking:** move generation and checking behind `/api/*` with HMAC seeds, then turn on scoreboards.
4. **Courses:** access codes, deadlines, instructor dashboards.
5. **Sensei hints and authoring:** the hint-only AI and git-hosted community dojos.
