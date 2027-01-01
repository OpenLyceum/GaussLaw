/**
 * ClosedSurfaceScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createClosedSurfaceIcon() in src/common/GaussLawScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createClosedSurfaceIcon } from "../common/GaussLawScreenIcons.js";
import GaussLawColors from "../GaussLawColors.js";
import { ClosedSurfaceModel } from "./model/ClosedSurfaceModel.js";
import { ClosedSurfaceKeyboardHelpContent } from "./view/ClosedSurfaceKeyboardHelpContent.js";
import { ClosedSurfaceScreenView } from "./view/ClosedSurfaceScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type ClosedSurfaceScreenOptions = ScreenOptions & { tandem: Tandem };

export class ClosedSurfaceScreen extends Screen<ClosedSurfaceModel, ClosedSurfaceScreenView> {
  public constructor(options: ClosedSurfaceScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new ClosedSurfaceModel(),
      // View factory — receives the model instance
      (model) =>
        new ClosedSurfaceScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<ClosedSurfaceScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: GaussLawColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new ClosedSurfaceKeyboardHelpContent(),
          homeScreenIcon: createClosedSurfaceIcon(),
          navigationBarIcon: createClosedSurfaceIcon(),
        },
        options,
      ),
    );
  }
}
