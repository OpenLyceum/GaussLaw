/**
 * DeformScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createDeformIcon() in src/common/GaussLawScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createDeformIcon } from "../common/GaussLawScreenIcons.js";
import GaussLawColors from "../GaussLawColors.js";
import { DeformModel } from "./model/DeformModel.js";
import { DeformKeyboardHelpContent } from "./view/DeformKeyboardHelpContent.js";
import { DeformScreenView } from "./view/DeformScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type DeformScreenOptions = ScreenOptions & { tandem: Tandem };

export class DeformScreen extends Screen<DeformModel, DeformScreenView> {
  public constructor(options: DeformScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new DeformModel(),
      // View factory — receives the model instance
      (model) =>
        new DeformScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<DeformScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: GaussLawColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new DeformKeyboardHelpContent(),
          homeScreenIcon: createDeformIcon(),
          navigationBarIcon: createDeformIcon(),
        },
        options,
      ),
    );
  }
}
