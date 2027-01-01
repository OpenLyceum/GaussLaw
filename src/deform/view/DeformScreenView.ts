/**
 * DeformScreenView.ts
 *
 * The tiled surface with its handles and the charges on the left, totals in the
 * middle, and controls on the right.
 */

import { NumberProperty, PatternStringProperty } from "scenerystack/axon";
import { Bounds2 } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, Text } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { ChargeNode } from "../../common/view/ChargeNode.js";
import { createPlaneWindow } from "../../common/view/createPlaneWindow.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { formatCharge } from "../../common/view/formatSigned.js";
import GaussLawColors from "../../GaussLawColors.js";
import {
  DEFORM_WINDOW_HALF_WIDTH,
  FONTS,
  HANDLE_COUNT,
  PLAY_AREA_WIDTH,
  SCREEN_VIEW_MARGIN,
} from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { DeformModel } from "../model/DeformModel.js";
import { DeformControlPanel } from "./DeformControlPanel.js";
import { DeformScreenSummaryContent } from "./DeformScreenSummaryContent.js";
import { createPlaceSentencesProperty } from "./deformDescriptions.js";
import { MeshNode } from "./MeshNode.js";
import { SurfaceHandleNode } from "./SurfaceHandleNode.js";
import { TotalsNode } from "./TotalsNode.js";

const VIEW_SIZE = 520;
/** Pixels per meter. */
const SCALE = 190;
const TITLE_HEIGHT = 22;
const GAP = 20;

export type DeformScreenViewOptions = ScreenViewOptions;

export class DeformScreenView extends ScreenView {
  public constructor(model: DeformModel, providedOptions?: DeformScreenViewOptions) {
    const options = optionize<DeformScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new DeformScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getDeformStrings();
    const a11y = StringManager.getInstance().getDeformA11yStrings();
    const commonA11y = StringManager.getInstance().getCommonA11yStrings();

    const title = new Text(strings.viewTitleStringProperty, {
      font: FONTS.TITLE,
      fill: GaussLawColors.textColorProperty,
      maxWidth: VIEW_SIZE,
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
    });
    const { frame, transform } = createPlaneWindow(VIEW_SIZE, VIEW_SIZE, SCALE);

    const placeSentencesProperty = createPlaceSentencesProperty(model);
    const chargeNodes = model.charges.map(
      ({ name, charge, positionProperty }, i) =>
        new ChargeNode({
          chargeProperty: new NumberProperty(charge),
          name,
          positionProperty,
          transform,
          dragBounds: Bounds2.point(0, 0).dilated(DEFORM_WINDOW_HALF_WIDTH),
          accessibleName: new PatternStringProperty(a11y.controls.chargeNamePatternStringProperty, {
            name,
            charge: formatCharge(charge),
          }),
          helpText: commonA11y.chargeHelpStringProperty,
          createMovedResponse: () => placeSentencesProperty.value[i] ?? "",
        }),
    );

    // After a handle moves, name only the charges that it took in, let out or touched.
    let lastPlaces = model.placesProperty.value;
    const describeCrossings = () => {
      const places = model.placesProperty.value;
      const changed = placeSentencesProperty.value.filter((_sentence, i) => places[i] !== lastPlaces[i]);
      lastPlaces = places;
      return changed.length > 0 ? changed.join(" ") : null;
    };
    const handles = model.radiusProperties.map(
      (radiusProperty, i) =>
        new SurfaceHandleNode(radiusProperty, (2 * Math.PI * i) / HANDLE_COUNT, transform, describeCrossings),
    );
    for (const { positionProperty } of model.charges) {
      // A charge that was moved has already been described.
      positionProperty.lazyLink(() => {
        lastPlaces = model.placesProperty.value;
      });
    }

    const surfaceView = new Node({
      children: [frame, new MeshNode(model, transform), ...handles, ...chargeNodes],
      x: SCREEN_VIEW_MARGIN,
      y: SCREEN_VIEW_MARGIN + TITLE_HEIGHT,
    });

    const totals = new TotalsNode(model, PLAY_AREA_WIDTH - VIEW_SIZE - GAP);
    totals.left = SCREEN_VIEW_MARGIN + VIEW_SIZE + GAP;
    totals.top = SCREEN_VIEW_MARGIN + TITLE_HEIGHT;

    const controlPanel = new DeformControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      commonA11y.resetAllHelpStringProperty,
      commonA11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
        lastPlaces = model.placesProperty.value;
      },
    );

    for (const node of [
      createBackground(this.layoutBounds),
      title,
      surfaceView,
      totals,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...handles, ...chargeNodes, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
