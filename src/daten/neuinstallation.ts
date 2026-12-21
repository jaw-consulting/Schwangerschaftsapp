import { allesLoeschen, Speicher } from "./profil";

export interface InstallationsMarker {
  vorhanden(): Promise<boolean>;
  setzen(): Promise<void>;
}

/**
 * Nach einer Neuinstallation fehlt der Marker. Dann werden Reste im Schlüsselbund gelöscht,
 * damit niemand ohne neue Einwilligung eine alte Schwangerschaft oder die Ruheseite sieht.
 * Gibt true zurück, wenn aufgeräumt wurde.
 */
export async function beiNeuinstallationAufraeumen(marker: InstallationsMarker, profil: Speicher, fortschritt: Speicher): Promise<boolean> {
  if (await marker.vorhanden()) return false;
  await allesLoeschen(profil, fortschritt);
  await marker.setzen();
  return true;
}
