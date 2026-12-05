import { File, Paths } from "expo-file-system";
import { Speicher } from "./profil";

/**
 * Lernfortschritt als Datei im privaten App-Ordner (nur diese App hat Zugriff, vom System verschlüsselt).
 * Der Fortschritt ist zu gross für den Schlüsselbund; Profil und Termin bleiben dort.
 */
const datei = (schluessel: string) => new File(Paths.document, `${schluessel}.json`);

export const dateiSpeicher: Speicher = {
  lesen: async (k) => {
    const f = datei(k);
    return f.exists ? f.text() : null;
  },
  schreiben: (k, v) => datei(k).write(v),
  loeschen: async (k) => {
    const f = datei(k);
    if (f.exists) f.delete();
  },
};
