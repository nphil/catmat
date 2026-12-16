/** The Home Assistant elements the card needs, small and honest: <ha-card> (the theme's surface, border, radius, blur) and a minimal <ha-form>. */
import { LitElement, css, html, nothing, type TemplateResult } from "lit";

export class HaCard extends LitElement {
  static properties = { header: {}, raised: { type: Boolean, reflect: true } };
  declare header: string | undefined;
  declare raised: boolean;

  constructor() {
    super();
    this.raised = false;
  }

  protected render(): TemplateResult {
    return html`${this.header ? html`<h1 class="card-header">${this.header}</h1>` : nothing}<slot></slot>`;
  }

  static styles = css`
    :host {
      background: var(--ha-card-background, var(--card-background-color, white));
      -webkit-backdrop-filter: var(--ha-card-backdrop-filter, none);
      backdrop-filter: var(--ha-card-backdrop-filter, none);
      box-shadow: var(--ha-card-box-shadow, none);
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg));
      border-width: var(--ha-card-border-width, 1px);
      border-style: solid;
      border-color: var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      color: var(--primary-text-color);
      display: block;
      position: relative;
    }
    :host([raised]) { border: none; box-shadow: var(--ha-card-box-shadow, 0 2px 1px -1px rgba(0, 0, 0, 0.2), 0 1px 1px 0 rgba(0, 0, 0, 0.14), 0 1px 3px 0 rgba(0, 0, 0, 0.12)); }
    .card-header {
      margin: 0;
      padding: var(--ha-space-3) var(--ha-space-4) var(--ha-space-4);
      color: var(--ha-card-header-color, var(--primary-text-color));
      font-family: var(--ha-card-header-font-family, inherit);
      font-size: var(--ha-card-header-font-size, var(--ha-font-size-2xl));
      font-weight: var(--ha-font-weight-normal);
      line-height: var(--ha-line-height-expanded);
      letter-spacing: -0.012em;
    }
  `;
}

/** Just enough of <ha-form> for the card editor: an entity picker (a select) and a text field, firing `value-changed` like the real one. */
export class HaForm extends LitElement {
  static properties = { hass: { attribute: false }, data: { attribute: false }, schema: { attribute: false }, computeLabel: { attribute: false } };
  declare hass: { states: Record<string, unknown> };
  declare data: Record<string, string>;
  declare schema: { name: string; selector: { entity?: { domain: string }; text?: object } }[];
  declare computeLabel: (field: { name: string }) => string;

  private _set(name: string, value: string): void {
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...this.data, [name]: value } }, bubbles: true, composed: true }));
  }

  protected render(): TemplateResult {
    return html`${this.schema.map((field) => {
      const label = this.computeLabel?.(field) ?? field.name;
      if (field.selector.entity) {
        const ids = Object.keys(this.hass.states).filter((id) => id.startsWith(`${field.selector.entity!.domain}.`));
        return html`<label>${label}<select @change=${(e: Event) => this._set(field.name, (e.target as HTMLSelectElement).value)}>
          ${ids.map((id) => html`<option value=${id} ?selected=${id === this.data[field.name]}>${id}</option>`)}</select></label>`;
      }
      return html`<label>${label}<input .value=${this.data[field.name] ?? ""} @change=${(e: Event) => this._set(field.name, (e.target as HTMLInputElement).value)}></label>`;
    })}${nothing}`;
  }

  static styles = css`
    :host { display: grid; gap: 16px; color: var(--primary-text-color); font-family: sans-serif; }
    label { display: grid; gap: 6px; font-size: 14px; }
    select, input { min-height: 48px; font: inherit; color: inherit; background: transparent; border: 1px solid var(--divider-color); border-radius: 8px; padding: 0 12px; }
  `;
}

customElements.define("ha-card", HaCard);
customElements.define("ha-form", HaForm);
