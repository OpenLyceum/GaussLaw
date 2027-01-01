/**
 * SurfacePatchScreenSummaryContent.ts
 *
 * Screen summary for Surface Patch, with a live description of the patch and its flux.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";

export class SurfacePatchScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: SurfacePatchModel) {
    const a11y = StringManager.getInstance().getSurfacePatchA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        field: new DerivedProperty([model.fieldProperty], (field) => formatSigned(field, 0)),
        area: new DerivedProperty([model.sideProperty], (side) => formatSigned(side * side, 2)),
        tilt: new DerivedProperty([model.tiltProperty], (tilt) => formatSigned(tilt, 0)),
        flux: new DerivedProperty([model.fluxProperty], (flux) => formatSigned(flux, 1)),
        count: new DerivedProperty([model.measurementsProperty], (points) => points.length),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
