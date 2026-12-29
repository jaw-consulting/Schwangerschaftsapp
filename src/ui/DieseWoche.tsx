import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Rolle } from "../daten/profil";
import { entwicklungsstufe, ERSTE_WOCHE, inhalte, Wocheninhalt } from "../inhalte";
import { wochentext } from "../logik/anzeige";
import { Absatz, EntwurfHinweis, Karte, Knopf, Zwischentitel } from "./bausteine";
import { Babybild } from "./Bild";
import { abstand } from "./stil";
import { useThema } from "./thema";

export const UNGEFAEHR = "Ungefähre Zeichnung, nicht in echter Grösse. Jedes Baby wächst in seinem Tempo.";

/**
 * F-02: Bild und Text der Woche in einer Karte. Der Text zur Entwicklungsstufe steht nur in der Bilderübersicht,
 * weil er hier oft dasselbe sagte wie der Wochentext (Testkunden T-60).
 */
export function DieseWoche({ woche, inhalt, rolle, ohneEntwurf }: { woche: number; inhalt: Wocheninhalt; rolle: Rolle; /** Der Hinweis steht schon für die ganze Seite. */ ohneEntwurf?: boolean }) {
  const { text } = useThema();
  const router = useRouter();
  const stufe = entwicklungsstufe(inhalte, woche);
  return (
    <Karte>
      <Zwischentitel>Diese Woche</Zwischentitel>
      <Absatz>{wochentext(inhalt, rolle)}</Absatz>
      {inhalt.status === "entwurf" ? (
        !ohneEntwurf && <EntwurfHinweis />
      ) : (
        <Text style={text.klein}>
          Geprüft von {inhalt.geprueftVon} am {inhalt.geprueftAm}
        </Text>
      )}
      <View style={s.bild}>
        <Babybild woche={woche} groesse={220} />
      </View>
      <View>
        <Text style={text.betont}>
          {stufe.bezeichnung}, SSW {Math.max(ERSTE_WOCHE, woche)}
        </Text>
        <Text style={text.klein}>{UNGEFAEHR}</Text>
      </View>
      {stufe.status === "entwurf" ? (
        !ohneEntwurf && <EntwurfHinweis text="Entwurf: Bild noch nicht geprüft" />
      ) : (
        <Text style={text.klein}>
          Bild geprüft von {stufe.geprueftVon} am {stufe.geprueftAm}
        </Text>
      )}
      <Knopf titel="So wächst das Baby" art="neben" onPress={() => router.push("/entwicklung")} />
    </Karte>
  );
}

const s = StyleSheet.create({
  bild: { alignItems: "center", paddingTop: abstand.xs },
});
