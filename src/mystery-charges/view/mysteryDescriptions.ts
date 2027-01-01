/**
 * mysteryDescriptions.ts
 *
 * Localized text about readings, verdicts and revealed charges, shared by the
 * view, the spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatCharge, formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { MysteryChargesModel, SurfaceName } from "../model/MysteryChargesModel.js";
import type { HiddenCharge } from "../model/mysteryCases.js";

/** Feedback on the submitted answer, or an empty string before checking. */
export function createVerdictTextProperty(model: MysteryChargesModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getMysteryChargesStrings();
  return new DerivedProperty(
    [
      model.verdictProperty,
      strings.noReadingsStringProperty,
      strings.mismatchPatternStringProperty,
      strings.ambiguousPatternStringProperty,
      strings.solvedStringProperty,
      strings.sphereAStringProperty,
      strings.sphereBStringProperty,
      strings.outerSkinStringProperty,
    ],
    (verdict, noReadings, mismatchPattern, ambiguousPattern, solved, sphereA, sphereB, outerSkin) => {
      switch (verdict?.kind) {
        case "noReadings":
          return noReadings;
        case "mismatch":
          return StringUtils.fillIn(mismatchPattern, {
            answer: formatCharge(verdict.answerCharge),
            reading: formatCharge(verdict.readingCharge),
            surface: { sphereA, sphereB, outerSkin }[verdict.surface],
          });
        case "ambiguous":
          return StringUtils.fillIn(ambiguousPattern, {
            onlyA: formatCharge(verdict.alternative.onlyA),
            both: formatCharge(verdict.alternative.both),
            onlyB: formatCharge(verdict.alternative.onlyB),
          });
        case "solved":
          return solved;
        default:
          return "";
      }
    },
  );
}

/** The flux reading for a surface, or a note that there is none yet. */
export function createReadingProperty(model: MysteryChargesModel, surface: SurfaceName): TReadOnlyProperty<string> {
  return new DerivedProperty(
    [
      model.meteredProperty,
      model.hiddenChargesProperty,
      StringManager.getInstance().getMysteryChargesStrings().noReadingStringProperty,
      StringManager.getInstance().getCommonStrings().fluxPatternStringProperty,
    ],
    (metered, _hiddenCharges, noReading, pattern) =>
      metered.includes(surface)
        ? StringUtils.fillIn(pattern, { value: formatSigned(model.readFlux(surface), 0) })
        : noReading,
  );
}

/** The hidden charges once the case is solved, and until then a note that they are hidden. */
export function createChargesProperty(model: MysteryChargesModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getMysteryChargesA11yStrings();
  return new DerivedProperty(
    [
      model.verdictProperty,
      model.hiddenChargesProperty,
      a11y.chargesHiddenStringProperty,
      a11y.chargesShownPatternStringProperty,
      StringManager.getInstance().getCommonA11yStrings().listSeparatorStringProperty,
    ],
    (verdict, charges, hidden, pattern, separator) => {
      if (verdict?.kind !== "solved") {
        return hidden;
      }
      const list = (region: HiddenCharge["region"]) =>
        charges
          .filter((charge) => charge.region === region)
          .map(({ charge }) => formatCharge(charge))
          .join(separator);
      return StringUtils.fillIn(pattern, {
        onlyA: list("onlyA"),
        both: list("both"),
        onlyB: list("onlyB"),
        outside: list("outside"),
      });
    },
  );
}
