import { Land } from "../inhalte";

const ZEITZONEN: Record<string, Land> = {
  "Europe/Zurich": "CH",
  "Europe/Berlin": "DE",
  "Europe/Busingen": "DE",
  "Europe/Vienna": "AT",
};

/** Vorschlag für das Land im Einstieg. Ohne Standort und ohne Berechtigung, sonst null. */
export function landAusZeitzone(zeitzone: string | undefined): Land | null {
  return (zeitzone && ZEITZONEN[zeitzone]) || null;
}
