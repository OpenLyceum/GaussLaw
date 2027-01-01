/**
 * surfaceMesh.ts
 *
 * A closed surface whose outline at mid-height passes through evenly spaced
 * handles, and its approximation by flat tiles. In spherical angles the surface is
 * (r(φ) sin θ cos φ, r(φ) sin θ sin φ, H cos θ), so it is never self-crossing and a
 * point at mid-height is inside exactly when its distance is less than r(φ).
 */

import { Vector2, Vector3 } from "scenerystack/dot";
import { pointChargeField } from "../../common/model/electrostatics.js";
import { SURFACE_HALF_HEIGHT } from "../../GaussLawConstants.js";

/** A charge (nC) at mid-height. */
export type PlaneCharge = { readonly charge: number; readonly position: Vector2 };

/** A flat tile: its corners, the flux through it (N·m²/C), and the field along its outward normal (N/C). */
export type Tile = { readonly corners: readonly Vector3[]; readonly flux: number; readonly normalField: number };

/** Points used to measure how close a charge is to the outline. */
const OUTLINE_POINTS = 360;

/** Outline radius at an angle (radians): a periodic Catmull–Rom curve through the handles. @internal */
export function outlineRadius(radii: readonly number[], angle: number): number {
  const count = radii.length;
  const position = (angle / (2 * Math.PI)) * count;
  const index = Math.floor(position);
  const t = position - index;
  const at = (offset: number) => radii[(((index + offset) % count) + count) % count] as number;
  const [p0, p1, p2, p3] = [at(-1), at(0), at(1), at(2)];
  return (
    0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)
  );
}

export function outlinePoints(radii: readonly number[], count = OUTLINE_POINTS): Vector2[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count;
    return Vector2.createPolar(outlineRadius(radii, angle), angle);
  });
}

/** Distance from a mid-height point to the outline (m), negative inside. */
export function signedDistance(radii: readonly number[], point: Vector2): number {
  const points = outlinePoints(radii);
  let nearest = Number.POSITIVE_INFINITY;
  points.forEach((start, i) => {
    const along = (points[(i + 1) % points.length] as Vector2).minus(start);
    const t = Math.min(1, Math.max(0, point.minus(start).dot(along) / along.magnitudeSquared));
    nearest = Math.min(nearest, point.distance(start.plus(along.timesScalar(t))));
  });
  return point.magnitude < outlineRadius(radii, point.angle) ? -nearest : nearest;
}

/**
 * Flat tiles covering the surface, each with (field at its middle) · (area vector).
 *
 * @param tilesAround - tiles around the middle; half as many run from top to bottom. Must be a
 *   multiple of 4, so that no tile's middle is at the height of the charges.
 */
export function createTiles(radii: readonly number[], charges: readonly PlaneCharge[], tilesAround: number): Tile[] {
  const rows = tilesAround / 2;
  const vertex = (row: number, column: number): Vector3 => {
    const polar = (Math.PI * row) / rows;
    const azimuth = (2 * Math.PI * (column % tilesAround)) / tilesAround;
    const fromAxis = row === 0 || row === rows ? 0 : outlineRadius(radii, azimuth) * Math.sin(polar);
    return new Vector3(
      fromAxis * Math.cos(azimuth),
      fromAxis * Math.sin(azimuth),
      SURFACE_HALF_HEIGHT * Math.cos(polar),
    );
  };
  const sources = charges.map(({ charge, position }) => ({ charge, at: new Vector3(position.x, position.y, 0) }));
  const tiles: Tile[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < tilesAround; column++) {
      const a = vertex(row, column);
      const b = vertex(row + 1, column);
      const c = vertex(row + 1, column + 1);
      const d = vertex(row, column + 1);
      const area = c.minus(a).cross(d.minus(b)).timesScalar(0.5);
      // At the top and bottom two corners meet, leaving a triangle.
      const corners = row === 0 ? [a, b, c] : row === rows - 1 ? [a, b, d] : [a, b, c, d];
      const middle = corners.reduce((sum, corner) => sum.plus(corner), Vector3.ZERO).timesScalar(1 / corners.length);
      const flux = sources.reduce((sum, { charge, at }) => sum + pointChargeField(charge, at, middle).dot(area), 0);
      tiles.push({ corners, flux, normalField: flux / area.magnitude });
    }
  }
  return tiles;
}
