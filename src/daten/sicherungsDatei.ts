import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { AppState, Platform } from "react-native";

/** Sicherung als Datei über das Teilen-Menü weitergeben (Mail an sich, Cloud, AirDrop). Die Datei im Cache wird danach gelöscht. */
export async function sicherungTeilen(text: string, dateiname: string): Promise<void> {
  const datei = new File(Paths.cache, dateiname);
  if (datei.exists) datei.delete();
  datei.create();
  await datei.write(text);
  try {
    await Sharing.shareAsync(datei.uri, { mimeType: "application/octet-stream", dialogTitle: "Sicherung speichern" });
  } finally {
    const weg = () => {
      try {
        if (datei.exists) datei.delete();
      } catch {
        // best effort
      }
    };
    // Android kehrt oft zurück, solange das Teilen-Menü offen ist (wie beim PDF, Q-49).
    if (Platform.OS === "android") {
      const abo = AppState.addEventListener("change", (z) => {
        if (z !== "active") return;
        abo.remove();
        setTimeout(weg, 5000);
      });
    } else weg();
  }
}

/** Eine Sicherungsdatei auswählen und lesen. Null, wenn abgebrochen. */
export async function sicherungWaehlen(): Promise<string | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.length) return null;
  const datei = new File(r.assets[0].uri);
  try {
    return await datei.text();
  } finally {
    try {
      if (datei.exists) datei.delete();
    } catch {
      // best effort
    }
  }
}
