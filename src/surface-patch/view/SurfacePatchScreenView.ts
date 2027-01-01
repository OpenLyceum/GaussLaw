/**
 * SurfacePatchScreenView.ts
 *
 * The patch seen from the side and along the field, with a graph of flux against
 * tilt below, and controls on the right.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, Node, Text, VBox } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import GaussLawColors from "../../GaussLawColors.js";
import { FONTS, PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";
import { FluxGraphNode } from "./FluxGraphNode.js";
import { PatchAlongFieldNode } from "./PatchAlongFieldNode.js";
import { PatchSideViewNode } from "./PatchSideViewNode.js";
import { SurfacePatchControlPanel } from "./SurfacePatchControlPanel.js";
import { SurfacePatchScreenSummaryContent } from "./SurfacePatchScreenSummaryContent.js";

/** Pixels per meter in both views. */
const SCALE = 215;
const VIEW_HEIGHT = 260;
const ALONG_FIELD_WIDTH = 250;
const GAP = 16;
const TITLE_HEIGHT = 22;
const SIDE_VIEW_WIDTH = PLAY_AREA_WIDTH - ALONG_FIELD_WIDTH - GAP;
const GRAPH_TOP = SCREEN_VIEW_MARGIN + TITLE_HEIGHT + VIEW_HEIGHT + GAP;

export type SurfacePatchScreenViewOptions = ScreenViewOptions;

export class SurfacePatchScreenView extends ScreenView {
  public constructor(model: SurfacePatchModel, providedOptions?: SurfacePatchScreenViewOptions) {
    const options = optionize<SurfacePatchScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new SurfacePatchScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getSurfacePatchStrings();
    const a11y = StringManager.getInstance().getSurfacePatchA11yStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const titled = (title: TReadOnlyProperty<string>, content: Node, width: number, x: number) => {
      content.y = TITLE_HEIGHT;
      const text = new Text(title, {
        font: FONTS.TITLE,
        fill: GaussLawColors.textColorProperty,
        maxWidth: width,
        top: 0,
      });
      return new Node({ children: [text, content], x, y: SCREEN_VIEW_MARGIN });
    };
    const sideView = titled(
      strings.sideViewStringProperty,
      new PatchSideViewNode(model, SIDE_VIEW_WIDTH, VIEW_HEIGHT, SCALE),
      SIDE_VIEW_WIDTH,
      SCREEN_VIEW_MARGIN,
    );
    const alongFieldView = titled(
      strings.alongFieldStringProperty,
      new PatchAlongFieldNode(model, ALONG_FIELD_WIDTH, VIEW_HEIGHT, SCALE),
      ALONG_FIELD_WIDTH,
      SCREEN_VIEW_MARGIN + SIDE_VIEW_WIDTH + GAP,
    );

    const graph = new FluxGraphNode(model, SIDE_VIEW_WIDTH, this.layoutBounds.maxY - SCREEN_VIEW_MARGIN - GRAPH_TOP);
    graph.x = SCREEN_VIEW_MARGIN;
    graph.y = GRAPH_TOP;

    const readout = (pattern: TReadOnlyProperty<string>, value: TReadOnlyProperty<string>) =>
      new Text(new PatternStringProperty(pattern, { value }), {
        font: FONTS.LABEL,
        fill: GaussLawColors.textColorProperty,
        maxWidth: ALONG_FIELD_WIDTH,
      });
    const recordButton = createPushButton(strings.recordStringProperty, a11y.controls.recordHelpStringProperty, () => {
      model.record();
      recordButton.addAccessibleContextResponse(
        StringUtils.fillIn(a11y.responses.recordedPatternStringProperty.value, {
          flux: formatSigned(model.fluxProperty.value, 1),
          tilt: formatSigned(model.tiltProperty.value, 0),
        }),
      );
    });
    const clearButton = createPushButton(strings.clearStringProperty, a11y.controls.clearHelpStringProperty, () => {
      const hadPoints = model.measurementsProperty.value.length > 0;
      model.measurementsProperty.value = [];
      clearButton.addAccessibleContextResponse(
        hadPoints ? a11y.responses.clearedStringProperty : a11y.responses.nothingToClearStringProperty,
      );
    });
    const readouts = new VBox({
      align: "left",
      spacing: 12,
      children: [
        readout(
          strings.areaPatternStringProperty,
          new DerivedProperty([model.sideProperty], (side) => formatSigned(side * side, 2)),
        ),
        readout(
          strings.projectedPatternStringProperty,
          new DerivedProperty([model.sideProperty, model.cosineProperty], (side, cosine) =>
            formatSigned(side * side * Math.abs(cosine), 2),
          ),
        ),
        readout(
          strings.fluxReadoutPatternStringProperty,
          new DerivedProperty([model.fluxProperty], (flux) => formatSigned(flux, 1)),
        ),
        new HBox({ spacing: 10, children: [recordButton, clearButton] }),
      ],
      left: alongFieldView.x,
      top: GRAPH_TOP + TITLE_HEIGHT,
    });

    const controlPanel = new SurfacePatchControlPanel(model);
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
      sideView,
      alongFieldView,
      graph,
      readouts,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [recordButton, clearButton, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
