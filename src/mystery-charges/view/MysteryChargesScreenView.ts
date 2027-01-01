/**
 * MysteryChargesScreenView.ts
 *
 * The spheres above the flux meter and the feedback, with controls on the right.
 */

import { DerivedProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, Text, VBox } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton, createStatusText } from "../../common/view/createScreenControls.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS, PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { MysteryChargesModel } from "../model/MysteryChargesModel.js";
import { FluxMeterNode } from "./FluxMeterNode.js";
import { MysteryChargesControlPanel } from "./MysteryChargesControlPanel.js";
import { MysteryChargesScreenSummaryContent } from "./MysteryChargesScreenSummaryContent.js";
import { createVerdictTextProperty } from "./mysteryDescriptions.js";
import { SpheresNode } from "./SpheresNode.js";

const VIEW_HEIGHT = 412;
/** Pixels per meter. */
const SCALE = 205;
const FEEDBACK_WIDTH = 350;
const FEEDBACK_HEIGHT = 110;

export type MysteryChargesScreenViewOptions = ScreenViewOptions;

export class MysteryChargesScreenView extends ScreenView {
  public constructor(model: MysteryChargesModel, providedOptions?: MysteryChargesScreenViewOptions) {
    const options = optionize<MysteryChargesScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new MysteryChargesScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const spheres = new SpheresNode(model, PLAY_AREA_WIDTH, VIEW_HEIGHT, SCALE);
    spheres.x = SCREEN_VIEW_MARGIN;
    spheres.y = SCREEN_VIEW_MARGIN;

    const meter = new FluxMeterNode(model);
    meter.left = SCREEN_VIEW_MARGIN;
    meter.top = SCREEN_VIEW_MARGIN + VIEW_HEIGHT + 14;

    const verdictTextProperty = createVerdictTextProperty(model);
    const verdictText = createStatusText(verdictTextProperty, FEEDBACK_WIDTH, FEEDBACK_HEIGHT);
    new DerivedProperty([model.verdictProperty], (verdict) => verdict?.kind === "solved").link((isSolved) => {
      verdictText.fill = isSolved ? GaussLawColors.successColorProperty : GaussLawColors.warningColorProperty;
    });
    const feedback = new VBox({
      align: "left",
      spacing: 10,
      children: [
        new Text(StringManager.getInstance().getCommonStrings().chargeRuleStringProperty, {
          font: FONTS.LABEL,
          fill: GaussLawColors.textColorProperty,
          maxWidth: FEEDBACK_WIDTH,
        }),
        verdictText,
      ],
      left: SCREEN_VIEW_MARGIN + PLAY_AREA_WIDTH - FEEDBACK_WIDTH,
      top: meter.top,
    });

    const controlPanel = new MysteryChargesControlPanel(model, verdictTextProperty);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      commonA11y.resetAllHelpStringProperty,
      commonA11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );

    for (const node of [createBackground(this.layoutBounds), spheres, meter, feedback, controlPanel, resetAllButton]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...meter.focusOrder, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
