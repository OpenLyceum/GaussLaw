/**
 * SurfacePatchControlPanel.ts
 *
 * Field, patch and tilt, drawing options, and the goal to reach.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { GaussLawPanel } from "../../common/GaussLawPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createCheckbox,
  createHeading,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/panelControls.js";
import { CONTROL_PANEL_WIDTH } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import { FLUX_GOALS, type SurfacePatchModel } from "../model/SurfacePatchModel.js";
import { createGoalVerdictProperty } from "./surfacePatchDescriptions.js";

export class SurfacePatchControlPanel extends GaussLawPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: SurfacePatchModel) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getSurfacePatchStrings();
    const a11y = StringManager.getInstance().getSurfacePatchA11yStrings();

    const fieldControl = createNumberControl({
      title: strings.fieldStrengthStringProperty,
      property: model.fieldProperty,
      range: model.fieldProperty.range,
      delta: 10,
      decimalPlaces: 0,
      valuePattern: strings.fieldPatternStringProperty,
      helpText: a11y.controls.fieldHelpStringProperty,
    });
    const sideControl = createNumberControl({
      title: strings.sideStringProperty,
      property: model.sideProperty,
      range: model.sideProperty.range,
      delta: 0.1,
      decimalPlaces: 1,
      valuePattern: common.metersPatternStringProperty,
      helpText: a11y.controls.sideHelpStringProperty,
    });
    const tiltControl = createNumberControl({
      title: strings.tiltStringProperty,
      property: model.tiltProperty,
      range: model.tiltProperty.range,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: strings.degreesPatternStringProperty,
      helpText: a11y.controls.tiltHelpStringProperty,
      keyboardStep: 5,
    });
    const projectionCheckbox = createCheckbox(
      model.showProjectionProperty,
      strings.showProjectionStringProperty,
      a11y.controls.showProjectionHelpStringProperty,
    );
    const curveCheckbox = createCheckbox(
      model.showCurveProperty,
      strings.showCurveStringProperty,
      a11y.controls.showCurveHelpStringProperty,
    );
    const goalLabels = {
      half: strings.goalHalfStringProperty,
      zero: strings.goalZeroStringProperty,
      mostNegative: strings.goalMostNegativeStringProperty,
    };
    const goalRadioGroup = createRadioGroup(
      model.goalProperty,
      FLUX_GOALS.map((value) => ({ value, label: goalLabels[value] })),
      strings.goalHeadingStringProperty,
      a11y.controls.goalHelpStringProperty,
    );
    const verdictProperty = createGoalVerdictProperty(model);
    const checkButton = createPushButton(common.checkStringProperty, a11y.controls.checkHelpStringProperty, () => {
      model.isSubmittedProperty.value = true;
      checkButton.addAccessibleContextResponse(verdictProperty.value);
    });
    const verdictText = createVerdictText(
      verdictProperty,
      new DerivedProperty([model.goalProperty, model.cosineProperty], () => model.isGoalMet),
    );

    super(
      panelColumn([
        fieldControl,
        sideControl,
        tiltControl,
        projectionCheckbox,
        curveCheckbox,
        createHeading(strings.goalHeadingStringProperty),
        goalRadioGroup,
        checkButton,
        verdictText,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [
      fieldControl,
      sideControl,
      tiltControl,
      projectionCheckbox,
      curveCheckbox,
      goalRadioGroup,
      checkButton,
    ];
  }
}
