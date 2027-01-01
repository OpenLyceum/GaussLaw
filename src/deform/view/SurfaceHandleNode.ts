/**
 * SurfaceHandleNode.ts
 *
 * A grip that moves one point of the outline toward or away from the center. To
 * the keyboard and to assistive technology it is a slider: Right and Up move it
 * outward wherever it sits on the screen.
 */

import { type NumberProperty, PatternStringProperty, Property } from "scenerystack/axon";
import { toFixed, toFixedNumber, Vector2 } from "scenerystack/dot";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { StringUtils } from "scenerystack/phetcommon";
import { Circle, DragListener, Node, type NodeOptions } from "scenerystack/scenery";
import { AccessibleSlider, type AccessibleSliderOptions } from "scenerystack/sun";
import GaussLawColors from "../../GaussLawColors.js";
import { HANDLE_RADIUS_RANGE } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";

const GRIP_RADIUS = 8;
/** Arrow-key, Shift and Page steps (m). */
const STEP = 0.05;
const FINE_STEP = 0.01;
const PAGE_STEP = 0.2;

/** Lives as long as its screen, so it has no dispose. */
export class SurfaceHandleNode extends AccessibleSlider(Node, 0) {
  /**
   * @param radiusProperty - distance from the center (m)
   * @param angle - direction from the center, counterclockwise from the right (radians)
   * @param createResponse - what to say after a keyboard change, or null for nothing
   */
  public constructor(
    radiusProperty: NumberProperty,
    angle: number,
    transform: ModelViewTransform2,
    createResponse: () => string | null,
  ) {
    const metersPattern = StringManager.getInstance().getCommonStrings().metersPatternStringProperty;
    const a11y = StringManager.getInstance().getDeformA11yStrings();
    const options: AccessibleSliderOptions & NodeOptions = {
      valueProperty: radiusProperty,
      enabledRangeProperty: new Property(HANDLE_RADIUS_RANGE),
      keyboardStep: STEP,
      shiftKeyboardStep: FINE_STEP,
      pageKeyboardStep: PAGE_STEP,
      // Repeated steps would otherwise drift off hundredths.
      pdomMapValue: (value: number) => toFixedNumber(value, 2),
      pdomCreateAriaValueText: (value: number | null) =>
        StringUtils.fillIn(metersPattern.value, { value: toFixed(value ?? 0, 2) }),
      pdomDependencies: [metersPattern],
      pdomCreateContextResponseAlert: createResponse,
      accessibleName: new PatternStringProperty(a11y.controls.handleNamePatternStringProperty, {
        angle: toFixed((angle * 180) / Math.PI, 0),
      }),
      accessibleHelpText: a11y.controls.handleHelpStringProperty,
      cursor: "pointer",
      children: [
        new Circle(GRIP_RADIUS, {
          fill: GaussLawColors.handleColorProperty,
          stroke: GaussLawColors.handleStrokeColorProperty,
          lineWidth: 2,
        }),
      ],
    };
    super(options);
    this.touchArea = this.localBounds.dilated(10);
    const direction = Vector2.createPolar(1, angle);

    // Pointer-only: AccessibleSlider handles the keys.
    this.addInputListener(
      new DragListener({
        drag: (event, listener) => {
          const point = transform.viewToModelPosition(listener.currentTarget.globalToParentPoint(event.pointer.point));
          radiusProperty.value = HANDLE_RADIUS_RANGE.constrainValue(toFixedNumber(point.dot(direction), 2));
        },
      }),
    );
    radiusProperty.link((radius) => {
      this.translation = transform.modelToViewPosition(direction.timesScalar(radius));
    });
  }
}
