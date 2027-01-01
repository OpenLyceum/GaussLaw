/**
 * TotalsNode.ts
 *
 * The flux summed over the tiles, the charge inside divided by ε₀, and their
 * difference, hidden until a prediction is checked; and a key to the colors.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, Line, type Path, Rectangle, Text, VBox } from "scenerystack/scenery";
import { formatSigned } from "../../common/view/formatSigned.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { DeformModel } from "../model/DeformModel.js";

const SWATCH_WIDTH = 24;

export class TotalsNode extends VBox {
  public constructor(model: DeformModel, width: number) {
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getDeformStrings();

    const createReadout = (title: TReadOnlyProperty<string>, fluxProperty: TReadOnlyProperty<number | null>) =>
      new VBox({
        align: "left",
        spacing: 3,
        children: [
          new Text(title, { font: FONTS.TITLE, fill: GaussLawColors.accentColorProperty, maxWidth: width }),
          new Text(
            new DerivedProperty(
              [
                model.isTotalShownProperty,
                fluxProperty,
                common.hiddenStringProperty,
                common.notDefinedStringProperty,
                common.fluxPatternStringProperty,
              ],
              (isShown, flux, hidden, notDefined, pattern) => {
                if (!isShown) {
                  return hidden;
                }
                return flux === null ? notDefined : StringUtils.fillIn(pattern, { value: formatSigned(flux, 1) });
              },
            ),
            { font: FONTS.LABEL, fill: GaussLawColors.textColorProperty, maxWidth: width },
          ),
        ],
      });

    const createKey = (label: TReadOnlyProperty<string>, swatch: Path) =>
      new HBox({
        spacing: 8,
        children: [
          swatch,
          new Text(label, {
            font: FONTS.LABEL,
            fill: GaussLawColors.textColorProperty,
            maxWidth: width - SWATCH_WIDTH - 8,
          }),
        ],
      });

    super({
      align: "left",
      spacing: 16,
      children: [
        createReadout(
          strings.tileSumStringProperty,
          new DerivedProperty([model.tileSumProperty, model.gaussFluxProperty], (sum, exact) =>
            exact === null ? null : sum,
          ),
        ),
        createReadout(strings.chargeInsideStringProperty, model.gaussFluxProperty),
        createReadout(
          strings.differenceStringProperty,
          new DerivedProperty([model.tileSumProperty, model.gaussFluxProperty], (sum, exact) =>
            exact === null ? null : sum - exact,
          ),
        ),
        new Text(common.chargeRuleStringProperty, {
          font: FONTS.LABEL,
          fill: GaussLawColors.textColorProperty,
          maxWidth: width,
        }),
        createKey(
          strings.fluxOutStringProperty,
          new Rectangle(0, 0, SWATCH_WIDTH, 14, { fill: GaussLawColors.fluxOutColorProperty }),
        ),
        createKey(
          strings.fluxInStringProperty,
          new Rectangle(0, 0, SWATCH_WIDTH, 14, { fill: GaussLawColors.fluxInColorProperty }),
        ),
        createKey(
          strings.startShapeStringProperty,
          new Line(0, 0, SWATCH_WIDTH, 0, {
            stroke: GaussLawColors.startShapeColorProperty,
            lineWidth: 2,
            lineDash: [7, 6],
          }),
        ),
      ],
    });
  }
}
