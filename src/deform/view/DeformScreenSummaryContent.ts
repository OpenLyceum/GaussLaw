/**
 * DeformScreenSummaryContent.ts
 *
 * Screen summary for Deform. The totals are described only while they are shown.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { DeformModel } from "../model/DeformModel.js";
import { createPlaceSentencesProperty, createTotalProperty } from "./deformDescriptions.js";

export class DeformScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: DeformModel) {
    const a11y = StringManager.getInstance().getDeformA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        places: new DerivedProperty([createPlaceSentencesProperty(model)], (sentences) => sentences.join(" ")),
        tiles: new DerivedProperty([model.tilesProperty], (tiles) => tiles.length),
        total: createTotalProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
