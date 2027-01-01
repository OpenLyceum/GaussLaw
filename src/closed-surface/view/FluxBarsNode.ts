/**
 * FluxBarsNode.ts
 *
 * A signed bar and a number for each face, and the total below them. Bars are
 * drawn relative to the whole flux of the charge, which is listed in the caption.
 */

import { DerivedProperty, Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Line, Node, Rectangle, Text } from "scenerystack/scenery";
import { FLUX_PER_NANOCOULOMB } from "../../common/model/electrostatics.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import { BOX_FACES, type ClosedSurfaceModel } from "../model/ClosedSurfaceModel.js";

const ROW_HEIGHT = 36;
const BAR_HEIGHT = 20;
const LABEL_WIDTH = 66;
const VALUE_WIDTH = 46;
const HEADER_HEIGHT = 44;
/** Most height a caption may take, in any language. */
const CAPTION_HEIGHT = 34;

export class FluxBarsNode extends Node {
  public constructor(model: ClosedSurfaceModel, width: number) {
    super();
    const common = StringManager.getInstance().getCommonStrings();
    const strings = StringManager.getInstance().getClosedSurfaceStrings();
    const halfBar = (width - LABEL_WIDTH - VALUE_WIDTH) / 2;
    const zeroX = LABEL_WIDTH + halfBar;

    const createText = (
      string: TReadOnlyProperty<string>,
      align: "left" | "centerX" | "right",
      x: number,
      y: number,
      maxWidth: number,
      font = FONTS.LABEL,
    ) => {
      const text = new Text(string, { font, fill: GaussLawColors.textColorProperty, maxWidth });
      text.localBoundsProperty.link(() => {
        text[align] = x;
        text.centerY = y;
      });
      return text;
    };

    /** One row: name, bar and number. A flux of null draws no bar. */
    const createRow = (
      name: TReadOnlyProperty<string>,
      fluxProperty: TReadOnlyProperty<number | null>,
      valueText: TReadOnlyProperty<string>,
      y: number,
    ): Node => {
      const bar = new Rectangle(0, 0, 0, 0);
      Multilink.multilink([fluxProperty, model.chargeProperty], (flux, charge) => {
        const length = flux === null || charge === 0 ? 0 : flux / (Math.abs(charge) * FLUX_PER_NANOCOULOMB);
        bar.setRect(zeroX + Math.min(0, length) * halfBar, y - BAR_HEIGHT / 2, Math.abs(length) * halfBar, BAR_HEIGHT);
        bar.fill = length < 0 ? GaussLawColors.fluxInColorProperty : GaussLawColors.fluxOutColorProperty;
      });
      return new Node({
        children: [
          createText(name, "left", 0, y, LABEL_WIDTH - 6),
          bar,
          createText(valueText, "right", width, y, VALUE_WIDTH - 4),
        ],
      });
    };

    const names = {
      left: strings.leftStringProperty,
      right: strings.rightStringProperty,
      front: strings.frontStringProperty,
      back: strings.backStringProperty,
      bottom: strings.bottomStringProperty,
      top: strings.topStringProperty,
    };
    const faceRows = BOX_FACES.map((face, i) => {
      const fluxProperty = new DerivedProperty([model.faceFluxesProperty], (fluxes) => fluxes?.[face] ?? null);
      return createRow(
        names[face],
        fluxProperty,
        new DerivedProperty([fluxProperty], (flux) => (flux === null ? "\u2013" : formatSigned(flux, 0))),
        HEADER_HEIGHT + (i + 0.5) * ROW_HEIGHT,
      );
    });
    const facesBottom = HEADER_HEIGHT + BOX_FACES.length * ROW_HEIGHT;
    const totalRow = createRow(
      strings.totalStringProperty,
      new DerivedProperty([model.isTotalShownProperty, model.totalFluxProperty], (isShown, flux) =>
        isShown ? flux : null,
      ),
      new DerivedProperty(
        [model.isTotalShownProperty, model.totalFluxProperty, common.hiddenStringProperty],
        (isShown, flux, hidden) => (isShown ? (flux === null ? "\u2013" : formatSigned(flux, 0)) : hidden),
      ),
      facesBottom + 8 + ROW_HEIGHT / 2,
    );
    const totalBottom = facesBottom + 8 + ROW_HEIGHT;

    const caption = createStatusText(strings.barScaleStringProperty, width, CAPTION_HEIGHT);
    caption.font = FONTS.SMALL;
    caption.y = totalBottom + 20;
    const axisStroke = { stroke: GaussLawColors.graphAxisColorProperty };
    this.children = [
      createText(strings.facesTitleStringProperty, "left", 0, 9, width, FONTS.TITLE),
      createText(strings.inStringProperty, "left", LABEL_WIDTH, 33, halfBar - 4, FONTS.SMALL),
      createText(strings.outStringProperty, "right", zeroX + halfBar, 33, halfBar - 4, FONTS.SMALL),
      ...faceRows,
      new Line(0, facesBottom + 4, width, facesBottom + 4, axisStroke),
      totalRow,
      new Line(zeroX, HEADER_HEIGHT, zeroX, totalBottom, axisStroke),
      caption,
    ];
  }
}
