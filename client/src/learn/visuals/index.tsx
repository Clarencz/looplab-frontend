import type { ComponentType } from "react";
import { DerivativeLab } from "@/components/labs/DerivativeLab";
import { MatrixLab } from "@/components/labs/MatrixLab";
import { ProbabilityLab } from "@/components/labs/ProbabilityLab";
import { UnitCircleLab } from "@/components/labs/UnitCircleLab";
import { AreaSum, BoxFold, CurveSecant, ZoomLens } from "./change";
import { BalanceBeam, CoinRuns, PeopleGrid, ResidualSquares } from "./chanceData";
import { FunctionMachine, LineFamily, SlopeTriangle } from "./functions";
import { DotShadow, EigenSpin, VectorAdd } from "./space";
import { OddSquares, PrimePattern, RadianWrap } from "./trigProof";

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
};
