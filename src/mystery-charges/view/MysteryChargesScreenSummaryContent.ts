/**
 * MysteryChargesScreenSummaryContent.ts
 *
 * Screen summary for Mystery Charges. The charges are listed only once they are shown.
 */

import { PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { MysteryChargesModel } from "../model/MysteryChargesModel.js";
import { createChargesProperty, createReadingProperty } from "./mysteryDescriptions.js";

export class MysteryChargesScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: MysteryChargesModel) {
    const a11y = StringManager.getInstance().getMysteryChargesA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        case: model.caseProperty,
        sphereA: createReadingProperty(model, "sphereA"),
        sphereB: createReadingProperty(model, "sphereB"),
        outerSkin: createReadingProperty(model, "outerSkin"),
        charges: createChargesProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
