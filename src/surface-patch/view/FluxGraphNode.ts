/**
 * FluxGraphNode.ts
 *
 * Flux against tilt: the present state, recorded points, and the cosine curve.
 */

import { Multilink } from "scenerystack/axon";
import { ChartRectangle, ChartTransform, GridLineSet, LinePlot, ScatterPlot, TickLabelSet } from "scenerystack/bamboo";
import { Range, toFixed, Vector2 } from "scenerystack/dot";
import { Orientation } from "scenerystack/phet-core";
import { Node, Text } from "scenerystack/scenery";
import GaussLawColors from "../../GaussLawColors.js";
import { FIELD_RANGE, FONTS, PATCH_SIDE_RANGE, TILT_RANGE } from "../../GaussLawConstants.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { SurfacePatchModel } from "../model/SurfacePatchModel.js";

const LEFT_GUTTER = 34;
const TOP_GUTTER = 22;
const BOTTOM_GUTTER = 34;
const TILT_TICKS = 30;
const FLUX_TICKS = 100;
/** Room beyond the largest flux, so its dot is not cut off. */
const FLUX_LIMIT = FIELD_RANGE.max * PATCH_SIDE_RANGE.max ** 2 * 1.08;

export class FluxGraphNode extends Node {
  public constructor(model: SurfacePatchModel, width: number, height: number) {
    super();
    const strings = StringManager.getInstance().getSurfacePatchStrings();
    const plotWidth = width - LEFT_GUTTER;
    const transform = new ChartTransform({
      viewWidth: plotWidth,
      viewHeight: height - TOP_GUTTER - BOTTOM_GUTTER,
      modelXRange: new Range(TILT_RANGE.min - 4, TILT_RANGE.max + 4),
      modelYRange: new Range(-FLUX_LIMIT, FLUX_LIMIT),
    });
    const grid = { stroke: GaussLawColors.graphGridColorProperty };
    const ticks = {
      edge: "min" as const,
      createLabel: (value: number) =>
        new Text(toFixed(value, 0).replace("-", "\u2212"), {
          font: FONTS.SMALL,
          fill: GaussLawColors.textColorProperty,
        }),
    };
    const curve = new LinePlot(transform, [], { stroke: GaussLawColors.accentColorProperty, lineWidth: 2 });
    const measurements = new ScatterPlot(transform, [], {
      fill: GaussLawColors.measurementColorProperty,
      radius: 4,
    });
    const present = new ScatterPlot(transform, [], {
      fill: null,
      stroke: GaussLawColors.textColorProperty,
      lineWidth: 2,
      radius: 7,
    });
    const plotArea = new Node({
      x: LEFT_GUTTER,
      y: TOP_GUTTER,
      children: [
        new ChartRectangle(transform, { fill: GaussLawColors.windowBackgroundColorProperty }),
        new GridLineSet(transform, Orientation.HORIZONTAL, TILT_TICKS, grid),
        new GridLineSet(transform, Orientation.VERTICAL, FLUX_TICKS, grid),
        new LinePlot(
          transform,
          [new Vector2(transform.modelXRange.min, 0), new Vector2(transform.modelXRange.max, 0)],
          { stroke: GaussLawColors.graphAxisColorProperty },
        ),
        curve,
        measurements,
        present,
        new ChartRectangle(transform, { stroke: GaussLawColors.graphAxisColorProperty }),
        new TickLabelSet(transform, Orientation.HORIZONTAL, TILT_TICKS, ticks),
        new TickLabelSet(transform, Orientation.VERTICAL, FLUX_TICKS, ticks),
      ],
    });
    const textOptions = { fill: GaussLawColors.textColorProperty, maxWidth: plotWidth };
    const title = new Text(strings.graphTitleStringProperty, {
      ...textOptions,
      font: FONTS.TITLE,
      left: LEFT_GUTTER,
      top: 0,
    });
    const axisTitle = new Text(strings.tiltAxisStringProperty, { ...textOptions, font: FONTS.SMALL });
    axisTitle.localBoundsProperty.link(() => {
      axisTitle.centerX = LEFT_GUTTER + plotWidth / 2;
      axisTitle.bottom = height;
    });
    this.children = [plotArea, title, axisTitle];

    model.measurementsProperty.link((points) => {
      measurements.setDataSet(points.map(({ tilt, flux }) => new Vector2(tilt, flux)));
    });
    Multilink.multilink([model.tiltProperty, model.fluxProperty], (tilt, flux) => {
      present.setDataSet([new Vector2(tilt, flux)]);
    });
    model.greatestFluxProperty.link((greatest) => {
      curve.setDataSet(
        Array.from({ length: 91 }, (_, i) => new Vector2(2 * i, greatest * Math.cos((2 * i * Math.PI) / 180))),
      );
    });
    model.showCurveProperty.linkAttribute(curve, "visible");
  }
}
