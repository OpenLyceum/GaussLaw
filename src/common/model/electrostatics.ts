/**
 * electrostatics.ts
 *
 * Field and flux of point charges in three dimensions. Charges are in nC,
 * lengths in m, fields in N/C and fluxes in N·m²/C.
 */

import type { Vector3 } from "scenerystack/dot";

/** Permittivity of free space (F/m). */
const EPSILON_0 = 8.8541878128e-12;

/** Flux leaving any closed surface around 1 nC (N·m²/C), about 113. */
export const FLUX_PER_NANOCOULOMB = 1e-9 / EPSILON_0;

/** Field at `point` of a charge (nC) at `source`. */
export function pointChargeField(charge: number, source: Vector3, point: Vector3): Vector3 {
  const r = point.minus(source);
  return r.timesScalar((charge * FLUX_PER_NANOCOULOMB) / (4 * Math.PI * r.magnitude ** 3));
}

/**
 * Exact flux of a charge (nC) through a flat rectangle, from the solid angle it fills.
 *
 * @param distance - from the charge to the rectangle's plane along its normal; negative when the
 *   charge is on the side the normal points to
 * @param u1 - lower edge of the rectangle relative to the charge, along one side
 * @param u2 - upper edge along the same side
 * @param v1 - lower edge along the other side
 * @param v2 - upper edge along the other side
 */
export function rectangleFlux(
  charge: number,
  distance: number,
  [u1, u2]: readonly [number, number],
  [v1, v2]: readonly [number, number],
): number {
  // In the plane of the rectangle every field line runs along it, so none cross.
  if (distance === 0) {
    return 0;
  }
  const corner = (u: number, v: number) => Math.atan((u * v) / (distance * Math.hypot(u, v, distance)));
  const solidAngle = corner(u2, v2) - corner(u1, v2) - corner(u2, v1) + corner(u1, v1);
  return (charge * FLUX_PER_NANOCOULOMB * solidAngle) / (4 * Math.PI);
}
