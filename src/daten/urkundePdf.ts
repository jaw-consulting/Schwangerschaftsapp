import { File } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

/** Erzeugt das PDF auf dem Gerät und öffnet das Teilen-Menü (Drucken, Sichern, Senden). Kein Server. */
export async function urkundeTeilen(html: string): Promise<void> {
  if (Platform.OS === "web") {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
  try {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Urkunde" });
    } else {
      await Print.printAsync({ uri });
    }
  } finally {
    // QA Q-49: Die Datei mit dem Babynamen nicht im Cache liegen lassen.
    try {
      const datei = new File(uri);
      if (datei.exists) datei.delete();
    } catch {
      // Aufräumen ist best effort; das System leert den Cache ohnehin.
    }
  }
}
