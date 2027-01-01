/**
 * ClosedSurfaceScreenSummaryContent.ts
 *
 * Screen summary for Closed Surface. The total is described only while it is shown,
 * so the summary does not give away the answer.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ClosedSurfaceModel } from "../model/ClosedSurfaceModel.js";
import { createFacesProperty, createPlaceProperty, createTotalProperty } from "./closedSurfaceDescriptions.js";

export class ClosedSurfaceScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: ClosedSurfaceModel) {
    const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        charge: new DerivedProperty([model.chargeProperty], (charge) => formatSigned(charge, 0)),
        place: createPlaceProperty(model),
        x: new DerivedProperty([model.positionProperty], ({ x }) => formatSigned(x, 2)),
        y: new DerivedProperty([model.positionProperty], ({ y }) => formatSigned(y, 2)),
        size: new DerivedProperty([model.boxSizeProperty], (size) => formatSigned(size, 1)),
        faces: createFacesProperty(model),
        total: createTotalProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
