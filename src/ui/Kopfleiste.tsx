import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { KURS_NAME } from "../marke";
import { SymbolKnopf } from "./bausteine";
import { NotfallKnopf } from "./NotfallKnopf";
import { abstand, schrift } from "./stil";
import { stile } from "./thema";

/** Obere Leiste der Startseite. Wächst mit der Systemschrift nur begrenzt mit, sonst ragt sie auf schmalen Handys aus dem Bild (Q-73). */
export function Kopfleiste() {
  const s = useStile();
  const router = useRouter();
  return (
    <View style={s.leiste}>
      <Text style={s.kurs} maxFontSizeMultiplier={1.2}>
        {KURS_NAME}
      </Text>
      <NotfallKnopf />
      <SymbolKnopf name="einstellungen" titel="Einstellungen" onPress={() => router.push("/einstellungen")} />
    </View>
  );
}

const useStile = stile(({ farben }) => ({
  leiste: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: abstand.xl, paddingRight: abstand.m, minHeight: 48 },
  kurs: { flexShrink: 1, fontFamily: schrift.titel, fontSize: 19, lineHeight: 24, color: farben.text },
}));
