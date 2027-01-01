import { beforeEach, describe, expect, it } from "vitest";
import { MEASUREMENTS_CAPACITY } from "../../../src/GaussLawConstants.js";
import { type FluxGoal, SurfacePatchModel } from "../../../src/surface-patch/model/SurfacePatchModel.js";

describe("SurfacePatchModel", () => {
  let model: SurfacePatchModel;
  beforeEach(() => {
    model = new SurfacePatchModel();
  });

  it("computes E A cos θ, with a sign", () => {
    model.fieldProperty.value = 80;
    model.sideProperty.value = 0.5;
    expect(model.fluxProperty.value).toBeCloseTo(20, 10);
    model.tiltProperty.value = 60;
    expect(model.fluxProperty.value).toBeCloseTo(10, 10);
    model.tiltProperty.value = 90;
    expect(model.fluxProperty.value).toBe(0);
    model.tiltProperty.value = 180;
    expect(model.fluxProperty.value).toBeCloseTo(-20, 10);
  });

  it("accepts only 60° for half and 90° for zero", () => {
    const accepted = (goal: FluxGoal) => {
      model.goalProperty.value = goal;
      const tilts: number[] = [];
      for (let tilt = 0; tilt <= 180; tilt++) {
        model.tiltProperty.value = tilt;
        if (model.isGoalMet) {
          tilts.push(tilt);
        }
      }
      return tilts;
    };
    expect(accepted("half")).toEqual([60]);
    expect(accepted("zero")).toEqual([90]);
    expect(accepted("mostNegative")[0]).toBe(172);
    expect(accepted("mostNegative").at(-1)).toBe(180);
  });

  it("withdraws the submission when the tilt or goal changes, but not the field", () => {
    model.isSubmittedProperty.value = true;
    model.fieldProperty.value = 50;
    expect(model.isSubmittedProperty.value).toBe(true);
    model.tiltProperty.value = 10;
    expect(model.isSubmittedProperty.value).toBe(false);
    model.isSubmittedProperty.value = true;
    model.goalProperty.value = "zero";
    expect(model.isSubmittedProperty.value).toBe(false);
  });

  it("keeps the latest measurements and forgets them on reset", () => {
    for (let i = 0; i < MEASUREMENTS_CAPACITY + 3; i++) {
      model.tiltProperty.value = i;
      model.record();
    }
    expect(model.measurementsProperty.value).toHaveLength(MEASUREMENTS_CAPACITY);
    expect(model.measurementsProperty.value[0]?.tilt).toBe(3);
    model.reset();
    expect(model.measurementsProperty.value).toHaveLength(0);
  });
});
