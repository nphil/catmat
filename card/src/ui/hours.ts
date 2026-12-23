// How long the bed runs: the toolkit's stepper (hold to repeat, keyboard, screen reader) drawn as one cell of the
// card, minus and plus at its ends, the end time or "Runs for" over the hours between them.
import { css } from "lit";
import { LuStepper } from "lucent-ha";

export class CatmatHours extends LuStepper {
  static luName = "hours";

  static styles = [
    ...LuStepper.styles,
    css`
      :host { container-type: inline-size; }
      .field { display: grid; grid-template-columns: var(--lu-target) minmax(0, 1fr) var(--lu-target); grid-template-rows: repeat(2, calc(var(--lu-target) / 2)); align-content: center; align-items: center; column-gap: var(--lu-space-2); row-gap: 0; min-height: 58px; height: 100%; box-sizing: border-box; padding: 4px; border: 1px solid var(--lu-edge); border-radius: var(--catmat-hours-radius, calc(var(--lu-target) / 2 + 5px)); background: var(--lu-tile); }
      .control { display: contents; }
      .step:first-child { grid-area: 1 / 1 / 3 / 2; }
      .step:last-child { grid-area: 1 / 3 / 3 / 4; }
      .label { grid-area: 1 / 2; align-self: end; margin-bottom: 2px; pointer-events: none; text-align: center; color: var(--lu-ink-2); line-height: 1.3; font-weight: 400; font-variant-numeric: tabular-nums; }
      /* The number's touch and focus box is the whole middle; its text sits in the lower half. */
      .value { grid-area: 1 / 2 / 3 / 3; align-self: stretch; justify-self: center; align-items: start; min-width: 64px; min-height: 0; padding: calc(var(--lu-target) / 2 - 2px) var(--lu-space-3) 0; border: 0; background: none; box-shadow: none; line-height: 1.3; }
      .error { grid-column: 1 / -1; }
      /* In a narrow cell the words get the whole width, over minus, the hours and plus. */
      @container (max-width: 229px) {
        .field { grid-template-rows: auto var(--lu-target); align-content: space-between; column-gap: var(--lu-space-1); row-gap: var(--lu-space-1); padding: var(--lu-space-3) var(--lu-space-1) var(--lu-space-2); }
        .label { grid-area: 1 / 1 / 2 / -1; align-self: start; margin: 0; }
        .step:first-child { grid-area: 2 / 1; }
        .step:last-child { grid-area: 2 / 3; }
        .value { grid-area: 2 / 2; justify-self: stretch; align-items: center; min-width: 0; padding: 0; }
      }
    `,
  ];
}
