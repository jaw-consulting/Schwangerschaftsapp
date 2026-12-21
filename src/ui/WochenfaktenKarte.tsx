import { StyleSheet, Text, View } from "react-native";
import { inhalte, Person, wochenfakten } from "../inhalte";
import { EntwurfHinweis, Karte, Zwischentitel } from "./bausteine";
import { abstand, radius, text } from "./stil";

/** Überschrift und Farbe je Fakt, in der Reihenfolge der Anzeige. */
const ANZEIGE: { person: Person; titel: string; farbe: string }[] = [
  { person: "mutter", titel: "Mutter", farbe: "#FFDCD2" },
  { person: "vater", titel: "Vater", farbe: "#CBE6F5" },
  { person: "kind", titel: "Kind", farbe: "#FFE6A6" },
];

/** F-02: Jede Woche ein neuer Fakt zum Körper von Mutter und Kind, auf Wunsch auch zum Vater. */
export function WochenfaktenKarte({ woche, mitVater }: { woche: number; mitVater: boolean }) {
  const fakten = wochenfakten(inhalte, woche);
  return (
    <Karte>
      <Zwischentitel>Fakten der Woche</Zwischentitel>
      {ANZEIGE.filter((a) => a.person !== "vater" || mitVater).map((a) => (
        <View key={a.person} style={s.fakt}>
          <View style={[s.marke, { backgroundColor: a.farbe }]}>
            <Text style={text.kleinBetont}>{a.titel}</Text>
          </View>
          <Text style={text.normal}>{fakten[a.person].text}</Text>
        </View>
      ))}
      {fakten.status === "entwurf" ? (
        <EntwurfHinweis />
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
