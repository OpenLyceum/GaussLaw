/**
 * MysteryChargesScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createMysteryChargesIcon() in src/common/GaussLawScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createMysteryChargesIcon } from "../common/GaussLawScreenIcons.js";
import GaussLawColors from "../GaussLawColors.js";
import { MysteryChargesModel } from "./model/MysteryChargesModel.js";
import { MysteryChargesKeyboardHelpContent } from "./view/MysteryChargesKeyboardHelpContent.js";
import { MysteryChargesScreenView } from "./view/MysteryChargesScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type MysteryChargesScreenOptions = ScreenOptions & { tandem: Tandem };

export class MysteryChargesScreen extends Screen<MysteryChargesModel, MysteryChargesScreenView> {
  public constructor(options: MysteryChargesScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new MysteryChargesModel(),
      // View factory — receives the model instance
      (model) =>
        new MysteryChargesScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<MysteryChargesScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: GaussLawColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new MysteryChargesKeyboardHelpContent(),
          homeScreenIcon: createMysteryChargesIcon(),
          navigationBarIcon: createMysteryChargesIcon(),
        },
        options,
      ),
    );
  }
}
