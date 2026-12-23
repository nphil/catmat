import { LitElement, css, html, nothing } from "lit";
import type { TooColdConfig } from "../core/cold.ts";
import type { Hass } from "../core/hass.ts";

export interface CatmatConfig {
  type: string;
  /** The bed's climate entity; every other entity is found from its device. */
  entity: string;
  /** Replaces the device name in the card's title. */
  name?: string;
  /** Optional own picture, a local webp data URI made by the editor. */
  image?: string;
  /** How the picture sits in its frame: the whole picture (contain, default) or filling it (cover). */
  image_fit?: "contain" | "cover";
  /** The automation that warms the bed when it gets too cold, and the numbers it reads. */
  too_cold?: TooColdConfig;
}

const MAX_SIDE = 512;
const MAX_BYTES = 80 * 1024;
const MAX_SOURCE_SIDE = 4096;
const ALPHA_EDGE = 8;

const blobOf = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));

const dataUriOf = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const decode = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That file is not a picture this browser can read.")); };
    img.src = url;
  });

/** Trims transparent outer edges, shrinks to at most 512px and compresses to webp (about 80 KiB or less), all in the browser. */
async function prepareImage(file: File): Promise<string> {
  const img = await decode(file);
  const sw = img.naturalWidth, sh = img.naturalHeight;
  if (!sw || !sh) throw new Error("That picture is empty.");
  const pre = Math.min(1, MAX_SOURCE_SIDE / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * pre)), h = Math.max(1, Math.round(sh * pre));
  const src = document.createElement("canvas");
  src.width = w; src.height = h;
  const sctx = src.getContext("2d", { willReadFrequently: true });
  if (!sctx) throw new Error("This browser cannot process pictures.");
  sctx.drawImage(img, 0, 0, w, h);

  const { data } = sctx.getImageData(0, 0, w, h);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (data[row + x * 4 + 3] > ALPHA_EDGE) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error("That picture is fully transparent.");
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;

  const scale = Math.min(1, MAX_SIDE / Math.max(cw, ch));
  let ow = Math.max(1, Math.round(cw * scale)), oh = Math.max(1, Math.round(ch * scale));
  for (let attempt = 0; attempt < 6; attempt++) {
    const out = document.createElement("canvas");
    out.width = ow; out.height = oh;
    const octx = out.getContext("2d");
    if (!octx) throw new Error("This browser cannot process pictures.");
    octx.imageSmoothingQuality = "high";
    octx.drawImage(src, x0, y0, cw, ch, 0, 0, ow, oh);
    for (const quality of [0.85, 0.7, 0.55, 0.4, 0.3]) {
      const blob = await blobOf(out, quality);
      if (!blob || blob.type !== "image/webp") throw new Error("This browser cannot save WebP pictures.");
      if (blob.size <= MAX_BYTES) return dataUriOf(blob);
    }
    ow = Math.max(1, Math.round(ow * 0.8));
    oh = Math.max(1, Math.round(oh * 0.8));
  }
  throw new Error("Could not make that picture small enough. Try a simpler one.");
}

const EDITOR_LABELS: Record<string, string> = {
  entity: "Bed",
  name: "Name",
  too_cold: "If it gets too cold",
  optional: "Optional: an automation that warms the bed when it gets too cold, and the three numbers it reads.",
  automation: "Automation",
  below: "Too cold is below",
  temperature: "Warm to",
  hours: "For how many hours",
};

