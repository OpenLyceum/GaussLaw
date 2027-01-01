import { toFixedNumber, Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import { ClosedSurfaceModel, cubeFaceFluxes } from "../../../src/closed-surface/model/ClosedSurfaceModel.js";
import { FLUX_PER_NANOCOULOMB } from "../../../src/common/model/electrostatics.js";
import { BOX_WINDOW_HALF_WIDTH } from "../../../src/GaussLawConstants.js";

const sum = (fluxes: object) => Object.values(fluxes).reduce((total: number, flux: number) => total + flux, 0);

describe("ClosedSurfaceModel", () => {
  let model: ClosedSurfaceModel;
  beforeEach(() => {
    model = new ClosedSurfaceModel();
  });

  it("splits the flux of a centered charge equally", () => {
    for (const flux of Object.values(cubeFaceFluxes(3, Vector2.ZERO, 0.4))) {
      expect(flux).toBeCloseTo((3 * FLUX_PER_NANOCOULOMB) / 6, 8);
    }
  });

  it("has faces that add up to the total everywhere the charge can go", () => {
    model.chargeProperty.value = -3;
    const steps = Math.round(BOX_WINDOW_HALF_WIDTH / 0.05);
    for (const size of [0.4, 1, 1.6]) {
      model.boxSizeProperty.value = size;
      for (let i = -steps; i <= steps; i++) {
        for (let j = -steps; j <= steps; j++) {
          model.positionProperty.value = new Vector2(toFixedNumber(i * 0.05, 2), toFixedNumber(j * 0.05, 2));
          const fluxes = model.faceFluxesProperty.value;
          const total = model.totalFluxProperty.value;
          if (fluxes === null || total === null) {
            expect(model.placeProperty.value).toBe("onWall");
          } else {
            expect(sum(fluxes)).toBeCloseTo(total, 8);
          }
        }
      }
    }
  });

  it("starts with a charge outside and zero total", () => {
    expect(model.placeProperty.value).toBe("outside");
    expect(model.totalSign).toBe("zero");
    expect(model.faceFluxesProperty.value?.right).toBeLessThan(0);
  });

  it("leaves the flux undefined on a wall or corner", () => {
    for (const [x, y] of [
      [0.5, 0.1],
      [-0.5, 0.5],
    ] as const) {
      model.positionProperty.value = new Vector2(x, y);
      expect(model.placeProperty.value).toBe("onWall");
      expect(model.faceFluxesProperty.value).toBeNull();
      expect(model.totalSign).toBeNull();
    }
  });

  it("hides the total until a prediction is checked, and again after a change", () => {
    expect(model.isTotalShownProperty.value).toBe(false);
    model.prediction.submit();
    expect(model.isTotalShownProperty.value).toBe(true);
    model.boxSizeProperty.value = 1.2;
    expect(model.isTotalShownProperty.value).toBe(false);
  });
});
