/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { ClosedSurfaceScreen } from "../../src/closed-surface/ClosedSurfaceScreen.js";
import { DeformScreen } from "../../src/deform/DeformScreen.js";
import GaussLawColors from "../../src/GaussLawColors.js";
import { MysteryChargesScreen } from "../../src/mystery-charges/MysteryChargesScreen.js";
import { SurfacePatchScreen } from "../../src/surface-patch/SurfacePatchScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new SurfacePatchScreen({ name: new StringProperty("Surface Patch"), tandem: Tandem.OPT_OUT }),
    new ClosedSurfaceScreen({ name: new StringProperty("Closed Surface"), tandem: Tandem.OPT_OUT }),
    new DeformScreen({ name: new StringProperty("Deform"), tandem: Tandem.OPT_OUT }),
    new MysteryChargesScreen({ name: new StringProperty("Mystery Charges"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ GaussLawColors }),
});
