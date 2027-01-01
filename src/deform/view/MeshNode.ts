/**
 * MeshNode.ts
 *
 * The upper half of the tiled surface from above. The charges are at mid-height, so
 * the lower half carries the same flux. Each tile is tinted by the field along its
 * outward normal, in steps.
 */

import { Shape } from "scenerystack/kite";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Node, Path } from "scenerystack/scenery";
import GaussLawColors from "../../GaussLawColors.js";
import type { DeformModel } from "../model/DeformModel.js";
import { outlinePoints, type Tile } from "../model/surfaceMesh.js";

/** Lower limit (N/C) and opacity of each tint. */
const TINTS = [
  { from: 0, opacity: 0.12 },
  { from: 10, opacity: 0.3 },
  { from: 30, opacity: 0.5 },
  { from: 80, opacity: 0.75 },
] as const;

/** The tint that applies to a field strength. */
function tintIndex(field: number): number {
  return TINTS.findLastIndex(({ from }) => field >= from);
}

export class MeshNode extends Node {
  public constructor(model: DeformModel, transform: ModelViewTransform2) {
    super({ pickable: false });
    const outTints = TINTS.map(({ opacity }) => new Path(null, { fill: GaussLawColors.fluxOutColorProperty, opacity }));
    const inTints = TINTS.map(({ opacity }) => new Path(null, { fill: GaussLawColors.fluxInColorProperty, opacity }));
    const edges = new Path(null, { stroke: GaussLawColors.tileEdgeColorProperty, lineWidth: 0.75 });
    const startOutline = new Path(null, {
      stroke: GaussLawColors.startShapeColorProperty,
      lineWidth: 2,
      lineDash: [7, 6],
    });
    const outline = new Path(null, { stroke: GaussLawColors.surfaceColorProperty, lineWidth: 2.5 });
    this.children = [...outTints, ...inTints, edges, startOutline, outline];

    const outlineShape = (radii: readonly number[]) =>
      Shape.polygon(outlinePoints(radii, 180).map((point) => transform.modelToViewPosition(point)));
    const addTile = (shape: Shape, tile: Tile) => {
      shape.polygon(tile.corners.map((corner) => transform.modelToViewXY(corner.x, corner.y)));
    };
    model.tilesProperty.link((tiles) => {
      const outShapes = TINTS.map(() => new Shape());
      const inShapes = TINTS.map(() => new Shape());
      const edgeShape = new Shape();
      // Tiles are listed from the top down.
      for (const tile of tiles.slice(0, tiles.length / 2)) {
        const shapes = tile.normalField < 0 ? inShapes : outShapes;
        addTile(shapes[tintIndex(Math.abs(tile.normalField))] as Shape, tile);
        addTile(edgeShape, tile);
      }
      TINTS.forEach((_tint, i) => {
        (outTints[i] as Path).shape = outShapes[i] as Shape;
        (inTints[i] as Path).shape = inShapes[i] as Shape;
      });
      edges.shape = edgeShape;
    });
    model.radiiProperty.link((radii) => {
      outline.shape = outlineShape(radii);
    });
    model.startProperty.link(({ radii }) => {
      startOutline.shape = outlineShape(radii);
    });
  }
}
