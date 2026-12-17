/** Simulated mat. Query: theme, state, w, unit (°F|°C), editor=1, text=2 (double text). */
import "./ha-standins.ts";
import "../src/main.ts";
import { applyTheme, installHaDefaults, isThemeName } from "./ha-theme.ts";
import { makeMock, type Scenario } from "./mock-hass.ts";
import type { CatmatCard } from "../src/catmat-card.ts";
import type { CatmatCardEditor } from "../src/catmat-editor.ts";

const q = new URLSearchParams(location.search);
const theme = isThemeName(q.get("theme")) ? (q.get("theme") as Parameters<typeof applyTheme>[0]) : "flat-light";
installHaDefaults();
const applied = applyTheme(theme);
if (q.get("text") === "2") document.documentElement.style.fontSize = "32px"; // rem doubles; the toolkit's px type tokens are doubled below

const mock = makeMock((q.get("state") ?? "heat") as Scenario, applied.dark, q.get("unit") === "°C" ? "°C" : "°F");
const stage = document.getElementById("stage")!;
const width = Number(q.get("w") ?? 390);
stage.style.width = `${width}px`;
stage.style.maxWidth = "100%";

const card = document.createElement("catmat-card") as CatmatCard;
card.setConfig({ type: "custom:catmat-card", entity: "climate.heated_bed" });
card.hass = mock.hass;
mock.onChange = (hass) => (card.hass = hass);
stage.append(card);

if (q.has("editor")) {
  const editor = document.createElement("catmat-card-editor") as CatmatCardEditor;
  editor.hass = mock.hass;
  editor.setConfig(card._config!);
  editor.addEventListener("config-changed", (e) => card.setConfig((e as CustomEvent).detail.config));
  stage.append(editor);
}

if (q.get("text") === "2") {
  // "Text at 200%": an outer rule in the card's own scope beats the toolkit's :host token values.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync("catmat-lu-root, catmat-lu-sheet { --lu-type-body: 32px; --lu-type-label: 28px; --lu-type-caption: 24px; --lu-type-title: 48px; }");
  await card.updateComplete;
  card.shadowRoot!.adoptedStyleSheets = [...card.shadowRoot!.adoptedStyleSheets, sheet];
}

const w = window as unknown as Record<string, unknown>;
w.__card = card;
w.__mock = mock;
w.__ready = true;
