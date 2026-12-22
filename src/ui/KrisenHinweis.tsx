import { Linking, Text, View } from "react-native";
import { inhalte, landinfo, Land } from "../inhalte";
import { Knopf } from "./bausteine";
import { radius, schrift } from "./stil";
import { stile } from "./thema";

/** Stellen mit einer Telefonnummer, die rund um die Uhr zuhört (aus den Hilfsangeboten des Landes, S-1). */
const KRISEN_STELLEN = ["Die Dargebotene Hand", "TelefonSeelsorge"];

/**
 * Testkunden T-28: Wer in der Suche nach Suizid oder Selbstverletzung sucht, sieht zuerst diese Nummern.
 * Entwurf: Wortliste und Text liest die Fachperson (dev-fragen F21).
 */
export function KrisenHinweis({ land }: { land: Land }) {
  const s = useStile();
  const l = landinfo(inhalte, land);
  const stellen = l.hilfsangebote.filter((h) => h.telefon && KRISEN_STELLEN.includes(h.name));
  return (
    <View style={s.box} accessibilityRole="alert">
      <Text style={s.text}>Du bist nicht allein. Wenn du daran denkst, dir etwas anzutun, sprich jetzt mit jemandem, auch mitten in der Nacht.</Text>
      {stellen.map((h) => (
        <Knopf key={h.name} titel={`${h.name}: ${h.telefon}`} art="neben" symbol="telefon" onPress={() => Linking.openURL(`tel:${h.telefon!.replace(/\s/g, "")}`)} />
      ))}
      <Text style={s.text}>
        In akuter Gefahr: Notruf {l.notruf}
        {l.notrufAlternativ ? ` oder ${l.notrufAlternativ}` : ""}.
      </Text>
    </View>
  );
}

const useStile = stile(({ farben }) => ({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.m, borderCurve: "continuous", padding: 16, gap: 10 },
  text: { fontFamily: schrift.textFett, color: farben.text, fontSize: 15, lineHeight: 21 },
}));
