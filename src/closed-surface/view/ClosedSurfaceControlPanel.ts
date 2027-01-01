/**
 * ClosedSurfaceControlPanel.ts
 *
 * Charge, cube size, drawing options, and the prediction about the total flux.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { GaussLawPanel } from "../../common/GaussLawPanel.js";
import { createPredictionControls } from "../../common/view/createPredictionControls.js";
import { createCheckbox, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { CONTROL_PANEL_WIDTH } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ClosedSurfaceModel, FluxSign } from "../model/ClosedSurfaceModel.js";
import { createVerdictProperty } from "./closedSurfaceDescriptions.js";

export class ClosedSurfaceControlPanel extends GaussLawPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: ClosedSurfaceModel) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getClosedSurfaceStrings();
    const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();

    const chargeControl = createNumberControl({
      title: strings.chargeStringProperty,
      property: model.chargeProperty,
      range: model.chargeProperty.range,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: common.chargePatternStringProperty,
      helpText: a11y.controls.chargeValueHelpStringProperty,
    });
    const sizeControl = createNumberControl({
      title: strings.boxSizeStringProperty,
      property: model.boxSizeProperty,
      range: model.boxSizeProperty.range,
      delta: 0.1,
      decimalPlaces: 1,
      valuePattern: common.metersPatternStringProperty,
      helpText: a11y.controls.boxSizeHelpStringProperty,
    });
    const fieldCheckbox = createCheckbox(
      model.showFieldProperty,
      strings.showFieldStringProperty,
      a11y.controls.showFieldHelpStringProperty,
    );
    const totalCheckbox = createCheckbox(
      model.alwaysShowTotalProperty,
      common.alwaysShowTotalStringProperty,
      StringManager.getInstance().getCommonA11yStrings().alwaysShowTotalHelpStringProperty,
    );
    const { submittedProperty } = model.prediction;
    const predictionControls = createPredictionControls<FluxSign>({
      prediction: model.prediction,
      question: strings.questionStringProperty,
      choices: [
        { value: "positive", label: strings.positiveStringProperty },
        { value: "negative", label: strings.negativeStringProperty },
        { value: "zero", label: strings.zeroStringProperty },
      ],
      helpText: a11y.controls.questionHelpStringProperty,
      checkHelpText: a11y.controls.checkHelpStringProperty,
      verdictProperty: createVerdictProperty(model),
      isCorrectProperty: new DerivedProperty(
        [submittedProperty, model.totalFluxProperty],
        (submitted) => submitted !== null && submitted === model.totalSign,
      ),
    });

    super(panelColumn([chargeControl, sizeControl, fieldCheckbox, totalCheckbox, ...predictionControls.rows]), {
      minWidth: CONTROL_PANEL_WIDTH,
      maxWidth: CONTROL_PANEL_WIDTH,
    });
    this.focusOrder = [chargeControl, sizeControl, fieldCheckbox, totalCheckbox, ...predictionControls.focusOrder];
  }
}
