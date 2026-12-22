import { StyleSheet, Text, View } from "react-native";
import { inhalte, Person, wochenfakten } from "../inhalte";
import { Feldname } from "./bilder/fruechte";
import { EntwurfHinweis, Karte, Zwischentitel } from "./bausteine";
import { abstand, radius } from "./stil";
import { useThema } from "./thema";

/** Überschrift und Farbe je Fakt, in der Reihenfolge der Anzeige. */
const ANZEIGE: { person: Person; titel: string; farbe: Feldname }[] = [
  { person: "mutter", titel: "Mutter", farbe: "pfirsich" },
  { person: "vater", titel: "Vater", farbe: "himmel" },
  { person: "kind", titel: "Kind", farbe: "butter" },
];

/** F-02: Jede Woche ein neuer Fakt zum Körper von Mutter und Kind, auf Wunsch auch zum Vater. */
export function WochenfaktenKarte({ woche, mitVater, ohneEntwurf }: { woche: number; mitVater: boolean; /** Der Hinweis steht schon für die ganze Seite. */ ohneEntwurf?: boolean }) {
  const { farben, text } = useThema();
  const fakten = wochenfakten(inhalte, woche);
  return (
    <Karte>
      <Zwischentitel>Fakten der Woche</Zwischentitel>
      {ANZEIGE.filter((a) => a.person !== "vater" || mitVater).map((a) => (
        <View key={a.person} style={s.fakt}>
          <View style={[s.marke, { backgroundColor: farben.felder[a.farbe] }]}>
            <Text style={text.kleinBetont}>{a.titel}</Text>
          </View>
          <Text style={text.normal}>{fakten[a.person].text}</Text>
        </View>
      ))}
      {fakten.status === "entwurf" ? (
        !ohneEntwurf && <EntwurfHinweis />
      ) : (
        <Text style={text.klein}>
          Geprüft von {fakten.geprueftVon} am {fakten.geprueftAm}
        </Text>
      )}
    </Karte>
  );
}

const s = StyleSheet.create({
  fakt: { gap: abstand.s },
  marke: { alignSelf: "flex-start", borderRadius: radius.voll, paddingVertical: abstand.xs, paddingHorizontal: abstand.m },
});
