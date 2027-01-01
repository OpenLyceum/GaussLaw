/**
 * ClosedSurfaceScreenView.ts
 *
 * The cube and charge on the left, face-by-face flux in the middle, and controls
 * on the right.
 */

import { PatternStringProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, Text } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS, PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ClosedSurfaceModel } from "../model/ClosedSurfaceModel.js";
import { ClosedSurfaceControlPanel } from "./ClosedSurfaceControlPanel.js";
import { ClosedSurfaceScreenSummaryContent } from "./ClosedSurfaceScreenSummaryContent.js";
import { CubeViewNode } from "./CubeViewNode.js";
import { createPlaceProperty } from "./closedSurfaceDescriptions.js";
import { FluxBarsNode } from "./FluxBarsNode.js";

const VIEW_SIZE = 450;
const TITLE_HEIGHT = 22;
const GAP = 22;

export type ClosedSurfaceScreenViewOptions = ScreenViewOptions;

export class ClosedSurfaceScreenView extends ScreenView {
  public constructor(model: ClosedSurfaceModel, providedOptions?: ClosedSurfaceScreenViewOptions) {
    const options = optionize<ClosedSurfaceScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new ClosedSurfaceScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getClosedSurfaceStrings();
    const a11y = StringManager.getInstance().getClosedSurfaceA11yStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const title = new Text(strings.viewTitleStringProperty, {
      font: FONTS.TITLE,
      fill: GaussLawColors.textColorProperty,
      maxWidth: VIEW_SIZE,
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });
    const movedProperty = new PatternStringProperty(a11y.responses.movedPatternStringProperty, {
      place: createPlaceProperty(model),
    });
    const cubeView = new CubeViewNode(model, VIEW_SIZE, movedProperty);
    cubeView.x = SCREEN_VIEW_MARGIN;
    cubeView.y = SCREEN_VIEW_MARGIN + TITLE_HEIGHT;

    const bars = new FluxBarsNode(model, PLAY_AREA_WIDTH - VIEW_SIZE - GAP);
    bars.x = SCREEN_VIEW_MARGIN + VIEW_SIZE + GAP;
    bars.y = SCREEN_VIEW_MARGIN;

    const chargeRule = new Text(StringManager.getInstance().getCommonStrings().chargeRuleStringProperty, {
      font: FONTS.LABEL,
      fill: GaussLawColors.textColorProperty,
      maxWidth: VIEW_SIZE,
      left: SCREEN_VIEW_MARGIN,
      top: cubeView.y + VIEW_SIZE + 12,
    });

    const controlPanel = new ClosedSurfaceControlPanel(model);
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

    for (const node of [
      createBackground(this.layoutBounds),
      title,
      cubeView,
      bars,
      chargeRule,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [cubeView.chargeNode, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
