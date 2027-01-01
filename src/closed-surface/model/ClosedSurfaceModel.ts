/**
 * ClosedSurfaceModel.ts
 *
 * One point charge and a cube centered on the origin. The charge moves in the
 * horizontal plane through the middle of the cube. Each face's flux comes from
 * the exact solid angle it fills as seen from the charge.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2, Vector2Property } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import { FLUX_PER_NANOCOULOMB, rectangleFlux } from "../../common/model/electrostatics.js";
import { BOX_SIZE_DEFAULT, BOX_SIZE_RANGE, CHARGE_DEFAULT, CHARGE_RANGE } from "../../GaussLawConstants.js";

export const BOX_FACES = ["left", "right", "front", "back", "bottom", "top"] as const;
type BoxFace = (typeof BOX_FACES)[number];
export type FaceFluxes = Readonly<Record<BoxFace, number>>;

export type ChargePlace = "inside" | "outside" | "onWall";
export type FluxSign = "positive" | "negative" | "zero";

/** Charge and wall positions both lie on a 0.05 m grid; this only absorbs rounding (m). */
const WALL_TOLERANCE = 1e-6;

/** Charge starts outside the right wall. */
const INITIAL_POSITION = new Vector2(0.8, 0.2);

/** Flux out of each face of a cube with the given half-edge (m), for a charge (nC) at height 0. @internal */
export function cubeFaceFluxes(charge: number, { x, y }: Vector2, half: number): FaceFluxes {
  const alongX = [-half - x, half - x] as const;
  const alongY = [-half - y, half - y] as const;
  const alongZ = [-half, half] as const;
  return {
    left: rectangleFlux(charge, half + x, alongY, alongZ),
    right: rectangleFlux(charge, half - x, alongY, alongZ),
    front: rectangleFlux(charge, half + y, alongX, alongZ),
    back: rectangleFlux(charge, half - y, alongX, alongZ),
    bottom: rectangleFlux(charge, half, alongX, alongY),
    top: rectangleFlux(charge, half, alongX, alongY),
  };
}

export class ClosedSurfaceModel implements TModel {
  /** Charge (nC). */
  public readonly chargeProperty = new NumberProperty(CHARGE_DEFAULT, { range: CHARGE_RANGE });
  /** Position of the charge (m): x to the right, y toward the back. */
  public readonly positionProperty = new Vector2Property(INITIAL_POSITION);
  /** Edge of the cube (m). */
  public readonly boxSizeProperty = new NumberProperty(BOX_SIZE_DEFAULT, { range: BOX_SIZE_RANGE });

  public readonly showFieldProperty = new BooleanProperty(true);
  public readonly alwaysShowTotalProperty = new BooleanProperty(false);

  /** Predicted sign of the total flux. */
  public readonly prediction = new ChoiceCheck<FluxSign>("positive");

  public readonly placeProperty: TReadOnlyProperty<ChargePlace>;
  /** Flux out of each face, or null while the charge is on a wall and the flux is not defined. */
  public readonly faceFluxesProperty: TReadOnlyProperty<FaceFluxes | null>;
  /** Sum of the faces, or null while it is not defined. */
  public readonly totalFluxProperty: TReadOnlyProperty<number | null>;
  /** True once the total has been asked for or a prediction has been checked. */
  public readonly isTotalShownProperty: TReadOnlyProperty<boolean>;

  public constructor() {
    this.placeProperty = new DerivedProperty([this.positionProperty, this.boxSizeProperty], ({ x, y }, size) => {
      const beyondWall = Math.max(Math.abs(x), Math.abs(y)) - size / 2;
      if (Math.abs(beyondWall) < WALL_TOLERANCE) {
        return "onWall";
      }
      return beyondWall < 0 ? "inside" : "outside";
    });
    this.faceFluxesProperty = new DerivedProperty(
      [this.chargeProperty, this.positionProperty, this.boxSizeProperty, this.placeProperty],
      (charge, position, size, place) => (place === "onWall" ? null : cubeFaceFluxes(charge, position, size / 2)),
    );
    // Gauss's law gives this without rounding; the tests check it against the sum of the faces.
    this.totalFluxProperty = new DerivedProperty([this.chargeProperty, this.placeProperty], (charge, place) => {
      if (place === "onWall") {
        return null;
      }
      return place === "inside" ? charge * FLUX_PER_NANOCOULOMB : 0;
    });
    this.isTotalShownProperty = new DerivedProperty(
      [this.alwaysShowTotalProperty, this.prediction.submittedProperty],
      (alwaysShow, submitted) => alwaysShow || submitted !== null,
    );
    const clearPrediction = () => this.prediction.clear();
    this.chargeProperty.lazyLink(clearPrediction);
    this.positionProperty.lazyLink(clearPrediction);
    this.boxSizeProperty.lazyLink(clearPrediction);
  }

  /** Sign of the total flux, or null while it is not defined. */
  public get totalSign(): FluxSign | null {
    const total = this.totalFluxProperty.value;
    if (total === null) {
      return null;
    }
    if (total === 0) {
      return "zero";
    }
    return total > 0 ? "positive" : "negative";
  }

  public reset(): void {
    this.chargeProperty.reset();
    this.positionProperty.reset();
    this.boxSizeProperty.reset();
    this.showFieldProperty.reset();
    this.alwaysShowTotalProperty.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.isTotalShownProperty.dispose();
    this.totalFluxProperty.dispose();
    this.faceFluxesProperty.dispose();
    this.placeProperty.dispose();
    this.prediction.dispose();
    this.alwaysShowTotalProperty.dispose();
    this.showFieldProperty.dispose();
    this.boxSizeProperty.dispose();
    this.positionProperty.dispose();
    this.chargeProperty.dispose();
  }
}
