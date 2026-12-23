// Registration only. The toolkit elements take the card's own prefix, so another bundle's lucent-ha cannot clash.
import { LuButton, LuChoice, LuRoot, LuSetting, LuSheet, LuStepper, LuSwitch, defineElements } from "lucent-ha";
import { CatmatCard } from "./card.ts";
import { CatmatDay } from "./ui/day.ts";
import { CatmatDial } from "./ui/dial.ts";
import { CatmatHours } from "./ui/hours.ts";
import { CatmatCardEditor } from "./ui/editor.ts";

defineElements("catmat", [LuRoot, LuButton, LuSwitch, LuSetting, LuSheet, LuStepper, LuChoice, CatmatHours]);

for (const [tag, element] of [["catmat-dial", CatmatDial], ["catmat-day", CatmatDay], ["catmat-card-editor", CatmatCardEditor], ["catmat-card", CatmatCard]] as const) {
  if (!customElements.get(tag)) customElements.define(tag, element);
}

const registry = window as unknown as { customCards?: { type: string; name: string; description: string; preview: boolean }[] };
if (!registry.customCards?.some((card) => card.type === "catmat-card")) {
  (registry.customCards ??= []).push({ type: "catmat-card", name: "CatMat heated bed", description: "Warm the cat's bed, see how warm it is and set its schedule.", preview: true });
}
