import type { ComponentType } from "react";
import { DerivativeLab } from "@/components/labs/DerivativeLab";
import { MatrixLab } from "@/components/labs/MatrixLab";
import { ProbabilityLab } from "@/components/labs/ProbabilityLab";
import { UnitCircleLab } from "@/components/labs/UnitCircleLab";
import { AreaSum, BoxFold, CurveSecant, ZoomLens } from "./change";
import { BalanceBeam, CoinRuns, PeopleGrid, ResidualSquares } from "./chanceData";
import { FunctionMachine, LineFamily, SlopeTriangle } from "./functions";
import { Arrangements, IntervalNet, PayoffGame } from "./chanceMore";
import { GrowthRace, ParabolaShape, SeriesStack } from "./growth";
import { CirclePythagoras, PrimeEscape, TruthSwitches } from "./logicTrig";
import { DotShadow, EigenSpin, VectorAdd } from "./space";
import { AreaAccumulator, HillWalker, LinesMeet } from "./systemsCalc";
import { OddSquares, PrimePattern, RadianWrap } from "./trigProof";
import { ComplexPlane, DistanceMidpoint, ExtraneousRoot, InequalityLine, LinePair, PlanCompare, QuadRoots } from "@/book/visuals/ch2";
import { AbsV, ComposeMachine, InverseMirror, LineTests, Piecewise, RateWindow, Transform } from "@/book/visuals/ch3";
import { BestFit, ModelBuilder, SlopeRate } from "@/book/visuals/ch4";
import { Asymptotes, EndBehavior, Multiplicity, SyntheticDivision, Variation, VertexForm, ZeroHunt } from "@/book/visuals/ch5";
import { CompoundInterest, ExpFit, ExpGraph, ExpSolve, GrowthModels, LogGraph, LogRuler, SlideRule } from "@/book/visuals/ch6";
import { AngleDial, RightTriangle, SixFunctions, UnitCircle } from "@/book/visuals/ch7";
import { InverseTrig, Sinusoid, TrigGraphs } from "@/book/visuals/ch8";
import { AngleSum, Beats, DoubleAngle, IdentityCheck, TrigSolve } from "@/book/visuals/ch9";
import { ComplexPolar, LawOfCosines, LawOfSines, Parametric, PolarGraph, PolarPoint, Vectors } from "@/book/visuals/ch10";
import { MatrixGrid, NonlinearSystem, PartialFractions, RowReduce, System2 } from "@/book/visuals/ch11";
import { Ellipse, Hyperbola, ParabolaFocus, PolarConic, RotatedConic } from "@/book/visuals/ch12";
import { ArithGeo, Counting, DiceGrid, Pascal, SequencePlot, SeriesSum } from "@/book/visuals/ch13";
import { Hyperbolic, PowerRace } from "@/book/visuals/ca1-1";
import { AreaRects, EpsilonDelta, LimitProbe, SecantTangent, Squeeze } from "@/book/visuals/ca1-2";
import { ChainRule, DerivativeGraph, ESlope, ImplicitTangent, InverseSlope, Motion, ProductRule } from "@/book/visuals/ca1-3";
import { AntiderivFamily, ExtremaInterval, LHopital, Linearization, MeanValue, Newton, OptimizeBox, SlidingLadder } from "@/book/visuals/ca1-4";
import { Accumulation, ArctanArea, LnArea, NetArea, NetChange, Substitution } from "@/book/visuals/ca1-5";
import { ArcLength, Balance, BetweenCurves, DiskWasher, Shells, WorkSpring } from "@/book/visuals/ca1-6";
import { CoverUp, ImproperTail, NumericRules, PartsArea, TableCheck, TrigPowers, TrigSubTriangle } from "@/book/visuals/ca2-3";
import { Cooling, IntegratingFactor, Logistic, SlopeField, SolutionCheck } from "@/book/visuals/ca2-4";
import { AlternatingSums, CompareSeries, IntegralTest, PartialSums, RatioRoot, SeqLimit } from "@/book/visuals/ca2-5";
import { AreaModel, ExponentTiles, FactorHunt, HoleGraph, NumberNest, OpOrder, RootSquare, ScaleDial, SquareCut } from "@/book/visuals/ch1";

