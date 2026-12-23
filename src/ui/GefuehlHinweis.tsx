import { Linking, Text, View } from "react-native";
import { inhalte, landinfo, Land } from "../inhalte";
import { Knopf } from "./bausteine";
import { radius, schrift } from "./stil";
import { stile } from "./thema";

const GESPRAECH_STELLEN = ["Die Dargebotene Hand", "TelefonSeelsorge"];

/**
 * Testkunden T-53: Suchen nach Angst, Traurigkeit, Panik. Ruhig, ohne Rot und ohne Alarm-Ansage.
 * Text: Entwurf für die Hebamme (dev-fragen F21). Aussehen mit der Gestaltung abstimmen.
 */
export function GefuehlHinweis({ land }: { land: Land }) {
  const s = useStile();
  const l = landinfo(inhalte, land);
  const stellen = l.hilfsangebote.filter((h) => h.telefon && GESPRAECH_STELLEN.includes(h.name));
  return (
    <View style={s.box}>
      <Text style={s.text}>
        Angst, Sorgen und traurige Tage kommen in der Schwangerschaft oft vor. Du musst damit nicht allein sein. Erzähl deiner Hebamme oder Ärztin davon, auch wenn es dir klein vorkommt.
      </Text>
      {stellen.map((h) => (
        <Knopf key={h.name} titel={`Reden: ${h.name}, ${h.telefon}`} art="neben" symbol="telefon" onPress={() => Linking.openURL(`tel:${h.telefon!.replace(/\s/g, "")}`)} />
      ))}
    </View>
  );
}

const useStile = stile(({ farben }) => ({
  // Ruhiger Grund wie von der Gestaltung vorgeschlagen (hell und dunkel).
  box: { backgroundColor: farben.felder.flieder, borderRadius: radius.m, borderCurve: "continuous", padding: 16, gap: 10 },
  text: { fontFamily: schrift.text, color: farben.text, fontSize: 15, lineHeight: 21 },
}));
