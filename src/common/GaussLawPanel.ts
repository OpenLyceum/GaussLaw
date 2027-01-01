/**
 * GaussLawPanel.ts
 *
 * A pre-themed Panel that automatically uses GaussLawColors for background and
 * border. Use this for all control panels and info boxes in the sim so that
 * default / projector mode switching is handled automatically.
 *
 * ── Basic usage ───────────────────────────────────────────────────────────────
 *
 *   import { GaussLawPanel } from "../../common/GaussLawPanel.js";
 *   import { VBox, Text } from "scenerystack/scenery";
 *
 *   const content = new VBox({
 *     children: [ new Text("label"), slider ],
 *     spacing: 8,
 *   });
 *   const panel = new GaussLawPanel(content);
 *
 * ── Overriding defaults ───────────────────────────────────────────────────────
 *
 *   // Wider margins, sharper corners, custom stroke
 *   const panel = new GaussLawPanel(content, { xMargin: 20, cornerRadius: 0 });
 *
 *   // Transparent background (decorative border only)
 *   const panel = new GaussLawPanel(content, { fill: "transparent" });
 */

import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { Node } from "scenerystack/scenery";
import { Panel, type PanelOptions } from "scenerystack/sun";
import GaussLawColors from "../GaussLawColors.js";
import { PANEL_CORNER_RADIUS } from "../GaussLawConstants.js";

/** @public */
export type GaussLawPanelOptions = PanelOptions;

/** Pre-themed Panel wrapper for control panels and info boxes. @public */
export class GaussLawPanel extends Panel {
  public constructor(content: Node, providedOptions?: GaussLawPanelOptions) {
    const options = optionize<GaussLawPanelOptions, EmptySelfOptions, PanelOptions>()(
      {
        fill: GaussLawColors.panelBackgroundColorProperty,
        stroke: GaussLawColors.panelBorderColorProperty,
        cornerRadius: PANEL_CORNER_RADIUS,
        xMargin: 12,
        yMargin: 10,
      },
      providedOptions,
    );
    super(content, options);
  }
}
