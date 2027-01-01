/**
 * main.ts
 *
 * Entry point for the simulation. Initializes SceneryStack, creates the
 * screens, and starts the main event loop.
 *
 * !! CRITICAL IMPORT ORDER !!
 * brand.js MUST be the first import. Each module imports the next, so the import nesting is
 *
 *   main → brand → splash → assert → init
 *
 * and therefore the actual EXECUTION order (deepest import runs first) is the reverse:
 *
 *   init → assert → splash → brand → main
 *
 * SceneryStack requires this exact load order. Never reorder these imports.
 */

// brand.js MUST be first; importing it runs the whole chain (init→assert→splash→brand) before main.
import "./brand.js";

import { onReadyToLaunch, PreferencesModel, Sim } from "scenerystack/sim";
import { Tandem } from "scenerystack/tandem";
import { ClosedSurfaceScreen } from "./closed-surface/ClosedSurfaceScreen.js";
import { DeformScreen } from "./deform/DeformScreen.js";
import GaussLawColors from "./GaussLawColors.js";
import { StringManager } from "./i18n/StringManager.js";
import { MysteryChargesScreen } from "./mystery-charges/MysteryChargesScreen.js";
import { GaussLawPreferencesModel } from "./preferences/GaussLawPreferencesModel.js";
import { GaussLawPreferencesNode } from "./preferences/GaussLawPreferencesNode.js";
import { SurfacePatchScreen } from "./surface-patch/SurfacePatchScreen.js";

onReadyToLaunch(() => {
  const stringManager = StringManager.getInstance();

  // Simulation-specific preferences; initial values come from gaussLawQueryParameters.
  const simPreferences = new GaussLawPreferencesModel(Tandem.ROOT.createTandem("preferences"));

  const screens = [
    new SurfacePatchScreen({
      name: stringManager.getScreenNames().surfacePatchStringProperty,
      tandem: Tandem.ROOT.createTandem("surfacePatchScreen"),
      backgroundColorProperty: GaussLawColors.backgroundColorProperty,
    }),
    new ClosedSurfaceScreen({
      name: stringManager.getScreenNames().closedSurfaceStringProperty,
      tandem: Tandem.ROOT.createTandem("closedSurfaceScreen"),
      backgroundColorProperty: GaussLawColors.backgroundColorProperty,
    }),
    new DeformScreen({
      name: stringManager.getScreenNames().deformStringProperty,
      tandem: Tandem.ROOT.createTandem("deformScreen"),
      backgroundColorProperty: GaussLawColors.backgroundColorProperty,
    }),
    new MysteryChargesScreen({
      name: stringManager.getScreenNames().mysteryChargesStringProperty,
      tandem: Tandem.ROOT.createTandem("mysteryChargesScreen"),
      backgroundColorProperty: GaussLawColors.backgroundColorProperty,
    }),
  ];

  const sim = new Sim(stringManager.getTitleStringProperty(), screens, {
    preferencesModel: new PreferencesModel({
      visualOptions: {
        // Adds a "Projector Mode" toggle in Preferences → Visual
        supportsProjectorMode: true,
        // Adds the Preferences → Visual toggle for mouse/touch hover highlights.
        // Keyboard focus highlights are always on. See Baton ACCESSIBILITY.md → Feature flags.
        supportsInteractiveHighlights: true,
      },
      simulationOptions: {
        customPreferences: [
          {
            createContent: (tandem: Tandem) => new GaussLawPreferencesNode(simPreferences, tandem),
          },
        ],
      },
      localizationOptions: {
        // Adds a language picker in Preferences → Language
        supportsDynamicLocale: true,
      },
    }),

    // Optional: fill in credits shown in Help → About
    credits: {
      leadDesign: "",
      softwareDevelopment: "",
      team: "",
      qualityAssurance: "",
    },
  });

  sim.start();
});
