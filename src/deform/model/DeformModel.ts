/**
 * DeformModel.ts
 *
 * Three point charges and a closed surface that can be stretched around them. The
 * flux added up over flat tiles is compared with the charge inside divided by ε₀.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2, Vector2Property } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import { FLUX_PER_NANOCOULOMB } from "../../common/model/electrostatics.js";
import {
  HANDLE_COUNT,
  HANDLE_RADIUS_DEFAULT,
  HANDLE_RADIUS_RANGE,
  MESH_SIZE_DEFAULT,
  SURFACE_TOLERANCE,
} from "../../GaussLawConstants.js";
import { createTiles, signedDistance, type Tile } from "./surfaceMesh.js";

export type ChargePlace = "inside" | "outside" | "onSurface";
export type FluxChange = "more" | "same" | "less";

export type MovableCharge = {
  readonly name: "A" | "B" | "C";
  /** Charge (nC). */
  readonly charge: number;
  /** Position at mid-height (m). */
  readonly positionProperty: Vector2Property;
};

/** What a prediction is compared with. */
export type StartingState = { readonly radii: readonly number[]; readonly enclosedCharge: number };

export class DeformModel implements TModel {
  public readonly charges: readonly MovableCharge[] = [
    { name: "A", charge: 3, positionProperty: new Vector2Property(new Vector2(0.15, 0.1)) },
    { name: "B", charge: -2, positionProperty: new Vector2Property(new Vector2(0.75, 0.6)) },
    { name: "C", charge: 1, positionProperty: new Vector2Property(new Vector2(-0.5, -0.8)) },
  ];

  /** Distance from the center to each handle (m), counterclockwise from the right. */
  public readonly radiusProperties: readonly NumberProperty[] = Array.from(
    { length: HANDLE_COUNT },
    () => new NumberProperty(HANDLE_RADIUS_DEFAULT, { range: HANDLE_RADIUS_RANGE }),
  );

  /** Tiles around the middle of the surface. */
  public readonly meshSizeProperty = new Property<number>(MESH_SIZE_DEFAULT);
  public readonly alwaysShowTotalProperty = new BooleanProperty(false);

  public readonly radiiProperty: TReadOnlyProperty<readonly number[]>;
  /** Where each charge is, in the order of `charges`. */
  public readonly placesProperty: TReadOnlyProperty<readonly ChargePlace[]>;
  /** Net charge inside (nC), or null while a charge is on the surface. */
  public readonly enclosedChargeProperty: TReadOnlyProperty<number | null>;
  public readonly tilesProperty: TReadOnlyProperty<readonly Tile[]>;
  /** Flux summed over the tiles (N·m²/C). */
  public readonly tileSumProperty: TReadOnlyProperty<number>;
  /** Charge inside divided by ε₀ (N·m²/C), or null while it is not defined. */
  public readonly gaussFluxProperty: TReadOnlyProperty<number | null>;

  /** Predicted change of flux since the starting state. */
  public readonly prediction = new ChoiceCheck<FluxChange>("more");
  public readonly startProperty: Property<StartingState>;
  public readonly isTotalShownProperty: TReadOnlyProperty<boolean>;

  public constructor() {
    const positionProperties = this.charges.map((charge) => charge.positionProperty);
    this.radiiProperty = DerivedProperty.deriveAny([...this.radiusProperties], () =>
      this.radiusProperties.map((property) => property.value),
    );
    this.placesProperty = DerivedProperty.deriveAny([this.radiiProperty, ...positionProperties], () =>
      positionProperties.map((positionProperty): ChargePlace => {
        const distance = signedDistance(this.radiiProperty.value, positionProperty.value);
        if (Math.abs(distance) < SURFACE_TOLERANCE) {
          return "onSurface";
        }
        return distance < 0 ? "inside" : "outside";
      }),
    );
    this.enclosedChargeProperty = new DerivedProperty([this.placesProperty], (places) =>
      places.includes("onSurface")
        ? null
        : this.charges.reduce((sum, { charge }, i) => sum + (places[i] === "inside" ? charge : 0), 0),
    );
    this.tilesProperty = DerivedProperty.deriveAny(
      [this.radiiProperty, this.meshSizeProperty, ...positionProperties],
      () =>
        createTiles(
          this.radiiProperty.value,
          this.charges.map(({ charge, positionProperty }) => ({ charge, position: positionProperty.value })),
          this.meshSizeProperty.value,
        ),
    );
    this.tileSumProperty = new DerivedProperty([this.tilesProperty], (tiles) =>
      tiles.reduce((sum, tile) => sum + tile.flux, 0),
    );
    this.gaussFluxProperty = new DerivedProperty([this.enclosedChargeProperty], (charge) =>
      charge === null ? null : charge * FLUX_PER_NANOCOULOMB,
    );
    this.startProperty = new Property<StartingState>({
      radii: this.radiiProperty.value,
      enclosedCharge: this.enclosedChargeProperty.value ?? 0,
    });
    this.isTotalShownProperty = new DerivedProperty(
      [this.alwaysShowTotalProperty, this.prediction.submittedProperty],
      (alwaysShow, submitted) => alwaysShow || submitted !== null,
    );
    const clearPrediction = () => this.prediction.clear();
    for (const property of [this.radiiProperty, this.startProperty, ...positionProperties]) {
      property.lazyLink(clearPrediction);
    }
  }

  /** How the flux has changed since the starting state, or null while it is not defined. */
  public get change(): FluxChange | null {
    const charge = this.enclosedChargeProperty.value;
    if (charge === null) {
      return null;
    }
    const start = this.startProperty.value.enclosedCharge;
    if (charge === start) {
      return "same";
    }
    return charge > start ? "more" : "less";
  }

  /** Makes the present arrangement the one to compare with. Refuses, returning false, while a charge is on the surface. */
  public saveStart(): boolean {
    const enclosedCharge = this.enclosedChargeProperty.value;
    if (enclosedCharge === null) {
      return false;
    }
    this.startProperty.value = { radii: this.radiiProperty.value, enclosedCharge };
    return true;
  }

  public reset(): void {
    for (const property of this.radiusProperties) {
      property.reset();
    }
    for (const { positionProperty } of this.charges) {
      positionProperty.reset();
    }
    this.meshSizeProperty.reset();
    this.alwaysShowTotalProperty.reset();
    this.startProperty.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.isTotalShownProperty.dispose();
    this.startProperty.dispose();
    this.prediction.dispose();
    this.gaussFluxProperty.dispose();
    this.tileSumProperty.dispose();
    this.tilesProperty.dispose();
    this.enclosedChargeProperty.dispose();
    this.placesProperty.dispose();
    this.radiiProperty.dispose();
    this.alwaysShowTotalProperty.dispose();
    this.meshSizeProperty.dispose();
    for (const property of this.radiusProperties) {
      property.dispose();
    }
    for (const { positionProperty } of this.charges) {
      positionProperty.dispose();
    }
  }
}
