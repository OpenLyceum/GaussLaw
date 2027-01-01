/**
 * createPredictionControls.ts
 *
 * A question with radio-button answers, a Check button that speaks its result
 * on every press, and the verdict underneath.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import type { ChoiceCheck } from "../model/ChoiceCheck.js";
import { createPushButton } from "./createPushButton.js";
import { createVerdictText } from "./createVerdictText.js";
import { createHeading, createRadioGroup } from "./panelControls.js";

export type PredictionSpec<T> = {
  prediction: ChoiceCheck<T>;
  question: TReadOnlyProperty<string>;
  choices: ReadonlyArray<{ value: T; label: TReadOnlyProperty<string> }>;
  helpText: TReadOnlyProperty<string>;
  checkHelpText: TReadOnlyProperty<string>;
  verdictProperty: TReadOnlyProperty<string>;
  isCorrectProperty: TReadOnlyProperty<boolean>;
};

export function createPredictionControls<T>(spec: PredictionSpec<T>): { rows: Node[]; focusOrder: Node[] } {
  const radioGroup = createRadioGroup(spec.prediction.choiceProperty, spec.choices, spec.question, spec.helpText);
  const checkButton = createPushButton(
    StringManager.getInstance().getCommonStrings().checkStringProperty,
    spec.checkHelpText,
    () => {
      spec.prediction.submit();
      checkButton.addAccessibleContextResponse(spec.verdictProperty.value);
    },
  );
  return {
    rows: [
      createHeading(spec.question),
      radioGroup,
      checkButton,
      createVerdictText(spec.verdictProperty, spec.isCorrectProperty),
    ],
    focusOrder: [radioGroup, checkButton],
  };
}
