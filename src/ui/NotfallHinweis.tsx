import { Link } from "expo-router";
import { Text, View } from "react-native";
import { inhalte, landinfo, Land } from "../inhalte";
import { radius, schrift } from "./stil";
import { stile } from "./thema";

/**
 * Pflicht bei Warnzeichen-Inhalten (S-5, Redaktionsleitfaden 5).
 * "nachGeburt": gleiche Zeichen wie nach dem Ende, mit Link zur Notfallseite (Q-67). Wortlaut Entwurf, bis die Hebamme prüft.
 * "nachEnde": Fassung für die Ruheseite (S-1), ohne Hinweise auf Baby oder Kindsbewegungen.
 */
export function NotfallHinweis({ land, nachEnde = false, nachGeburt = false }: { land: Land; nachEnde?: boolean; nachGeburt?: boolean }) {
  const s = useStile();
  const l = landinfo(inhalte, land);
  const nummern = l.notrufAlternativ ? `${l.notruf} oder ${l.notrufAlternativ}` : l.notruf;
  return (
    <View style={s.box} accessibilityRole={nachEnde ? undefined : "alert"}>
      {nachEnde || nachGeburt ? (
        <Text style={s.text}>Bei starken Blutungen, starken Schmerzen oder Fieber: sofort Ärztin, Hebamme oder Notruf {nummern}.</Text>
      ) : (
        <Text style={s.text}>
          Bei Blutungen, starken Schmerzen, starken Kopfschmerzen oder Sehstörungen (Blitze, Flimmern, unscharfes Sehen), oder wenn Flüssigkeit aus der Scheide läuft (Fruchtwasser), das Baby sich weniger bewegt als sonst oder der Bauch vor der 37. Woche regelmässig hart wird: sofort Ärztin, Hebamme oder Notruf {nummern}.
        </Text>
      )}
      {!nachEnde && (
        <Link href="/notfall" style={s.link}>
          Warnzeichen & Notfall
        </Link>
      )}
    </View>
  );
}

const useStile = stile(({ farben }) => ({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.m, borderCurve: "continuous", padding: 16, gap: 8 },
  text: { fontFamily: schrift.textFett, color: farben.text, fontSize: 15, lineHeight: 21 },
  link: { fontFamily: schrift.textFett, color: farben.notfall, fontSize: 15, lineHeight: 21, textDecorationLine: "underline" },
}));
