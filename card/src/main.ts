/** Loading this module registers `custom:catmat-card` and the few toolkit elements it uses (as <catmat-lu-...>). */
import { LuButton, LuRoot, LuSegmented, LuSheet, LuStepper, defineElements } from "lucent-ha";
import { CatmatCard } from "./catmat-card.ts";
import { CatmatCardEditor } from "./catmat-editor.ts";
import { CatmatDial } from "./dial.ts";

defineElements("catmat", [LuButton, LuRoot, LuSegmented, LuSheet, LuStepper]);

if (!customElements.get("catmat-dial")) customElements.define("catmat-dial", CatmatDial);
if (!customElements.get("catmat-card")) {
  customElements.define("catmat-card", CatmatCard);
  customElements.define("catmat-card-editor", CatmatCardEditor);
}

const w = window as unknown as { customCards?: unknown[] };
w.customCards = w.customCards ?? [];
if (!w.customCards.some((card) => (card as { type?: string }).type === "catmat-card")) {
  w.customCards.push({ type: "catmat-card", name: "CatMat heated bed", description: "Temperature, heating modes, timer and schedule for a DiroPet heated cat bed.", preview: true });
}
