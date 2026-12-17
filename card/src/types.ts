/** The small part of Home Assistant's `hass` object the card reads and calls. */
export interface HassState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

/** An entry of `hass.entities` (the registry display list the frontend keeps). */
export interface HassEntityEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  translation_key?: string | null;
  entity_category?: string | null;
  hidden?: boolean;
}

export interface HomeAssistant {
  states: Record<string, HassState | undefined>;
  entities?: Record<string, HassEntityEntry | undefined>;
  config?: { unit_system?: { temperature?: string } };
  themes?: { darkMode?: boolean };
  language?: string;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
}

export interface CatmatConfig {
  type: string;
  /** The mat's climate entity; every other entity is found from its device. */
  entity: string;
  /** Replaces the device name in the card's title. */
  name?: string;
  /** Optional custom mat picture, a local webp data URI made by the editor. */
  image?: string;
  /** How the picture sits in its frame: whole picture (contain, default) or filling it (cover). */
  image_fit?: "contain" | "cover";
}
