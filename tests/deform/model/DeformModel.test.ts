import { Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import { FLUX_PER_NANOCOULOMB } from "../../../src/common/model/electrostatics.js";
import { DeformModel } from "../../../src/deform/model/DeformModel.js";
import { createTiles, outlineRadius, signedDistance } from "../../../src/deform/model/surfaceMesh.js";
import { HANDLE_COUNT, HANDLE_RADIUS_RANGE, MESH_SIZES } from "../../../src/GaussLawConstants.js";

const LUMPY = [1.1, 0.6, 0.9, 0.5, 0.8, 1.2, 0.6, 0.9];

const totalFlux = (radii: number[], position: Vector2, tilesAround: number) =>
  createTiles(radii, [{ charge: 2, position }], tilesAround).reduce((sum, tile) => sum + tile.flux, 0);

describe("surfaceMesh", () => {
  it("passes through the handles and is a circle when they are equal", () => {
    LUMPY.forEach((radius, i) => {
      expect(outlineRadius(LUMPY, (2 * Math.PI * i) / HANDLE_COUNT)).toBeCloseTo(radius, 10);
    });
    expect(outlineRadius(new Array(HANDLE_COUNT).fill(0.7), 1.234)).toBeCloseTo(0.7, 10);
  });

  it("keeps the outline off the center for every combination of extreme handles", () => {
    for (let bits = 0; bits < 2 ** HANDLE_COUNT; bits++) {
      const radii = Array.from({ length: HANDLE_COUNT }, (_, i) =>
        bits & (1 << i) ? HANDLE_RADIUS_RANGE.max : HANDLE_RADIUS_RANGE.min,
      );
      for (let i = 0; i < 80; i++) {
        expect(outlineRadius(radii, (2 * Math.PI * i) / 80)).toBeGreaterThan(0.1);
      }
    }
  });

  it("points every area vector outward", () => {
    for (const tile of createTiles(new Array(HANDLE_COUNT).fill(0.7), [{ charge: 1, position: Vector2.ZERO }], 16)) {
      expect(tile.flux).toBeGreaterThan(0);
    }
  });

  it("closes in on q/ε₀ inside and on zero outside as the mesh is refined", () => {
    for (const [position, expected] of [
      [new Vector2(0.2, 0.1), 2 * FLUX_PER_NANOCOULOMB],
      [new Vector2(0.3, 1.1), 0],
    ] as const) {
      const errors = MESH_SIZES.map((size) => Math.abs(totalFlux(LUMPY, position, size) - expected));
      expect(errors.at(-1)).toBeLessThan(0.02 * 2 * FLUX_PER_NANOCOULOMB);
      expect(errors.at(-1)).toBeLessThan((errors[1] as number) / 4);
    }
  });

  it("measures distance to the outline with a sign", () => {
    const circle = new Array(HANDLE_COUNT).fill(0.7);
    expect(signedDistance(circle, new Vector2(0.5, 0))).toBeCloseTo(-0.2, 3);
    expect(signedDistance(circle, new Vector2(0, -1))).toBeCloseTo(0.3, 3);
  });
});

describe("DeformModel", () => {
  let model: DeformModel;
  beforeEach(() => {
    model = new DeformModel();
  });
  const radius = (index: number) => model.radiusProperties[index] as (typeof model.radiusProperties)[number];
  const position = (index: number) => (model.charges[index] as (typeof model.charges)[number]).positionProperty;

  it("starts with only charge A inside", () => {
    expect(model.placesProperty.value).toEqual(["inside", "outside", "outside"]);
    expect(model.enclosedChargeProperty.value).toBe(3);
  });

  it("keeps the same flux when a stretch crosses no charge", () => {
    radius(4).value = 1.2;
    radius(0).value = 0.5;
    expect(model.change).toBe("same");
    expect(model.gaussFluxProperty.value).toBeCloseTo(3 * FLUX_PER_NANOCOULOMB, 8);
  });

  it("lowers the flux when charge B is taken in", () => {
    radius(1).value = 1.2;
    expect(model.placesProperty.value[1]).toBe("inside");
    expect(model.change).toBe("less");
  });

  it("flags a charge on the surface and refuses to start there", () => {
    position(0).value = new Vector2(0.7, 0);
    expect(model.placesProperty.value[0]).toBe("onSurface");
    expect(model.change).toBeNull();
    expect(model.saveStart()).toBe(false);
    position(0).value = new Vector2(1.2, 0);
    expect(model.saveStart()).toBe(true);
    expect(model.change).toBe("same");
  });

  it("withdraws a prediction when the shape or a charge changes, but not the mesh", () => {
    model.prediction.submit();
    model.meshSizeProperty.value = 64;
    expect(model.isTotalShownProperty.value).toBe(true);
    radius(2).value = 0.9;
    expect(model.isTotalShownProperty.value).toBe(false);
  });

  it("returns to its starting state", () => {
    radius(1).value = 1.2;
    model.saveStart();
    position(2).value = Vector2.ZERO;
    model.prediction.submit();
    model.reset();
    expect(model.change).toBe("same");
    expect(model.startProperty.value.enclosedCharge).toBe(3);
    expect(model.isTotalShownProperty.value).toBe(false);
  });
});
