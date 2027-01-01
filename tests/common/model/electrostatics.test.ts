import { Vector3 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { FLUX_PER_NANOCOULOMB, pointChargeField, rectangleFlux } from "../../../src/common/model/electrostatics.js";

describe("electrostatics", () => {
  it("gives 113 N·m²/C per nanocoulomb and 9 N/C at 1 m from 1 nC", () => {
    expect(FLUX_PER_NANOCOULOMB).toBeCloseTo(112.94, 2);
    expect(pointChargeField(1, Vector3.ZERO, new Vector3(0, 1, 0)).y).toBeCloseTo(8.98755, 4);
  });

  it("matches a fine numerical sum of the field over the rectangle", () => {
    const [distance, u, v] = [0.3, [-0.2, 0.7], [0.1, 0.5]] as const;
    const n = 200;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const point = new Vector3(
          u[0] + ((i + 0.5) / n) * (u[1] - u[0]),
          v[0] + ((j + 0.5) / n) * (v[1] - v[0]),
          distance,
        );
        sum += pointChargeField(-3, Vector3.ZERO, point).z;
      }
    }
    sum *= ((u[1] - u[0]) * (v[1] - v[0])) / n ** 2;
    expect(rectangleFlux(-3, distance, u, v)).toBeCloseTo(sum, 3);
  });

  it("changes sign on the other side of the plane and vanishes in it", () => {
    const edges = [
      [0.1, 0.4],
      [-0.2, 0.3],
    ] as const;
    expect(rectangleFlux(1, -0.5, ...edges)).toBeCloseTo(-rectangleFlux(1, 0.5, ...edges), 10);
    expect(rectangleFlux(1, 0, ...edges)).toBe(0);
  });
});
