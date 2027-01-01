/**
 * MysteryChargesModel.ts
 *
 * Hidden charges in the three regions made by two overlapping spheres. The
 * student meters the flux through up to three closed surfaces and works out the
 * net charge in each region. An answer is judged only against the readings taken.
 */

import { DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { FLUX_PER_NANOCOULOMB } from "../../common/model/electrostatics.js";
import { CASE_RANGE, REGION_CHARGE_RANGE } from "../../GaussLawConstants.js";
import {
  createMysteryCase,
  type HiddenCharge,
  REGIONS,
  type Region,
  type RegionCharges,
  regionCharges,
} from "./mysteryCases.js";

/** Sphere A, sphere B, and the outer skin of the two together. */
export const SURFACES = ["sphereA", "sphereB", "outerSkin"] as const;
export type SurfaceName = (typeof SURFACES)[number];

const REGIONS_INSIDE: Readonly<Record<SurfaceName, readonly Region[]>> = {
  sphereA: ["onlyA", "both"],
  sphereB: ["both", "onlyB"],
  outerSkin: ["onlyA", "both", "onlyB"],
};

/** Changes of the region charges that could explain the same readings, tried in order. */
const POSSIBLE_CHANGES: readonly RegionCharges[] = [
  { onlyA: 1, both: -1, onlyB: 0 },
  { onlyA: 0, both: 1, onlyB: -1 },
  { onlyA: 1, both: -1, onlyB: 1 },
];

export type MysteryVerdict =
  | { readonly kind: "noReadings" }
  | {
      readonly kind: "mismatch";
      readonly surface: SurfaceName;
      readonly answerCharge: number;
      readonly readingCharge: number;
    }
  | { readonly kind: "ambiguous"; readonly alternative: RegionCharges }
  | { readonly kind: "solved" };

/** Net charge inside a surface (nC). @internal */
export function enclosedCharge(surface: SurfaceName, charges: RegionCharges): number {
  return REGIONS_INSIDE[surface].reduce((sum, region) => sum + charges[region], 0);
}

/** A different answer that gives the same reading on every metered surface, or null if there is none. @internal */
export function findAlternative(answer: RegionCharges, metered: readonly SurfaceName[]): RegionCharges | null {
  const change = POSSIBLE_CHANGES.find((candidate) =>
    metered.every((surface) => enclosedCharge(surface, candidate) === 0),
  );
  if (!change) {
    return null;
  }
  const shifted = (sign: number): RegionCharges => ({
    onlyA: answer.onlyA + sign * change.onlyA,
    both: answer.both + sign * change.both,
    onlyB: answer.onlyB + sign * change.onlyB,
  });
  const up = shifted(1);
  return REGIONS.every((region) => REGION_CHARGE_RANGE.contains(up[region])) ? up : shifted(-1);
}

export class MysteryChargesModel implements TModel {
  public readonly caseProperty = new NumberProperty(CASE_RANGE.min, { range: CASE_RANGE });
  public readonly hiddenChargesProperty: TReadOnlyProperty<readonly HiddenCharge[]>;

  /** Surfaces metered so far in this case, the latest last. */
  public readonly meteredProperty = new Property<readonly SurfaceName[]>([]);

  /** The student's net charge for each region (nC). */
  public readonly answerProperties: Readonly<Record<Region, NumberProperty>> = {
    onlyA: new NumberProperty(0, { range: REGION_CHARGE_RANGE }),
    both: new NumberProperty(0, { range: REGION_CHARGE_RANGE }),
    onlyB: new NumberProperty(0, { range: REGION_CHARGE_RANGE }),
  };

  /** Judgment of the submitted answer, or null before checking. */
  public readonly verdictProperty = new Property<MysteryVerdict | null>(null);

  /** True while reset() runs, so that views can tell a reset from a choice of case. */
  public isResetting = false;

  public constructor() {
    this.hiddenChargesProperty = new DerivedProperty([this.caseProperty], createMysteryCase);
    const clearVerdict = () => {
      this.verdictProperty.value = null;
    };
    this.caseProperty.lazyLink(() => this.startCase());
    this.meteredProperty.lazyLink(clearVerdict);
    for (const region of REGIONS) {
      this.answerProperties[region].lazyLink(clearVerdict);
    }
  }

  /** The flux through a surface (N·m²/C). */
  public readFlux(surface: SurfaceName): number {
    return this.readCharge(surface) * FLUX_PER_NANOCOULOMB;
  }

  public meter(surface: SurfaceName): void {
    const others = this.meteredProperty.value.filter((name) => name !== surface);
    // Metering the same surface again changes nothing, so it must not withdraw a verdict.
    if (this.meteredProperty.value.at(-1) !== surface) {
      const verdict = this.verdictProperty.value;
      const isNewReading = others.length === this.meteredProperty.value.length;
      this.meteredProperty.value = [...others, surface];
      if (!isNewReading) {
        this.verdictProperty.value = verdict;
      }
    }
  }

  public checkAnswer(): void {
    this.verdictProperty.value = this.judge();
  }

  private readCharge(surface: SurfaceName): number {
    return enclosedCharge(surface, regionCharges(this.hiddenChargesProperty.value));
  }

  private judge(): MysteryVerdict {
    const metered = SURFACES.filter((surface) => this.meteredProperty.value.includes(surface));
    if (metered.length === 0) {
      return { kind: "noReadings" };
    }
    const answer: RegionCharges = {
      onlyA: this.answerProperties.onlyA.value,
      both: this.answerProperties.both.value,
      onlyB: this.answerProperties.onlyB.value,
    };
    for (const surface of metered) {
      const answerCharge = enclosedCharge(surface, answer);
      const readingCharge = this.readCharge(surface);
      if (answerCharge !== readingCharge) {
        return { kind: "mismatch", surface, answerCharge, readingCharge };
      }
    }
    const alternative = findAlternative(answer, metered);
    return alternative ? { kind: "ambiguous", alternative } : { kind: "solved" };
  }

  private startCase(): void {
    this.meteredProperty.reset();
    for (const region of REGIONS) {
      this.answerProperties[region].reset();
    }
    this.verdictProperty.reset();
  }

  public reset(): void {
    this.isResetting = true;
    this.caseProperty.reset();
    this.startCase();
    this.isResetting = false;
  }

  public dispose(): void {
    this.verdictProperty.dispose();
    for (const region of REGIONS) {
      this.answerProperties[region].dispose();
    }
    this.meteredProperty.dispose();
    this.hiddenChargesProperty.dispose();
    this.caseProperty.dispose();
  }
}