/** The card's settings dialog: pick the bed, rename it, optionally use your own picture and the "too cold" block. */
export class CatmatCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _busy: { state: true },
    _error: { state: true },
  };
  declare hass: Hass;
  declare _config: CatmatConfig | undefined;
  declare _busy: boolean;
  declare _error: string;

  static styles = css`
    :host { display: block; }
    .photo { margin-top: 16px; display: grid; gap: 12px; color: var(--primary-text-color); }
    .head { font-weight: 500; font-size: 1rem; }
    .hint, .error { font-size: 0.875rem; margin: 0; }
    .hint { color: var(--secondary-text-color); }
    .error { color: var(--error-color, #db4437); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .preview {
      width: 96px; height: 96px; flex: none; border-radius: 12px; overflow: hidden;
      border: 1px solid var(--divider-color);
      background: var(--secondary-background-color);
      display: grid; place-items: center;
    }
    .preview img { width: 100%; height: 100%; display: block; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    button {
      font: inherit; min-height: 44px; padding: 0 16px; border-radius: 22px; cursor: pointer;
      border: 1px solid var(--divider-color); background: transparent; color: var(--primary-text-color);
    }
    button.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    button:disabled { opacity: 0.5; cursor: default; }
    button:focus-visible, input:focus-visible + span { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
    legend { padding: 0; margin-bottom: 4px; font-size: 0.875rem; color: var(--secondary-text-color); }
    label.seg { position: relative; }
    label.seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
    label.seg span {
      display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 22px;
      border: 1px solid var(--divider-color);
    }
    label.seg input:checked + span { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    input[type="file"] { display: none; }
  `;

  constructor() {
    super();
    this._busy = false;
    this._error = "";
  }

  setConfig(config: CatmatConfig): void {
    this._config = config;
  }

  private _schema = [
    { name: "entity", required: true, selector: { entity: { domain: "climate", integration: "catmat" } } },
    { name: "name", selector: { text: {} } },
    {
      // Collapsed until opened; its fields are stored as the `too_cold` block.
      name: "too_cold", type: "expandable", title: "If it gets too cold",
      schema: [
        { name: "optional", type: "constant" },
        { name: "automation", selector: { entity: { domain: "automation" } } },
        { name: "below", selector: { entity: { domain: "input_number" } } },
        { name: "temperature", selector: { entity: { domain: "input_number" } } },
        { name: "hours", selector: { entity: { domain: "input_number" } } },
      ],
    },
  ];

  private _label = (field: { name: string }): string => EDITOR_LABELS[field.name] ?? field.name;

  private _emit(config: CatmatConfig): void {
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  private _changed = (event: CustomEvent<{ value: CatmatConfig }>): void => {
    event.stopPropagation();
    const config = { ...this._config, ...event.detail.value };
    // Emptied pickers leave no block behind.
    if (config.too_cold && !Object.values(config.too_cold).some(Boolean)) delete config.too_cold;
    this._emit(config);
  };

  private _pick = async (event: Event): Promise<void> => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file || !this._config) return;
    this._busy = true;
    this._error = "";
    try {
      const image = await prepareImage(file);
      this._emit({ ...this._config, image, image_fit: this._config.image_fit ?? "contain" });
    } catch (err) {
      this._error = err instanceof Error ? err.message : "That picture could not be used.";
    } finally {
      this._busy = false;
    }
  };

  private _remove = (): void => {
    if (!this._config) return;
    const { image: _image, image_fit: _fit, ...rest } = this._config;
    this._error = "";
    this._emit(rest);
  };

  private _fit = (fit: "contain" | "cover") => (): void => {
    if (this._config) this._emit({ ...this._config, image_fit: fit });
  };

  private _openPicker = (): void => {
    (this.renderRoot.querySelector("input[type=file]") as HTMLInputElement | null)?.click();
  };

  protected render() {
    if (!this._config) return nothing;
    const { image } = this._config;
    const fit = this._config.image_fit === "cover" ? "cover" : "contain";
    return html`
      <ha-form .hass=${this.hass} .data=${this._config} .schema=${this._schema} .computeLabel=${this._label} @value-changed=${this._changed}></ha-form>
      <section class="photo" aria-label="Own picture of the bed">
        <div class="head">Own picture</div>
        <div class="row">
          ${image ? html`<div class="preview"><img src=${image} alt="Preview of your bed picture" style="object-fit:${fit}" /></div>` : nothing}
          <div class="actions">
            <button type="button" class="primary" ?disabled=${this._busy} @click=${this._openPicker}>${this._busy ? "Preparing…" : image ? "Change picture" : "Choose picture"}</button>
            ${image ? html`<button type="button" ?disabled=${this._busy} @click=${this._remove}>Remove</button>` : nothing}
          </div>
          <input type="file" accept="image/*" aria-label="Choose a picture of the bed" @change=${this._pick} />
        </div>
        ${image
          ? html`<fieldset>
              <legend>Fit</legend>
              <label class="seg"><input type="radio" name="fit" .checked=${fit === "contain"} @change=${this._fit("contain")} /><span>Fit whole picture</span></label>
              <label class="seg"><input type="radio" name="fit" .checked=${fit === "cover"} @change=${this._fit("cover")} /><span>Fill frame</span></label>
            </fieldset>`
          : nothing}
        ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
        <p class="hint">Stays on this dashboard only. Transparent edges are trimmed and the picture is shrunk to fit.</p>
      </section>
    `;
  }
}
