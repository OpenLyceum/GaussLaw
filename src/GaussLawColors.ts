/**
 * GaussLawColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import GaussLawColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import GaussLawColors from "../../GaussLawColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: GaussLawColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the GaussLawColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import GaussLawNamespace from "./GaussLawNamespace.js";

const GaussLawColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(GaussLawNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(GaussLawNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(GaussLawNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(GaussLawNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(GaussLawNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** A positive charge. */
  positiveChargeColorProperty: new ProfileColorProperty(GaussLawNamespace, "positiveCharge", {
    default: "#ff6e6e",
    projector: "#c62828",
  }),

  /** A negative charge. */
  negativeChargeColorProperty: new ProfileColorProperty(GaussLawNamespace, "negativeCharge", {
    default: "#64a8ff",
    projector: "#1565c0",
  }),

  /** A charge set to zero. */
  neutralChargeColorProperty: new ProfileColorProperty(GaussLawNamespace, "neutralCharge", {
    default: "#90a4ae",
    projector: "#607d8b",
  }),

  /** Text on a charge. */
  chargeTextColorProperty: new ProfileColorProperty(GaussLawNamespace, "chargeText", {
    default: "#10101c",
    projector: "#ffffff",
  }),

  /** Flux leaving a surface, along its outward normal. */
  fluxOutColorProperty: new ProfileColorProperty(GaussLawNamespace, "fluxOut", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  /** Flux entering a surface, against its outward normal. */
  fluxInColorProperty: new ProfileColorProperty(GaussLawNamespace, "fluxIn", {
    default: "#4dd0e1",
    projector: "#00697a",
  }),

  /** Uniform field lines. */
  fieldColorProperty: new ProfileColorProperty(GaussLawNamespace, "field", {
    default: "#7f93b8",
    projector: "#78909c",
  }),

  /** Outline of a surface. */
  surfaceColorProperty: new ProfileColorProperty(GaussLawNamespace, "surface", {
    default: "#e0e0e0",
    projector: "#37474f",
  }),

  /** Faint fill of a surface seen from outside. */
  surfaceFillColorProperty: new ProfileColorProperty(GaussLawNamespace, "surfaceFill", {
    default: "rgba(200,210,235,0.14)",
    projector: "rgba(55,71,79,0.10)",
  }),

  /** Edges between tiles. */
  tileEdgeColorProperty: new ProfileColorProperty(GaussLawNamespace, "tileEdge", {
    default: "rgba(224,224,224,0.35)",
    projector: "rgba(38,50,56,0.35)",
  }),

  /** Outline of the starting shape. */
  startShapeColorProperty: new ProfileColorProperty(GaussLawNamespace, "startShape", {
    default: "#ce93d8",
    projector: "#6a1b9a",
  }),

  /** Grip that reshapes the surface. */
  handleColorProperty: new ProfileColorProperty(GaussLawNamespace, "handle", {
    default: "#ffffff",
    projector: "#37474f",
  }),

  /** Outline of a grip. */
  handleStrokeColorProperty: new ProfileColorProperty(GaussLawNamespace, "handleStroke", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /** Background of a view or graph. */
  windowBackgroundColorProperty: new ProfileColorProperty(GaussLawNamespace, "windowBackground", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines of a graph. */
  graphGridColorProperty: new ProfileColorProperty(GaussLawNamespace, "graphGrid", {
    default: "#2c3a57",
    projector: "#dddddd",
  }),

  /** Frame and axis lines of a graph. */
  graphAxisColorProperty: new ProfileColorProperty(GaussLawNamespace, "graphAxis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** Recorded points. */
  measurementColorProperty: new ProfileColorProperty(GaussLawNamespace, "measurement", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for a correct answer. */
  successColorProperty: new ProfileColorProperty(GaussLawNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for an answer to reconsider. */
  warningColorProperty: new ProfileColorProperty(GaussLawNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(GaussLawNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(GaussLawNamespace, "controlSurfaceDisabled", {
    default: "#cccccc",
    projector: "#cccccc",
  }),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(GaussLawNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default GaussLawColors;
