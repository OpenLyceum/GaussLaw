/**
 * mysteryCases.ts
 *
 * Hidden charges in and around two overlapping spheres. A case number always
 * gives the same charges, so a class can discuss the same case.
 */

import { Random, Vector2 } from "scenerystack/dot";

export const REGIONS = ["onlyA", "both", "onlyB"] as const;
export type Region = (typeof REGIONS)[number];

/** Net charge in each region (nC). */
export type RegionCharges = Readonly<Record<Region, number>>;

export type HiddenCharge = {
  readonly charge: number;
  /** Position at mid-height (m). */
  readonly position: Vector2;
  readonly region: Region | "outside";
};

/** Two well-separated places in each region (m); the outside ones are above and below the overlap. */
const PLACES: Readonly<Record<HiddenCharge["region"], readonly [Vector2, Vector2]>> = {
  onlyA: [new Vector2(-0.75, 0.25), new Vector2(-0.6, -0.3)],
  both: [new Vector2(0, 0.27), new Vector2(0, -0.27)],
  onlyB: [new Vector2(0.6, 0.3), new Vector2(0.75, -0.25)],
  outside: [new Vector2(0.05, 0.85), new Vector2(-0.05, -0.85)],
};

/** Farthest a charge is moved from its place along each axis (m). */
const JITTER = 0.06;

const LARGEST_CHARGE = 4;

export function createMysteryCase(caseNumber: number): readonly HiddenCharge[] {
  const random = new Random({ seed: caseNumber / 1000 });
  const charges: HiddenCharge[] = [];
  const randomCharge = () => (random.nextBoolean() ? 1 : -1) * random.nextIntBetween(1, LARGEST_CHARGE);
  const add = (region: HiddenCharge["region"], index: 0 | 1, charge: number) => {
    const jitter = new Vector2(random.nextDoubleBetween(-JITTER, JITTER), random.nextDoubleBetween(-JITTER, JITTER));
    charges.push({ charge, region, position: PLACES[region][index].plus(jitter) });
  };
  // One region holds a pair that cancels, so every case has a region that looks empty but is not.
  const cancelingRegion = random.sample([...REGIONS]);
  for (const region of REGIONS) {
    const first = randomCharge();
    add(region, 0, first);
    if (region === cancelingRegion) {
      add(region, 1, -first);
    } else if (random.nextBoolean()) {
      add(region, 1, randomCharge());
    }
  }
  add("outside", random.nextBoolean() ? 0 : 1, randomCharge());
  return charges;
}

export function regionCharges(charges: readonly HiddenCharge[]): RegionCharges {
  const net = (region: Region) =>
    charges.reduce((sum, charge) => sum + (charge.region === region ? charge.charge : 0), 0);
  return { onlyA: net("onlyA"), both: net("both"), onlyB: net("onlyB") };
}
