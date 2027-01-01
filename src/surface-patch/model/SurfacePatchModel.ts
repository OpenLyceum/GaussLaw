/**
 * SurfacePatchModel.ts
 *
 * A flat square patch in a uniform field. The flux is E A cos θ, where θ is the
 * angle between the field and the patch's normal.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import {
  FIELD_DEFAULT,
  FIELD_RANGE,
  GOAL_TOLERANCE,
  MEASUREMENTS_CAPACITY,
  PATCH_SIDE_DEFAULT,
  PATCH_SIDE_RANGE,
  TILT_DEFAULT,
  TILT_RANGE,
} from "../../GaussLawConstants.js";

/** Flux to aim for, as a fraction of the greatest flux. */
const GOAL_FRACTIONS = { half: 0.5, zero: 0, mostNegative: -1 } as const;

export type FluxGoal = keyof typeof GOAL_FRACTIONS;
export const FLUX_GOALS: readonly FluxGoal[] = ["half", "zero", "mostNegative"];

/** One recorded point: tilt (degrees) and flux (N·m²/C). */
export type Measurement = { readonly tilt: number; readonly flux: number };

export class SurfacePatchModel implements TModel {
  /** Field strength (N/C). The field points right. */
  public readonly fieldProperty = new NumberProperty(FIELD_DEFAULT, { range: FIELD_RANGE });
  /** Side of the patch (m). */
  public readonly sideProperty = new NumberProperty(PATCH_SIDE_DEFAULT, { range: PATCH_SIDE_RANGE });
  /** Angle between the field and the normal (degrees). */
  public readonly tiltProperty = new NumberProperty(TILT_DEFAULT, { range: TILT_RANGE });

  public readonly showProjectionProperty = new BooleanProperty(true);
  public readonly showCurveProperty = new BooleanProperty(false);

  /** cos θ, negative when the field crosses against the normal. */
  public readonly cosineProperty: TReadOnlyProperty<number>;
  /** Flux at θ = 0 (N·m²/C). */
  public readonly greatestFluxProperty: TReadOnlyProperty<number>;
  public readonly fluxProperty: TReadOnlyProperty<number>;

  public readonly measurementsProperty = new Property<readonly Measurement[]>([]);

  public readonly goalProperty = new Property<FluxGoal>("half");
  /** Whether the present tilt has been submitted for the present goal. */
  public readonly isSubmittedProperty = new BooleanProperty(false);

  public constructor() {
    this.cosineProperty = new DerivedProperty([this.tiltProperty], (tilt) =>
      tilt === 90 ? 0 : Math.cos((tilt * Math.PI) / 180),
    );
    this.greatestFluxProperty = new DerivedProperty(
      [this.fieldProperty, this.sideProperty],
      (field, side) => field * side * side,
    );
    this.fluxProperty = new DerivedProperty(
      [this.greatestFluxProperty, this.cosineProperty],
      (greatest, cosine) => greatest * cosine,
    );
    const clearSubmission = () => {
      this.isSubmittedProperty.value = false;
    };
    this.tiltProperty.lazyLink(clearSubmission);
    this.goalProperty.lazyLink(clearSubmission);
  }

  public get isGoalMet(): boolean {
    return Math.abs(this.cosineProperty.value - GOAL_FRACTIONS[this.goalProperty.value]) <= GOAL_TOLERANCE;
  }

  /** Adds the present tilt and flux to the graph, dropping the oldest point when full. */
  public record(): void {
    const measurement = { tilt: this.tiltProperty.value, flux: this.fluxProperty.value };
    this.measurementsProperty.value = [...this.measurementsProperty.value, measurement].slice(-MEASUREMENTS_CAPACITY);
  }

  public reset(): void {
    this.fieldProperty.reset();
    this.sideProperty.reset();
    this.tiltProperty.reset();
    this.showProjectionProperty.reset();
    this.showCurveProperty.reset();
    this.measurementsProperty.reset();
    this.goalProperty.reset();
    this.isSubmittedProperty.reset();
  }

  public dispose(): void {
    this.isSubmittedProperty.dispose();
    this.goalProperty.dispose();
    this.measurementsProperty.dispose();
    this.fluxProperty.dispose();
    this.greatestFluxProperty.dispose();
    this.cosineProperty.dispose();
    this.showCurveProperty.dispose();
    this.showProjectionProperty.dispose();
    this.tiltProperty.dispose();
    this.sideProperty.dispose();
    this.fieldProperty.dispose();
  }
}
