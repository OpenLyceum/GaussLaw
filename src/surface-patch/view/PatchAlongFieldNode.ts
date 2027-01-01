/**
 * PatchAlongFieldNode.ts
 *
 * The patch as the field meets it: full width, but only side × |cos θ| tall. The
 * color tells whether the field leaves along the normal or against it.
 */

import { Multilink } from "scenerystack/axon";
import { Node, Rectangle } from "scenerystack/scenery";
import GaussLawColors from "../../GaussLawColors.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";

/** Shown height of an edge-on patch, so that it does not vanish (pixels). */
const EDGE_ON_HEIGHT = 2;

export class PatchAlongFieldNode extends Node {
  /** @param scale - pixels per meter */
  public constructor(model: SurfacePatchModel, width: number, height: number, scale: number) {
    super();
    const fullPatch = new Rectangle(0, 0, 0, 0, { stroke: GaussLawColors.graphAxisColorProperty, lineDash: [5, 5] });
    const seenPatch = new Rectangle(0, 0, 0, 0, { stroke: GaussLawColors.surfaceColorProperty });
    this.children = [
      new Rectangle(0, 0, width, height, {
        fill: GaussLawColors.windowBackgroundColorProperty,
        stroke: GaussLawColors.graphAxisColorProperty,
      }),
      fullPatch,
      seenPatch,
    ];
    Multilink.multilink([model.sideProperty, model.cosineProperty], (side, cosine) => {
      const size = side * scale;
      const seen = Math.max(EDGE_ON_HEIGHT, size * Math.abs(cosine));
      fullPatch.setRect((width - size) / 2, (height - size) / 2, size, size);
      seenPatch.setRect((width - size) / 2, (height - seen) / 2, size, seen);
      seenPatch.fill = cosine < 0 ? GaussLawColors.fluxInColorProperty : GaussLawColors.fluxOutColorProperty;
    });
  }
}
