import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { inhalte, landinfo, Land } from "../inhalte";
import { farben } from "./farben";

/**
 * Pflicht bei Warnzeichen-Inhalten (S-5, Redaktionsleitfaden 5).
 * "nachEnde": Fassung für die Ruheseite (S-1), ohne Hinweise auf Baby oder Kindsbewegungen.
 */
export function NotfallHinweis({ land, nachEnde = false }: { land: Land; nachEnde?: boolean }) {
  const l = landinfo(inhalte, land);
  const nummern = l.notrufAlternativ ? `${l.notruf} oder ${l.notrufAlternativ}` : l.notruf;
  return (
    <View style={s.box} accessibilityRole="alert">
      {nachEnde ? (
        <Text style={s.text}>Bei starken Blutungen, starken Schmerzen oder Fieber: sofort Ärztin, Hebamme oder Notruf {nummern}.</Text>
      ) : (
        <>
          <Text style={s.text}>
            Bei Blutungen, starken Schmerzen, Fruchtwasserabgang oder weniger Kindsbewegungen: sofort Ärztin, Hebamme oder Notruf {nummern}.
          </Text>
          <Link href="/notfall" style={s.link}>
            Warnzeichen & Notfall
          </Link>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: 12, padding: 12, gap: 6 },
  text: { color: farben.text, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  link: { color: farben.notfall, fontSize: 14, fontWeight: "600" },
});
