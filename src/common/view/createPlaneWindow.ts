/**
 * createPlaneWindow.ts
 *
 * A framed view of the horizontal plane through the charges, with x to the right
 * and y (toward the back) up the screen.
 */

import { Vector2 } from "scenerystack/dot";
import { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Rectangle } from "scenerystack/scenery";
import GaussLawColors from "../../GaussLawColors.js";

/** @param scale - pixels per meter */
export function createPlaneWindow(
  width: number,
  height: number,
  scale: number,
): { frame: Rectangle; transform: ModelViewTransform2 } {
  return {
    frame: new Rectangle(0, 0, width, height, {
      fill: GaussLawColors.windowBackgroundColorProperty,
      stroke: GaussLawColors.graphAxisColorProperty,
    }),
    transform: ModelViewTransform2.createSinglePointScaleInvertedYMapping(
      Vector2.ZERO,
      new Vector2(width / 2, height / 2),
      scale,
    ),
  };
}
