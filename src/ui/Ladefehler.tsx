import { Linking, Text, View } from "react-native";
import { inhalte } from "../inhalte";
import { Absatz, Knopf, Seite, Titel } from "./bausteine";
import { abstand } from "./stil";
import { useThema } from "./thema";

/**
 * Robustheit: Der sichere Speicher liess sich nicht lesen (etwa direkt nach dem Neustart, solange das Handy gesperrt ist).
 * Nicht zum Einstieg leiten, sonst würden die vorhandenen Daten überschrieben. Notruf bleibt erreichbar (S-5).
 */
export function Ladefehler({ nochmal }: { nochmal: () => void }) {
  const { text } = useThema();
  const nummern = [...new Set(inhalte.laender().map((l) => l.notruf))];
  return (
    <Seite>
      <Titel>Deine Daten sind gerade nicht lesbar</Titel>
      <Absatz>Sie sind nicht gelöscht. Entsperre dein Handy und versuch es noch einmal.</Absatz>
      <Knopf titel="Nochmal versuchen" onPress={nochmal} />
      <View style={{ gap: abstand.s, marginTop: abstand.xl }}>
        <Text style={text.betont}>Im Notfall</Text>
        {nummern.map((n) => (
          <Knopf key={n} titel={`${n} anrufen`} art="notruf" symbol="telefon" onPress={() => Linking.openURL(`tel:${n}`)} />
        ))}
      </View>
    </Seite>
  );
}
