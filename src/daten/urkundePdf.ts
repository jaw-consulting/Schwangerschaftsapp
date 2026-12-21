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
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Urkunde" });
  } else {
    await Print.printAsync({ uri });
  }
}
