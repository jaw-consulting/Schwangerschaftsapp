import { Rolle } from "../daten/profil";

/** S-1-Eintrag in passender Ansprache je Rolle (QA Q-7, S-7). */
export function endeEintrag(rolle: Rolle): string {
  return rolle === "partner" ? "Die Schwangerschaft hat geendet" : "Meine Schwangerschaft hat geendet";
}

export function endeTitel(rolle: Rolle): string {
  return rolle === "partner" ? "Die Schwangerschaft hat geendet" : "Deine Schwangerschaft hat geendet";
}
