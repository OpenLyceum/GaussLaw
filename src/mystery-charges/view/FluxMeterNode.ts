/**
 * FluxMeterNode.ts
 *
 * A button and a reading for each closed surface.
 */

import { StringUtils } from "scenerystack/phetcommon";
import { GridBox, type Node, Text, VBox } from "scenerystack/scenery";
import { createPushButton } from "../../common/view/createPushButton.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { createHeading } from "../../common/view/panelControls.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type MysteryChargesModel, SURFACES } from "../model/MysteryChargesModel.js";
import { createReadingProperty } from "./mysteryDescriptions.js";

const BUTTON_TEXT_WIDTH = 160;
const READING_WIDTH = 130;

export class FluxMeterNode extends VBox {
  /** The buttons in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: MysteryChargesModel) {
    const strings = StringManager.getInstance().getMysteryChargesStrings();
    const a11y = StringManager.getInstance().getMysteryChargesA11yStrings();
    const labels = {
      sphereA: strings.meterSphereAStringProperty,
      sphereB: strings.meterSphereBStringProperty,
      outerSkin: strings.meterOuterSkinStringProperty,
    };
    const names = {
      sphereA: strings.sphereAStringProperty,
      sphereB: strings.sphereBStringProperty,
      outerSkin: strings.outerSkinStringProperty,
    };
    const buttons = SURFACES.map((surface) => {
      const button = createPushButton(
        labels[surface],
        a11y.controls.meterHelpStringProperty,
        () => {
          model.meter(surface);
          button.addAccessibleContextResponse(
            StringUtils.fillIn(a11y.responses.readingPatternStringProperty.value, {
              surface: names[surface].value,
              flux: formatSigned(model.readFlux(surface), 0),
            }),
          );
        },
        BUTTON_TEXT_WIDTH,
      );
      return button;
    });
    const readings = SURFACES.map(
      (surface) =>
        new Text(createReadingProperty(model, surface), {
          font: FONTS.LABEL,
          fill: GaussLawColors.textColorProperty,
          maxWidth: READING_WIDTH,
        }),
    );
    super({
      align: "left",
      spacing: 8,
      children: [
        createHeading(strings.meterHeadingStringProperty),
        new GridBox({
          xSpacing: 14,
          ySpacing: 6,
          xAlign: "left",
          rows: buttons.map((button, i) => [button, readings[i] as Text]),
        }),
      ],
    });
    this.focusOrder = buttons;
  }
}
