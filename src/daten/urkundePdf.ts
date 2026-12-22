import { File } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { AppState, Platform } from "react-native";

/** Erzeugt das PDF auf dem Gerät und öffnet das Teilen-Menü (Drucken, Sichern, Senden). Kein Server. */
export async function urkundeTeilen(html: string): Promise<void> {
  return pdfTeilen(html, "Urkunde");
}

/** Allgemein: PDF auf dem Gerät erzeugen und teilen; die Datei wird danach gelöscht (Q-49). Auch für F-13. */
export async function pdfTeilen(html: string, dialogTitel: string): Promise<void> {
  if (Platform.OS === "web") {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
  try {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: dialogTitel });
    } else {
      await Print.printAsync({ uri });
    }
  } finally {
    // QA Q-49: Die Datei mit dem Babynamen nicht im Cache liegen lassen.
    // Android kehrt oft schon zurück, solange das Teilen-Menü offen ist: dort erst löschen,
    // wenn die App wieder im Vordergrund ist, damit Mail oder Messenger die Datei noch lesen können.
    if (Platform.OS === "android") {
      const abo = AppState.addEventListener("change", (z) => {
        if (z !== "active") return;
        abo.remove();
        setTimeout(() => loeschen(uri), 5000);
      });
    } else {
      loeschen(uri);
    }
  }
}

function loeschen(uri: string) {
  try {
    const datei = new File(uri);
    if (datei.exists) datei.delete();
  } catch {
    // Aufräumen ist best effort; das System leert den Cache ohnehin.
  }
}
