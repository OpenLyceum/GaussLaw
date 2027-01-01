/**
 * GaussLawConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are
 * in screen pixels; model values carry their units in the comments.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import GaussLawNamespace from "./GaussLawNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 236;

/** Width left of the control panel. */
export const PLAY_AREA_WIDTH = 728;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 7;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Charges ──────────────────────────────────────────────────────────────────

/** Draggable charges stay on this grid (m), so a charge can sit exactly on a wall. */
export const CHARGE_GRID = 0.05;
/** Arrow-key step of a charge (m); Shift moves by one grid step. */
export const CHARGE_KEYBOARD_STEP = 0.1;

// ── Surface Patch ────────────────────────────────────────────────────────────

/** Uniform field strength (N/C). */
export const FIELD_RANGE = new Range(20, 200);
export const FIELD_DEFAULT = 100;
/** Side of the square patch (m). */
export const PATCH_SIDE_RANGE = new Range(0.5, 1);
export const PATCH_SIDE_DEFAULT = 1;
/** Angle between the field and the patch's normal (degrees). */
export const TILT_RANGE = new Range(0, 180);
export const TILT_DEFAULT = 0;
/** How far cos θ may be from the goal and still count. */
export const GOAL_TOLERANCE = 0.01;
/** Most measurements kept on the graph. */
export const MEASUREMENTS_CAPACITY = 20;

// ── Closed Surface ───────────────────────────────────────────────────────────

/** Edge of the cube (m). Steps of 0.1 keep its walls on the charge grid. */
export const BOX_SIZE_RANGE = new Range(0.4, 1.6);
export const BOX_SIZE_DEFAULT = 1;
/** Charge (nC). */
export const CHARGE_RANGE = new Range(-4, 4);
export const CHARGE_DEFAULT = 2;
/** The charge can be moved this far from the center of the box along each axis (m). */
export const BOX_WINDOW_HALF_WIDTH = 1.1;

// ── Deform ───────────────────────────────────────────────────────────────────

/** Number of handles around the middle of the surface. */
export const HANDLE_COUNT = 8;
/** Distance from the center to the surface at a handle (m). */
export const HANDLE_RADIUS_RANGE = new Range(0.3, 1.2);
export const HANDLE_RADIUS_DEFAULT = 0.7;
/** Distance from the center to the top and bottom of the surface (m). */
export const SURFACE_HALF_HEIGHT = 0.6;
/** Charges can be moved this far from the center along each axis (m). */
export const DEFORM_WINDOW_HALF_WIDTH = 1.25;
/** A charge nearer to the surface than this (m) counts as on it. */
export const SURFACE_TOLERANCE = 0.02;
/** Tiles around the middle; the mesh has half as many from top to bottom. */
export const MESH_SIZES = [8, 16, 32, 64] as const;
export const MESH_SIZE_DEFAULT = 16;

// ── Mystery Charges ──────────────────────────────────────────────────────────

export const CASE_RANGE = new Range(1, 40);
/** Answers for the net charge in a region (nC). */
export const REGION_CHARGE_RANGE = new Range(-8, 8);
/** Radius of both spheres, and distance of each center from the middle (m). */
export const SPHERE_RADIUS = 0.7;
export const SPHERE_OFFSET = 0.4;

GaussLawNamespace.register("GaussLawConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
