/**
 * DeformControlPanel.ts
 *
 * Mesh size, the prediction about the total flux, and the starting shape it is
 * compared with.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { GaussLawPanel } from "../../common/GaussLawPanel.js";
import { createPredictionControls } from "../../common/view/createPredictionControls.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createCheckbox, createHeading, createRadioGroup, panelColumn } from "../../common/view/panelControls.js";
import { CONTROL_PANEL_WIDTH, MESH_SIZES } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { DeformModel, FluxChange } from "../model/DeformModel.js";
import { createVerdictProperty } from "./deformDescriptions.js";

export class DeformControlPanel extends GaussLawPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: DeformModel) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getDeformStrings();
    const a11y = StringManager.getInstance().getDeformA11yStrings();

    const meshRadioGroup = createRadioGroup<number>(
      model.meshSizeProperty,
      MESH_SIZES.map((tilesAround) => ({
        value: tilesAround,
        label: new PatternStringProperty(a11y.controls.tilesPatternStringProperty, { count: tilesAround ** 2 / 2 }),
      })),
      strings.meshHeadingStringProperty,
      a11y.controls.meshHelpStringProperty,
    );
    const totalCheckbox = createCheckbox(
      model.alwaysShowTotalProperty,
      common.alwaysShowTotalStringProperty,
      StringManager.getInstance().getCommonA11yStrings().alwaysShowTotalHelpStringProperty,
    );
    const verdictProperty = createVerdictProperty(model);
    const predictionControls = createPredictionControls<FluxChange>({
      prediction: model.prediction,
      question: strings.questionStringProperty,
      choices: [
        { value: "more", label: strings.moreStringProperty },
        { value: "same", label: strings.sameStringProperty },
        { value: "less", label: strings.lessStringProperty },
      ],
      helpText: a11y.controls.questionHelpStringProperty,
      checkHelpText: a11y.controls.checkHelpStringProperty,
      verdictProperty,
      isCorrectProperty: new DerivedProperty(
        [model.prediction.submittedProperty, model.enclosedChargeProperty, model.startProperty],
        (submitted) => submitted !== null && submitted === model.change,
      ),
    });
    const startButton = createPushButton(
      strings.newStartStringProperty,
      a11y.controls.newStartHelpStringProperty,
      () => {
        // While a charge is on the surface there is nothing to compare with; the verdict text says why.
        startButton.addAccessibleContextResponse(
          model.saveStart() ? a11y.responses.startedStringProperty.value : verdictProperty.value,
        );
      },
      180,
    );

    super(
      panelColumn([
        createHeading(strings.meshHeadingStringProperty),
        meshRadioGroup,
        totalCheckbox,
        startButton,
        ...predictionControls.rows,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [meshRadioGroup, totalCheckbox, startButton, ...predictionControls.focusOrder];
  }
}
