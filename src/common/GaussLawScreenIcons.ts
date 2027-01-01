/**
 * GaussLawScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas with GaussLawColors.
 */

import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ScreenIcon } from "scenerystack/sim";
import GaussLawColors from "../GaussLawColors.js";

const W = 548;
const H = 373;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: GaussLawColors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children] }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: GaussLawColors.backgroundColorProperty,
  });
}

function arrow(
  [tailX, tailY, tipX, tipY]: readonly [number, number, number, number],
  fill: typeof GaussLawColors.fieldColorProperty,
): ArrowNode {
  return new ArrowNode(tailX, tailY, tipX, tipY, { headWidth: 34, headHeight: 32, tailWidth: 10, fill, stroke: null });
}

function charge(x: number, y: number, radius: number, sign: "+" | "-"): Node {
  const arm = radius * 0.55;
  const mark = new Shape().moveTo(-arm, 0).lineTo(arm, 0);
  if (sign === "+") {
    mark.moveTo(0, -arm).lineTo(0, arm);
  }
  return new Node({
    x,
    y,
    children: [
      new Circle(radius, {
        fill: sign === "+" ? GaussLawColors.positiveChargeColorProperty : GaussLawColors.negativeChargeColorProperty,
      }),
      new Path(mark, { stroke: GaussLawColors.chargeTextColorProperty, lineWidth: radius * 0.25 }),
    ],
  });
}

export function createSurfacePatchIcon(): ScreenIcon {
  return iconFrom(
    ...[80, 150, 220, 290].map((y) => arrow([40, y, 508, y], GaussLawColors.fieldColorProperty)),
    new Line(205, 305, 335, 65, { stroke: GaussLawColors.surfaceColorProperty, lineWidth: 20, lineCap: "round" }),
    arrow([270, 185, 400, 255], GaussLawColors.measurementColorProperty),
  );
}

export function createClosedSurfaceIcon(): ScreenIcon {
  return iconFrom(
    new Rectangle(70, 76, 220, 220, {
      fill: GaussLawColors.surfaceFillColorProperty,
      stroke: GaussLawColors.surfaceColorProperty,
      lineWidth: 12,
    }),
    arrow([370, 186, 235, 186], GaussLawColors.fluxInColorProperty),
    arrow([120, 130, 30, 105], GaussLawColors.fluxOutColorProperty),
    arrow([120, 242, 30, 267], GaussLawColors.fluxOutColorProperty),
    charge(440, 186, 52, "+"),
  );
}

export function createDeformIcon(): ScreenIcon {
  const surface = new Shape()
    .moveTo(90, 190)
    .cubicCurveTo(90, 60, 230, 40, 290, 90)
    .cubicCurveTo(350, 140, 470, 60, 480, 170)
    .cubicCurveTo(490, 300, 350, 250, 290, 300)
    .cubicCurveTo(220, 350, 90, 320, 90, 190)
    .close();
  return iconFrom(
    new Path(surface, {
      fill: GaussLawColors.surfaceFillColorProperty,
      stroke: GaussLawColors.surfaceColorProperty,
      lineWidth: 12,
    }),
    ...[
      [90, 190],
      [290, 90],
      [480, 170],
      [290, 300],
    ].map(
      ([x = 0, y = 0]) =>
        new Circle(20, {
          x,
          y,
          fill: GaussLawColors.handleColorProperty,
          stroke: GaussLawColors.handleStrokeColorProperty,
          lineWidth: 5,
        }),
    ),
    charge(200, 185, 42, "+"),
    charge(430, 312, 36, "-"),
  );
}

export function createMysteryChargesIcon(): ScreenIcon {
  const sphere = (x: number) =>
    new Circle(128, {
      x,
      y: 186,
      fill: GaussLawColors.surfaceFillColorProperty,
      stroke: GaussLawColors.surfaceColorProperty,
      lineWidth: 10,
    });
  // A question mark drawn as a stroke, so the icon holds no text to translate.
  const questionMark = new Shape().arc(274, 158, 30, -Math.PI, Math.PI * 0.4).lineTo(274, 212);
  return iconFrom(
    sphere(200),
    sphere(348),
    new Path(questionMark, { stroke: GaussLawColors.accentColorProperty, lineWidth: 15 }),
    new Circle(10, { x: 274, y: 240, fill: GaussLawColors.accentColorProperty }),
    charge(130, 186, 32, "+"),
    charge(418, 186, 32, "-"),
  );
}
