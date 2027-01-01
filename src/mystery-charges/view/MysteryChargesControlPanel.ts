/**
 * MysteryChargesControlPanel.ts
 *
 * The case number and the student's net charge for each region.
 */

import { PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { Utterance } from "scenerystack/utterance-queue";
import { GaussLawPanel } from "../../common/GaussLawPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createHeading, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { CONTROL_PANEL_WIDTH } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { MysteryChargesModel } from "../model/MysteryChargesModel.js";
import { REGIONS } from "../model/mysteryCases.js";

export class MysteryChargesControlPanel extends GaussLawPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: MysteryChargesModel, verdictTextProperty: TReadOnlyProperty<string>) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getMysteryChargesStrings();
    const a11y = StringManager.getInstance().getMysteryChargesA11yStrings();

    const caseControl = createNumberControl({
      title: strings.caseStringProperty,
      property: model.caseProperty,
      range: model.caseProperty.range,
      delta: 1,
      decimalPlaces: 0,
      helpText: a11y.controls.caseHelpStringProperty,
    });
    // One utterance, so dragging the slider through many cases speaks only the last one.
    const caseUtterance = new Utterance({
      alert: new PatternStringProperty(a11y.responses.casePatternStringProperty, { case: model.caseProperty }),
      alertStableDelay: 400,
    });
    model.caseProperty.lazyLink(() => {
      // Reset All has its own announcement.
      if (!model.isResetting) {
        caseControl.addAccessibleContextResponse(caseUtterance);
      }
    });
    const titles = {
      onlyA: strings.onlyAStringProperty,
      both: strings.bothStringProperty,
      onlyB: strings.onlyBStringProperty,
    };
    const answerControls = REGIONS.map((region) =>
      createNumberControl({
        title: titles[region],
        property: model.answerProperties[region],
        range: model.answerProperties[region].range,
        delta: 1,
        decimalPlaces: 0,
        valuePattern: common.chargePatternStringProperty,
        helpText: a11y.controls.answerHelpStringProperty,
      }),
    );
    const checkButton = createPushButton(common.checkStringProperty, a11y.controls.checkHelpStringProperty, () => {
      model.checkAnswer();
      checkButton.addAccessibleContextResponse(verdictTextProperty.value);
    });

    super(
      panelColumn([caseControl, createHeading(strings.answerHeadingStringProperty), ...answerControls, checkButton]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [caseControl, ...answerControls, checkButton];
  }
}
