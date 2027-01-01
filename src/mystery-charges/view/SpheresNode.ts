/**
 * SpheresNode.ts
 *
 * The two overlapping spheres, the student's net charge in each region, a
 * highlight on the surface metered last, and the real charges once solved.
 */

import { DerivedProperty, NumberProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Node, Path, Text } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { createChargeBall } from "../../common/view/ChargeNode.js";
import { createPlaneWindow } from "../../common/view/createPlaneWindow.js";
import { formatCharge } from "../../common/view/formatSigned.js";
import GaussLawColors from "../../GaussLawColors.js";
import { SPHERE_OFFSET, SPHERE_RADIUS } from "../../GaussLawConstants.js";
import type { MysteryChargesModel, SurfaceName } from "../model/MysteryChargesModel.js";
import { REGIONS, type Region } from "../model/mysteryCases.js";

const ANSWER_FONT = new PhetFont({ size: 24, weight: "bold" });
const NAME_FONT = new PhetFont({ size: 20, weight: "bold" });

/** Where each answer is written (m). Hidden charges stay clear of this line. */
const ANSWER_X: Readonly<Record<Region, number>> = { onlyA: -0.72, both: 0, onlyB: 0.72 };

export class SpheresNode extends Node {
  /** @param scale - pixels per meter */
  public constructor(model: MysteryChargesModel, width: number, height: number, scale: number) {
    super();
    const { frame, transform } = createPlaneWindow(width, height, scale);
    const sphereShape = (x: number) =>
      Shape.circle(transform.modelToViewX(x), transform.modelToViewY(0), SPHERE_RADIUS * scale);
    const [shapeA, shapeB] = [sphereShape(-SPHERE_OFFSET), sphereShape(SPHERE_OFFSET)];
    const outlines: Readonly<Record<SurfaceName, Shape>> = {
      sphereA: shapeA,
      sphereB: shapeB,
      outerSkin: shapeA.shapeUnion(shapeB),
    };
    const sphereOptions = {
      fill: GaussLawColors.surfaceFillColorProperty,
      stroke: GaussLawColors.surfaceColorProperty,
      lineWidth: 2,
    };
    const highlight = new Path(null, { stroke: GaussLawColors.accentColorProperty, lineWidth: 7 });
    model.meteredProperty.link((metered) => {
      const latest = metered.at(-1);
      highlight.shape = latest ? outlines[latest] : null;
    });

    const names = (["A", "B"] as const).map(
      (name) =>
        new Text(name, {
          font: NAME_FONT,
          fill: GaussLawColors.textColorProperty,
          center: transform.modelToViewXY((name === "A" ? -1 : 1) * (SPHERE_OFFSET + SPHERE_RADIUS + 0.1), 0.45),
        }),
    );
    const answers = REGIONS.map((region) => {
      const text = new Text(new DerivedProperty([model.answerProperties[region]], formatCharge), {
        font: ANSWER_FONT,
        fill: GaussLawColors.accentColorProperty,
      });
      text.localBoundsProperty.link(() => {
        text.center = transform.modelToViewPosition(new Vector2(ANSWER_X[region], 0));
      });
      return text;
    });

    const chargesLayer = new Node();
    model.verdictProperty.link((verdict) => {
      for (const ball of chargesLayer.children) {
        ball.dispose();
      }
      if (verdict?.kind === "solved") {
        chargesLayer.children = model.hiddenChargesProperty.value.map(({ charge, position }) => {
          const ball = createChargeBall(new NumberProperty(charge));
          ball.translation = transform.modelToViewPosition(position);
          return ball;
        });
      }
    });

    this.children = [
      frame,
      new Path(shapeA, sphereOptions),
      new Path(shapeB, sphereOptions),
      highlight,
      ...names,
      ...answers,
      chargesLayer,
    ];
  }
}
