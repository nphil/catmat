import { LitElement, html, nothing } from "lit";
import type { CatmatConfig, HomeAssistant } from "./types.ts";

/** The card's settings dialog: pick the mat and, if you like, rename it. Home Assistant's own form does the drawing. */
export class CatmatCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  declare hass: HomeAssistant;
  declare _config: CatmatConfig | undefined;

  setConfig(config: CatmatConfig): void {
    this._config = config;
  }

  private _schema = [
    { name: "entity", required: true, selector: { entity: { domain: "climate", integration: "catmat" } } },
    { name: "name", selector: { text: {} } },
  ];

  private _label = (field: { name: string }): string => (field.name === "entity" ? "Mat" : "Name");

  private _changed = (event: CustomEvent<{ value: CatmatConfig }>): void => {
    event.stopPropagation();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: event.detail.value }, bubbles: true, composed: true }));
  };

  protected render() {
    if (!this._config) return nothing;
    return html`<ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>`;
  }
}
