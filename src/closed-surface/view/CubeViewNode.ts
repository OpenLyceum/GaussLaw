/**
 * CubeViewNode.ts
 *
 * The cube from above with the field along its four side walls, and the movable
 * charge. Arrows show the true direction of the field; their length grows with its
 * strength but levels off, so arrows near the charge stay readable.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Bounds2, Vector2, Vector3 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Node, Path, Rectangle } from "scenerystack/scenery";
import { ArrowShape } from "scenerystack/scenery-phet";
import { pointChargeField } from "../../common/model/electrostatics.js";
import { ChargeNode } from "../../common/view/ChargeNode.js";
import { createPlaneWindow } from "../../common/view/createPlaneWindow.js";
import GaussLawColors from "../../GaussLawColors.js";
import { BOX_WINDOW_HALF_WIDTH } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ClosedSurfaceModel } from "../model/ClosedSurfaceModel.js";

/** Meters across the view. */
const VIEW_SPAN = 2.4;
/** Where arrows start along a wall, as fractions of half its length. */
const ARROW_PLACES = [-0.8, -0.4, 0, 0.4, 0.8];
const SHORTEST_ARROW = 12;
const LONGEST_ARROW = 48;
/** Field at which an arrow is halfway between shortest and longest (N/C). */
const HALFWAY_FIELD = 50;
const ARROW_OPTIONS = { headWidth: 9, headHeight: 9, tailWidth: 2.5, isHeadDynamic: false };

export class CubeViewNode extends Node {
  public readonly chargeNode: ChargeNode;

  public constructor(model: ClosedSurfaceModel, size: number, placeTextProperty: TReadOnlyProperty<string>) {
    super();
    const common = StringManager.getInstance().getCommonA11yStrings();
    const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();
    const { frame, transform } = createPlaneWindow(size, size, size / VIEW_SPAN);

    const cube = new Rectangle(0, 0, 0, 0, {
      fill: GaussLawColors.surfaceFillColorProperty,
      stroke: GaussLawColors.surfaceColorProperty,
      lineWidth: 3,
    });
    model.boxSizeProperty.link((edge) => {
      cube.setRectBounds(transform.modelToViewBounds(new Bounds2(-edge / 2, -edge / 2, edge / 2, edge / 2)));
    });

    const outArrows = new Path(null, { fill: GaussLawColors.fluxOutColorProperty });
    const inArrows = new Path(null, { fill: GaussLawColors.fluxInColorProperty });
    Multilink.multilink(
      [model.chargeProperty, model.positionProperty, model.boxSizeProperty, model.placeProperty],
      (charge, position, edge, place) => {
        const [out, into] = [new Shape(), new Shape()];
        if (charge !== 0 && place !== "onWall") {
          for (const normal of [Vector2.X_UNIT, Vector2.Y_UNIT, new Vector2(-1, 0), new Vector2(0, -1)]) {
            for (const fraction of ARROW_PLACES) {
              const point = normal.plus(normal.perpendicular.timesScalar(fraction)).timesScalar(edge / 2);
              const field = pointChargeField(
                charge,
                new Vector3(position.x, position.y, 0),
                new Vector3(point.x, point.y, 0),
              );
              const direction = new Vector2(field.x, -field.y).normalized();
              const strength = field.magnitude / (field.magnitude + HALFWAY_FIELD);
              const length = SHORTEST_ARROW + (LONGEST_ARROW - SHORTEST_ARROW) * strength;
              const tail = transform.modelToViewPosition(point);
              const tip = tail.plus(direction.timesScalar(length));
              const arrow = new ArrowShape(tail.x, tail.y, tip.x, tip.y, ARROW_OPTIONS);
              const shape = normal.x * field.x + normal.y * field.y > 0 ? out : into;
              shape.subpaths.push(...arrow.subpaths);
            }
          }
        }
        outArrows.shape = out;
        inArrows.shape = into;
      },
    );
    const arrows = new Node({
      children: [inArrows, outArrows],
      clipArea: Shape.rect(0, 0, size, size),
      visibleProperty: model.showFieldProperty,
    });

    this.chargeNode = new ChargeNode({
      chargeProperty: model.chargeProperty,
      positionProperty: model.positionProperty,
      transform,
      dragBounds: Bounds2.point(0, 0).dilated(BOX_WINDOW_HALF_WIDTH),
      accessibleName: a11y.controls.chargeNameStringProperty,
      helpText: common.chargeHelpStringProperty,
      createMovedResponse: () => placeTextProperty.value,
    });
    this.children = [frame, cube, arrows, this.chargeNode];
  }
}
