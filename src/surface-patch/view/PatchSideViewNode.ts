/**
 * PatchSideViewNode.ts
 *
 * The patch edge-on in the uniform field, its normal, and the height it spans
 * across the field. Lines are packed more tightly in a stronger field.
 */

import { Multilink } from "scenerystack/axon";
import { clamp, roundSymmetric, Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { DragListener, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS, TILT_RANGE } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";

/** Field strength that each line stands for (N/C). */
const FIELD_PER_LINE = 10;
const NORMAL_LENGTH = 88;
const ARROWHEAD = 7;
/** Least distance from the normal's tip to the middle of its label. */
const LABEL_GAP = 14;

/** Keeps the field lines from striking through a label. */
function createLabelBackground(label: Node): Rectangle {
  const background = new Rectangle(0, 0, 0, 0, { fill: GaussLawColors.windowBackgroundColorProperty });
  label.boundsProperty.link((bounds) => {
    background.setRectBounds(bounds.dilated(2));
  });
  return background;
}

export class PatchSideViewNode extends Node {
  /** @param scale - pixels per meter */
  public constructor(model: SurfacePatchModel, width: number, height: number, scale: number) {
    super({ clipArea: Shape.rect(0, 0, width, height) });
    const strings = StringManager.getInstance().getSurfacePatchStrings();
    const center = new Vector2(width / 2, height / 2);

    const fieldLines = new Path(null, { stroke: GaussLawColors.fieldColorProperty, lineWidth: 1.5 });
    const fieldLabel = new Text(strings.fieldStringProperty, {
      font: FONTS.TITLE,
      fill: GaussLawColors.textColorProperty,
      left: 8,
      top: 6,
    });
    const projection = new Path(null, {
      stroke: GaussLawColors.accentColorProperty,
      lineWidth: 1.5,
      lineDash: [6, 5],
    });
    const projectedHeight = new Path(null, { stroke: GaussLawColors.accentColorProperty, lineWidth: 6 });
    const patch = new Path(null, { stroke: GaussLawColors.surfaceColorProperty, lineWidth: 7, lineCap: "round" });
    const normalArrow = new ArrowNode(0, 0, NORMAL_LENGTH, 0, {
      headWidth: 20,
      headHeight: 20,
      tailWidth: 6,
      fill: GaussLawColors.measurementColorProperty,
      stroke: null,
      cursor: "pointer",
      translation: center,
    });
    normalArrow.touchArea = normalArrow.localBounds.dilated(12);
    normalArrow.mouseArea = normalArrow.localBounds.dilated(6);
    const normalLabel = new Text(strings.normalStringProperty, {
      font: FONTS.LABEL,
      fill: GaussLawColors.measurementColorProperty,
      maxWidth: 80,
    });
    const labelBackgrounds = [fieldLabel, normalLabel].map(createLabelBackground);
    this.children = [
      new Rectangle(0, 0, width, height, { fill: GaussLawColors.windowBackgroundColorProperty }),
      fieldLines,
      projection,
      projectedHeight,
      patch,
      normalArrow,
      ...labelBackgrounds,
      fieldLabel,
      normalLabel,
      new Rectangle(0, 0, width, height, { stroke: GaussLawColors.graphAxisColorProperty }),
    ];

    // Pointer-only: the Tilt slider in the control panel is the keyboard path.
    normalArrow.addInputListener(
      new DragListener({
        drag: (event) => {
          const offset = this.globalToLocalPoint(event.pointer.point).minus(center);
          // Below the center, hold the nearer end of the range instead of jumping across it.
          const degrees =
            offset.y > 0 ? (offset.x < 0 ? TILT_RANGE.max : TILT_RANGE.min) : (-offset.angle * 180) / Math.PI;
          model.tiltProperty.value = clamp(roundSymmetric(Math.abs(degrees)), TILT_RANGE.min, TILT_RANGE.max);
        },
      }),
    );

    model.fieldProperty.link((field) => {
      const shape = new Shape();
      const count = roundSymmetric(field / FIELD_PER_LINE);
      for (let i = 0; i < count; i++) {
        const y = ((i + 0.5) * height) / count;
        shape.moveTo(0, y).lineTo(width, y);
        for (const x of [width * 0.2, width * 0.85]) {
          shape
            .moveTo(x - ARROWHEAD, y - ARROWHEAD / 2)
            .lineTo(x, y)
            .lineTo(x - ARROWHEAD, y + ARROWHEAD / 2);
        }
      }
      fieldLines.shape = shape;
    });
    Multilink.multilink(
      [model.tiltProperty, model.sideProperty, model.showProjectionProperty, normalLabel.localBoundsProperty],
      (tilt, side, showProjection) => {
        const angle = (tilt * Math.PI) / 180;
        // The screen's y axis points down, so the normal turns counterclockwise for a negative angle.
        const normal = Vector2.createPolar(1, -angle);
        const along = normal.perpendicular.timesScalar((side * scale) / 2);
        const [start, end] = [center.minus(along), center.plus(along)];
        patch.shape = Shape.lineSegment(start, end);
        normalArrow.rotation = -angle;
        // Beyond the tip, and farther out the more sideways the arrow points, so the two never touch.
        const clearance = LABEL_GAP + (Math.abs(normal.x) * normalLabel.width) / 2;
        normalLabel.center = center.plus(normal.timesScalar(NORMAL_LENGTH + clearance));
        const edge = width - 12;
        projection.shape = new Shape().moveToPoint(start).lineTo(edge, start.y).moveToPoint(end).lineTo(edge, end.y);
        projectedHeight.shape = Shape.lineSegment(edge, start.y, edge, end.y);
        projection.visible = showProjection;
        projectedHeight.visible = showProjection;
      },
    );
  }
}
