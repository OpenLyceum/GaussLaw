/**
 * deformDescriptions.ts
 *
 * Localized text about the charges, the total and the prediction, shared by the
 * panel, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatCharge, formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { DeformModel } from "../model/DeformModel.js";

/**
 * Feedback on the submitted prediction, or an empty string before checking. While a charge is on
 * the surface it says so, checked or not.
 */
export function createVerdictProperty(model: DeformModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getDeformStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.enclosedChargeProperty,
      model.startProperty,
      model.placesProperty,
      strings.correctStringProperty,
      strings.incorrectStringProperty,
      strings.explainSamePatternStringProperty,
      strings.explainChangePatternStringProperty,
      strings.onSurfacePatternStringProperty,
      StringManager.getInstance().getCommonA11yStrings().listSeparatorStringProperty,
    ],
    (submitted, charge, start, places, correct, incorrect, samePattern, changePattern, onSurfacePattern, separator) => {
      if (charge === null) {
        const names = model.charges.filter((_charge, i) => places[i] === "onSurface").map(({ name }) => name);
        return StringUtils.fillIn(onSurfacePattern, { names: names.join(separator) });
      }
      if (submitted === null) {
        return "";
      }
      const change = model.change;
      const explanation = StringUtils.fillIn(change === "same" ? samePattern : changePattern, {
        before: formatCharge(start.enclosedCharge),
        now: formatCharge(charge),
      });
      return `${submitted === change ? correct : incorrect} ${explanation}`;
    },
  );
}

/** A sentence for each charge, in the order of `model.charges`. */
export function createPlaceSentencesProperty(model: DeformModel): TReadOnlyProperty<readonly string[]> {
  const a11y = StringManager.getInstance().getDeformA11yStrings();
  return new DerivedProperty(
    [
      model.placesProperty,
      a11y.placePatternStringProperty,
      a11y.insideStringProperty,
      a11y.outsideStringProperty,
      a11y.onSurfaceStringProperty,
    ],
    (places, pattern, inside, outside, onSurface) =>
      model.charges.map(({ name, charge }, i) =>
        StringUtils.fillIn(pattern, {
          name,
          charge: formatCharge(charge),
          place: { inside, outside, onSurface }[places[i] ?? "outside"],
        }),
      ),
  );
}

/** The totals once they are shown, and until then a note that they are hidden. */
export function createTotalProperty(model: DeformModel): TReadOnlyProperty<string> {
  return new DerivedProperty(
    [
      model.isTotalShownProperty,
      model.tileSumProperty,
      model.gaussFluxProperty,
      StringManager.getInstance().getDeformA11yStrings().totalPatternStringProperty,
      StringManager.getInstance().getCommonA11yStrings().totalHiddenStringProperty,
      StringManager.getInstance().getCommonStrings().notDefinedStringProperty,
    ],
    (isShown, sum, exact, pattern, hidden, notDefined) =>
      isShown
        ? StringUtils.fillIn(pattern, {
            sum: exact === null ? notDefined : formatSigned(sum, 1),
            exact: exact === null ? notDefined : formatSigned(exact, 1),
          })
        : hidden,
  );
}
