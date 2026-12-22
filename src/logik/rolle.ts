import type { Rolle } from "../daten/profil";

/** Rolle in Worten. Nach der Geburt in der Vergangenheit (Hinweis Gestaltung 23.12.). */
export function rollenText(rolle: Rolle, geboren: boolean): string {
  if (rolle === "schwanger") return geboren ? "Ich habe geboren" : "Ich bin schwanger";
  return geboren ? "Mein:e Partner:in hat geboren" : "Mein:e Partner:in ist schwanger";
}
