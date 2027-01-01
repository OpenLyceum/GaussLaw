/**
 * SurfacePatchScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createSurfacePatchIcon() in src/common/GaussLawScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createSurfacePatchIcon } from "../common/GaussLawScreenIcons.js";
import GaussLawColors from "../GaussLawColors.js";
import { SurfacePatchModel } from "./model/SurfacePatchModel.js";
import { SurfacePatchKeyboardHelpContent } from "./view/SurfacePatchKeyboardHelpContent.js";
import { SurfacePatchScreenView } from "./view/SurfacePatchScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type SurfacePatchScreenOptions = ScreenOptions & { tandem: Tandem };

export class SurfacePatchScreen extends Screen<SurfacePatchModel, SurfacePatchScreenView> {
  public constructor(options: SurfacePatchScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new SurfacePatchModel(),
      // View factory — receives the model instance
      (model) =>
        new SurfacePatchScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<SurfacePatchScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: GaussLawColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new SurfacePatchKeyboardHelpContent(),
          homeScreenIcon: createSurfacePatchIcon(),
          navigationBarIcon: createSurfacePatchIcon(),
        },
        options,
      ),
    );
  }
}
