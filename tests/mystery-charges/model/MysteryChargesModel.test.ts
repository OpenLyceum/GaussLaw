import { Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import {
  CASE_RANGE,
  REGION_CHARGE_RANGE,
  SPHERE_OFFSET,
  SPHERE_RADIUS,
  SURFACE_TOLERANCE,
} from "../../../src/GaussLawConstants.js";
import {
  enclosedCharge,
  findAlternative,
  MysteryChargesModel,
  SURFACES,
  type SurfaceName,
} from "../../../src/mystery-charges/model/MysteryChargesModel.js";
import {
  createMysteryCase,
  REGIONS,
  type RegionCharges,
  regionCharges,
} from "../../../src/mystery-charges/model/mysteryCases.js";

const allCases = Array.from({ length: CASE_RANGE.max }, (_, i) => i + 1);
const subsets = Array.from({ length: 8 }, (_, bits) => SURFACES.filter((_surface, i) => bits & (1 << i)));

describe("mystery cases", () => {
  it("repeat for the same number and differ between numbers", () => {
    expect(createMysteryCase(7)).toEqual(createMysteryCase(7));
    const nets = allCases.map((n) => JSON.stringify(regionCharges(createMysteryCase(n))));
    expect(new Set(nets).size).toBeGreaterThan(30);
  });

  it("put every charge well inside its stated region", () => {
    for (const caseNumber of allCases) {
      for (const { position, region } of createMysteryCase(caseNumber)) {
        const gapA = SPHERE_RADIUS - position.distance(new Vector2(-SPHERE_OFFSET, 0));
        const gapB = SPHERE_RADIUS - position.distance(new Vector2(SPHERE_OFFSET, 0));
        expect(Math.min(Math.abs(gapA), Math.abs(gapB))).toBeGreaterThan(SURFACE_TOLERANCE);
        const found = gapA > 0 ? (gapB > 0 ? "both" : "onlyA") : gapB > 0 ? "onlyB" : "outside";
        expect(found).toBe(region);
      }
    }
  });

  it("can be answered with the controls and always hide a canceling pair", () => {
    for (const caseNumber of allCases) {
      const nets = regionCharges(createMysteryCase(caseNumber));
      expect(REGIONS.every((region) => REGION_CHARGE_RANGE.contains(nets[region]))).toBe(true);
      expect(REGIONS.some((region) => nets[region] === 0)).toBe(true);
    }
  });
});

describe("findAlternative", () => {
  it("finds another fit for every set of readings except all three", () => {
    const answers: RegionCharges[] = [
      { onlyA: 0, both: 0, onlyB: 0 },
      { onlyA: 8, both: -8, onlyB: 8 },
      { onlyA: -8, both: 8, onlyB: -8 },
      { onlyA: 8, both: 8, onlyB: -8 },
    ];
    for (const metered of subsets) {
      for (const answer of answers) {
        const alternative = findAlternative(answer, metered);
        if (metered.length === 3) {
          expect(alternative).toBeNull();
        } else {
          expect(alternative).not.toBeNull();
          expect(alternative).not.toEqual(answer);
          for (const surface of metered) {
            expect(enclosedCharge(surface, alternative as RegionCharges)).toBe(enclosedCharge(surface, answer));
          }
        }
      }
    }
  });
});

describe("MysteryChargesModel", () => {
  let model: MysteryChargesModel;
  beforeEach(() => {
    model = new MysteryChargesModel();
  });

  const answerCorrectly = () => {
    const nets = regionCharges(model.hiddenChargesProperty.value);
    for (const region of REGIONS) {
      model.answerProperties[region].value = nets[region];
    }
  };
  const verdictAfter = (surfaces: readonly SurfaceName[]) => {
    for (const surface of surfaces) {
      model.meter(surface);
    }
    model.checkAnswer();
    return model.verdictProperty.value?.kind;
  };

  it("needs all three readings to settle the charges", () => {
    answerCorrectly();
    expect(verdictAfter([])).toBe("noReadings");
    expect(verdictAfter(["sphereA"])).toBe("ambiguous");
    expect(verdictAfter(["sphereB"])).toBe("ambiguous");
    expect(verdictAfter(["outerSkin"])).toBe("solved");
  });

  it("names a reading the answer does not match", () => {
    answerCorrectly();
    model.answerProperties.both.value += 1;
    expect(verdictAfter(["sphereB"])).toBe("mismatch");
  });

  it("keeps a verdict when an old reading is repeated, and withdraws it for a new one", () => {
    answerCorrectly();
    verdictAfter(["sphereA", "sphereB"]);
    model.meter("sphereA");
    expect(model.verdictProperty.value?.kind).toBe("ambiguous");
    model.meter("outerSkin");
    expect(model.verdictProperty.value).toBeNull();
  });

  it("starts a new case from nothing", () => {
    answerCorrectly();
    verdictAfter(SURFACES);
    model.caseProperty.value = 2;
    expect(model.meteredProperty.value).toHaveLength(0);
    expect(model.verdictProperty.value).toBeNull();
    expect(REGIONS.every((region) => model.answerProperties[region].value === 0)).toBe(true);
  });
});
