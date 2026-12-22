import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Rolle } from "../daten/profil";
import { entwicklungsstufe, ERSTE_WOCHE, inhalte } from "../inhalte";
import { EntwurfHinweis, Karte, Knopf, Zwischentitel } from "./bausteine";
import { Babybild } from "./Bild";
import { abstand } from "./stil";
import { useThema } from "./thema";

export const UNGEFAEHR = "Ungefähre Zeichnung, nicht in echter Grösse. Jedes Baby wächst in seinem Tempo.";

/** F-02: Wie das Baby in dieser Woche ungefähr aussieht. */
export function SoSiehtEsAus({ woche, rolle, ohneEntwurf }: { woche: number; rolle: Rolle; /** Der Hinweis steht schon für die ganze Seite. */ ohneEntwurf?: boolean }) {
  const { text } = useThema();
  const router = useRouter();
  const stufe = entwicklungsstufe(inhalte, woche);
  return (
    <Karte>
      <Zwischentitel>So sieht {rolle === "partner" ? "euer" : "dein"} Baby ungefähr aus</Zwischentitel>
      <View style={s.bild}>
        <Babybild woche={woche} groesse={250} />
      </View>
      <Text style={text.betont}>
        {stufe.bezeichnung}, SSW {Math.max(ERSTE_WOCHE, woche)}
      </Text>
      <Text style={text.normal}>{stufe.text}</Text>
      <Text style={text.klein}>{UNGEFAEHR}</Text>
      {stufe.status === "entwurf" ? (
        !ohneEntwurf && <EntwurfHinweis text="Entwurf: Bild und Text noch nicht geprüft" />
      ) : (
        <Text style={text.klein}>
          Geprüft von {stufe.geprueftVon} am {stufe.geprueftAm}
        </Text>
      )}
      <Knopf titel="Alle Bilder ansehen" art="neben" onPress={() => router.push("/entwicklung")} />
    </Karte>
  );
}

const s = StyleSheet.create({
  bild: { alignItems: "center", paddingVertical: abstand.xs },
});
