/**
 * surfacePatchDescriptions.ts
 *
 * Localized feedback on a submitted tilt, shared by the panel and the spoken response.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";

/** Feedback on the submitted tilt, or an empty string before checking. */
export function createGoalVerdictProperty(model: SurfacePatchModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getSurfacePatchStrings();
  return new DerivedProperty(
    [
      model.isSubmittedProperty,
      model.goalProperty,
      model.tiltProperty,
      model.cosineProperty,
      strings.correctHalfStringProperty,
      strings.correctZeroStringProperty,
      strings.correctMostNegativeStringProperty,
      strings.incorrectPatternStringProperty,
    ],
    (isSubmitted, goal, tilt, cosine, half, zero, mostNegative, incorrectPattern) => {
      if (!isSubmitted) {
        return "";
      }
      if (model.isGoalMet) {
        return { half, zero, mostNegative }[goal];
      }
      return StringUtils.fillIn(incorrectPattern, {
        angle: formatSigned(tilt, 0),
        percent: formatSigned(100 * cosine, 0),
      });
    },
  );
}