/** Every picture a lesson can place, by id. The four original labs are "bench" pictures. */
export const VISUALS: Record<string, { component: ComponentType; bench?: boolean }> = {
  "function-machine": { component: FunctionMachine },
  "slope-triangle": { component: SlopeTriangle },
  "line-family": { component: LineFamily },
  "radian-wrap": { component: RadianWrap },
  "unit-circle-lab": { component: UnitCircleLab, bench: true },
  "prime-pattern": { component: PrimePattern },
  "odd-squares": { component: OddSquares },
  "curve-secant": { component: CurveSecant },
  "zoom-lens": { component: ZoomLens },
  "derivative-lab": { component: DerivativeLab, bench: true },
  "box-fold": { component: BoxFold },
  "area-sum": { component: AreaSum },
  "vector-add": { component: VectorAdd },
  "matrix-lab": { component: MatrixLab, bench: true },
  "dot-shadow": { component: DotShadow },
  "eigen-spin": { component: EigenSpin },
  "coin-runs": { component: CoinRuns },
  "people-grid": { component: PeopleGrid },
  "probability-lab": { component: ProbabilityLab, bench: true },
  "balance-beam": { component: BalanceBeam },
  "residual-squares": { component: ResidualSquares },
  "parabola-shape": { component: ParabolaShape },
  "growth-race": { component: GrowthRace },
  "series-stack": { component: SeriesStack },
  "truth-switches": { component: TruthSwitches },
  "prime-escape": { component: PrimeEscape },
  "circle-pythagoras": { component: CirclePythagoras },
  "lines-meet": { component: LinesMeet },
  "area-accumulator": { component: AreaAccumulator },
  "hill-walker": { component: HillWalker },
  "arrangements": { component: Arrangements },
  "payoff-game": { component: PayoffGame },
  "interval-net": { component: IntervalNet },
  // Book: Algebra & Trigonometry, chapter 1
  "number-nest": { component: NumberNest },
  "op-order": { component: OpOrder },
  "exponent-tiles": { component: ExponentTiles },
  "scale-dial": { component: ScaleDial },
  "root-square": { component: RootSquare },
  "area-model": { component: AreaModel },
  "factor-hunt": { component: FactorHunt },
  "square-cut": { component: SquareCut },
  "hole-graph": { component: HoleGraph },
  "distance-midpoint": { component: DistanceMidpoint },
  "line-pair": { component: LinePair },
  "plan-compare": { component: PlanCompare },
  "complex-plane": { component: ComplexPlane },
  "quad-roots": { component: QuadRoots },
  "extraneous-root": { component: ExtraneousRoot },
  "inequality-line": { component: InequalityLine },
  "line-tests": { component: LineTests },
  "piecewise": { component: Piecewise },
  "rate-window": { component: RateWindow },
  "compose-machine": { component: ComposeMachine },
  "transform": { component: Transform },
  "abs-v": { component: AbsV },
  "inverse-mirror": { component: InverseMirror },
  "slope-rate": { component: SlopeRate },
  "model-builder": { component: ModelBuilder },
  "best-fit": { component: BestFit },
  "vertex-form": { component: VertexForm },
  "end-behavior": { component: EndBehavior },
  "multiplicity": { component: Multiplicity },
  "synthetic-division": { component: SyntheticDivision },
  "zero-hunt": { component: ZeroHunt },
  "asymptotes": { component: Asymptotes },
  "variation": { component: Variation },
  "compound-interest": { component: CompoundInterest },
  "exp-graph": { component: ExpGraph },
  "log-ruler": { component: LogRuler },
  "log-graph": { component: LogGraph },
  "slide-rule": { component: SlideRule },
  "exp-solve": { component: ExpSolve },
  "growth-models": { component: GrowthModels },
  "exp-fit": { component: ExpFit },
  "angle-dial": { component: AngleDial },
  "right-triangle": { component: RightTriangle },
  "unit-circle": { component: UnitCircle },
  "six-functions": { component: SixFunctions },
  "sinusoid": { component: Sinusoid },
  "trig-graphs": { component: TrigGraphs },
  "inverse-trig": { component: InverseTrig },
  "identity-check": { component: IdentityCheck },
  "angle-sum": { component: AngleSum },
  "double-angle": { component: DoubleAngle },
  "beats": { component: Beats },
  "trig-solve": { component: TrigSolve },
  "law-of-sines": { component: LawOfSines },
  "law-of-cosines": { component: LawOfCosines },
  "polar-point": { component: PolarPoint },
  "polar-graph": { component: PolarGraph },
  "complex-polar": { component: ComplexPolar },
  "parametric": { component: Parametric },
  "vectors": { component: Vectors },
  "system-2": { component: System2 },
  "row-reduce": { component: RowReduce },
  "nonlinear-system": { component: NonlinearSystem },
  "partial-fractions": { component: PartialFractions },
  "matrix-grid": { component: MatrixGrid },
  "ellipse": { component: Ellipse },
  "hyperbola": { component: Hyperbola },
  "parabola-focus": { component: ParabolaFocus },
  "rotated-conic": { component: RotatedConic },
  "polar-conic": { component: PolarConic },
  "sequence-plot": { component: SequencePlot },
  "arith-geo": { component: ArithGeo },
  "series-sum": { component: SeriesSum },
  "counting": { component: Counting },
  "pascal": { component: Pascal },
  "dice-grid": { component: DiceGrid },
  "power-race": { component: PowerRace },
  "hyperbolic": { component: Hyperbolic },
  "secant-tangent": { component: SecantTangent },
  "area-rects": { component: AreaRects },
  "limit-probe": { component: LimitProbe },
  "squeeze": { component: Squeeze },
  "epsilon-delta": { component: EpsilonDelta },
  "derivative-graph": { component: DerivativeGraph },
  "product-rule": { component: ProductRule },
  "motion": { component: Motion },
  "chain-rule": { component: ChainRule },
  "inverse-slope": { component: InverseSlope },
  "implicit-tangent": { component: ImplicitTangent },
  "e-slope": { component: ESlope },
  "sliding-ladder": { component: SlidingLadder },
  "linearization": { component: Linearization },
  "extrema-interval": { component: ExtremaInterval },
  "mean-value": { component: MeanValue },
  "optimize-box": { component: OptimizeBox },
  "lhopital": { component: LHopital },
  "newton": { component: Newton },
  "antideriv-family": { component: AntiderivFamily },
  "net-area": { component: NetArea },
  "accumulation": { component: Accumulation },
  "net-change": { component: NetChange },
  "substitution": { component: Substitution },
  "ln-area": { component: LnArea },
  "arctan-area": { component: ArctanArea },
  "between-curves": { component: BetweenCurves },
  "disk-washer": { component: DiskWasher },
  "shells": { component: Shells },
  "arc-length": { component: ArcLength },
  "work-spring": { component: WorkSpring },
  "balance": { component: Balance },
  "parts-area": { component: PartsArea },
  "trig-powers": { component: TrigPowers },
  "trig-sub": { component: TrigSubTriangle },
  "cover-up": { component: CoverUp },
  "table-check": { component: TableCheck },
  "numeric-rules": { component: NumericRules },
  "improper-tail": { component: ImproperTail },
  "solution-check": { component: SolutionCheck },
  "slope-field": { component: SlopeField },
  "cooling": { component: Cooling },
  "logistic": { component: Logistic },
  "integrating-factor": { component: IntegratingFactor },
  "seq-limit": { component: SeqLimit },
  "partial-sums": { component: PartialSums },
  "integral-test": { component: IntegralTest },
  "compare-series": { component: CompareSeries },
  "alternating-sums": { component: AlternatingSums },
  "ratio-root": { component: RatioRoot },
};
