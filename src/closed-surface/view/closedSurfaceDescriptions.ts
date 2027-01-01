/**
 * closedSurfaceDescriptions.ts
 *
 * Localized text about the charge, the faces and the prediction, shared by the
 * panel, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import { BOX_FACES, type ClosedSurfaceModel } from "../model/ClosedSurfaceModel.js";

/**
 * Feedback on the submitted prediction, or an empty string before checking. While the charge
 * is on a wall it says so, checked or not.
 */
export function createVerdictProperty(model: ClosedSurfaceModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getClosedSurfaceStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.placeProperty,
      model.chargeProperty,
      model.totalFluxProperty,
      strings.correctStringProperty,
      strings.incorrectStringProperty,
      strings.explainOutsideStringProperty,
      strings.explainInsidePatternStringProperty,
      strings.explainNoChargeStringProperty,
      strings.onWallStringProperty,
    ],
    (submitted, place, charge, flux, correct, incorrect, outside, insidePattern, noCharge, onWall) => {
      if (place === "onWall" || flux === null) {
        return onWall;
      }
      if (submitted === null) {
        return "";
      }
      const inside = StringUtils.fillIn(insidePattern, { flux: formatSigned(flux, 0) });
      const explanation = charge === 0 ? noCharge : place === "outside" ? outside : inside;
      return `${submitted === model.totalSign ? correct : incorrect} ${explanation}`;
    },
  );
}

/** Where the charge is, for use in a sentence. */
export function createPlaceProperty(model: ClosedSurfaceModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();
  return new DerivedProperty(
    [model.placeProperty, a11y.insideStringProperty, a11y.outsideStringProperty, a11y.onWallStringProperty],
    (place, inside, outside, onWall) => ({ inside, outside, onWall })[place],
  );
}

/** The flux of every face, or the reason it is not defined. */
export function createFacesProperty(model: ClosedSurfaceModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();
  return new DerivedProperty(
    [
      model.faceFluxesProperty,
      a11y.facesPatternStringProperty,
      StringManager.getInstance().getClosedSurfaceStrings().onWallStringProperty,
    ],
    (fluxes, pattern, onWall) =>
      fluxes === null
        ? onWall
        : StringUtils.fillIn(
            pattern,
            Object.fromEntries(BOX_FACES.map((face) => [face, formatSigned(fluxes[face], 0)])),
          ),
  );
}

/** The total once it is shown, and until then a note that it is hidden. */
export function createTotalProperty(model: ClosedSurfaceModel): TReadOnlyProperty<string> {
  return new DerivedProperty(
    [
      model.isTotalShownProperty,
      model.totalFluxProperty,
      StringManager.getInstance().getClosedSurfaceA11yStrings().totalPatternStringProperty,
      StringManager.getInstance().getCommonA11yStrings().totalHiddenStringProperty,
    ],
    (isShown, flux, pattern, hidden) => {
      if (!isShown) {
        return hidden;
      }
      return flux === null ? "" : StringUtils.fillIn(pattern, { flux: formatSigned(flux, 0) });
    },
  );
}
