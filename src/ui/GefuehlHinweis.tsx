import { Linking, Text, View } from "react-native";
import { inhalte, landinfo, Land } from "../inhalte";
import { Karte, Knopf } from "./bausteine";
import { abstand } from "./stil";
import { useThema } from "./thema";

const GESPRAECH_STELLEN = ["Die Dargebotene Hand", "TelefonSeelsorge"];

/**
 * Testkunden T-53: Suchen nach Angst, Traurigkeit, Panik. Ruhig, ohne Rot und ohne Alarm-Ansage.
 * Text: Entwurf für die Hebamme (dev-fragen F21). Aussehen nach Gestaltung: weisse Karte wie auf der Ruheseite.
 */
export function GefuehlHinweis({ land }: { land: Land }) {
  const { text } = useThema();
  const l = landinfo(inhalte, land);
  const stellen = l.hilfsangebote.filter((h) => h.telefon && GESPRAECH_STELLEN.includes(h.name));
  return (
    <Karte>
      <Text style={text.normal}>
        Angst, Sorgen und traurige Tage kommen in der Schwangerschaft oft vor. Du musst damit nicht allein sein. Erzähl deiner Hebamme oder Ärztin davon, auch wenn es dir klein vorkommt.
      </Text>
      {stellen.map((h) => (
        <View key={h.name} style={{ gap: abstand.s }}>
          <Text style={text.betont}>{h.name}</Text>
          <Knopf titel={`${h.telefon} anrufen`} ansage={`${h.name}, ${h.telefon} anrufen`} art="neben" symbol="telefon" onPress={() => Linking.openURL(`tel:${h.telefon!.replace(/\s/g, "")}`)} />
        </View>
      ))}
    </Karte>
  );
}
