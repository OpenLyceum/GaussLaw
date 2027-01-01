/**
 * ChargeNode.ts
 *
 * A charge drawn as a ball with its value, and a version that can be moved by
 * pointer or arrow keys on the charge grid.
 */

import { DerivedProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { type Bounds2, roundSymmetric, toFixedNumber, Vector2, type Vector2Property } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Circle, InteractiveHighlighting, Node, RichDragListener, Text } from "scenerystack/scenery";
import GaussLawColors from "../../GaussLawColors.js";
import { CHARGE_GRID, CHARGE_KEYBOARD_STEP, FONTS } from "../../GaussLawConstants.js";
import { formatCharge } from "./formatSigned.js";

const BALL_RADIUS = 17;

function snapToGrid({ x, y }: Vector2): Vector2 {
  const snap = (value: number) => toFixedNumber(roundSymmetric(value / CHARGE_GRID) * CHARGE_GRID, 2);
  return new Vector2(snap(x), snap(y));
}

/** A ball colored by sign, labeled with its value in nC after an optional name. */
export function createChargeBall(chargeProperty: TReadOnlyProperty<number>, name = ""): Node {
  const text = new Text(new DerivedProperty([chargeProperty], (charge) => `${name} ${formatCharge(charge)}`.trim()), {
    font: FONTS.TITLE,
    fill: GaussLawColors.chargeTextColorProperty,
    maxWidth: 2 * BALL_RADIUS - 5,
  });
  text.localBoundsProperty.link(() => {
    text.center = Vector2.ZERO;
  });
  const ball = new Circle(BALL_RADIUS, { stroke: GaussLawColors.windowBackgroundColorProperty });
  chargeProperty.link((charge) => {
    ball.fill =
      charge === 0
        ? GaussLawColors.neutralChargeColorProperty
        : charge > 0
          ? GaussLawColors.positiveChargeColorProperty
          : GaussLawColors.negativeChargeColorProperty;
  });
  return new Node({ children: [ball, text] });
}

export type ChargeNodeOptions = {
  chargeProperty: TReadOnlyProperty<number>;
  /** Short name drawn on the ball. */
  name?: string;
  /** Position in model coordinates (m). */
  positionProperty: Vector2Property;
  transform: ModelViewTransform2;
  /** Where the charge may go (m). */
  dragBounds: Bounds2;
  accessibleName: TReadOnlyProperty<string>;
  helpText: TReadOnlyProperty<string>;
  /** What to say after a completed move. */
  createMovedResponse: () => string;
};

/** Lives as long as its screen, so it has no dispose. */
export class ChargeNode extends InteractiveHighlighting(Node) {
  public constructor(options: ChargeNodeOptions) {
    super({
      children: [createChargeBall(options.chargeProperty, options.name)],
      cursor: "move",
      tagName: "div",
      ariaRole: "application",
      focusable: true,
      focusHighlight: Shape.circle(0, 0, BALL_RADIUS + 5),
      accessibleName: options.accessibleName,
      accessibleHelpText: options.helpText,
    });
    this.touchArea = Shape.circle(0, 0, BALL_RADIUS + 8);
    const step = options.transform.modelToViewDeltaX(CHARGE_KEYBOARD_STEP);
    const fineStep = options.transform.modelToViewDeltaX(CHARGE_GRID);
    this.addInputListener(
      new RichDragListener({
        positionProperty: options.positionProperty,
        transform: options.transform,
        dragBoundsProperty: new Property(options.dragBounds),
        mapPosition: snapToGrid,
        end: (_event, listener) => {
          if (!listener.interrupted) {
            this.addAccessibleContextResponse(options.createMovedResponse());
          }
        },
        keyboardDragListenerOptions: { dragDelta: step, shiftDragDelta: fineStep },
      }),
    );
    options.positionProperty.link((position) => {
      this.translation = options.transform.modelToViewPosition(position);
    });
  }
}
