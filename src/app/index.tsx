import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, wocheninhalt } from "../inhalte";
import { masseText, terminText } from "../logik/anzeige";
import { heute } from "../logik/datum";
import { standAlsText, standAm } from "../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Karte, KeinErsatzHinweis, Knopf, Seite } from "../ui/bausteine";
import { ZumEinstieg } from "../ui/umleitung";
import { farben } from "../ui/farben";

export default function Wochenseite() {
  const { profil } = useProfil();
  if (!profil) return <ZumEinstieg />;

  const stand = standAm(profil.termin, heute());
  const inhalt = wocheninhalt(inhalte, stand.woche, profil.land);
  const masse = masseText(inhalt);
  const baby = profil.rolle === "partner" ? "Euer Baby" : "Dein Baby";

  return (
    <Seite>
      <View style={s.kopf}>
        <Text style={s.ssw} accessibilityRole="header">
          {standAlsText(stand)}
        </Text>
        <Text style={s.unter}>
          {stand.trimester}. Trimester · {terminText(stand.tageBisTermin)}
        </Text>
      </View>

      <Karte>
        <Text style={s.kartenTitel}>
          {baby} ist etwa so gross wie {inhalt.vergleich}
        </Text>
        {masse && <Text style={s.masse}>{masse}</Text>}
        {stand.woche < ERSTE_WOCHE && <Absatz leise>Die Wocheninhalte beginnen mit SSW {ERSTE_WOCHE}. Bis dahin siehst du schon einmal, was als Nächstes kommt.</Absatz>}
      </Karte>

      <Karte>
        <Text style={s.kartenTitel}>Diese Woche</Text>
        <Absatz>{inhalt.ueberblick}</Absatz>
        {inhalt.status === "entwurf" ? (
          <EntwurfHinweis />
        ) : (
          <Text style={s.geprueft}>
            Geprüft von {inhalt.geprueftVon} am {inhalt.geprueftAm}
          </Text>
        )}
      </Karte>

      <Karte>
        <Text style={s.kartenTitel}>Dein Wochenpaket</Text>
        <Absatz leise>Hier findest du bald 5 bis 7 kurze Lektionen zu deiner Woche, jeweils etwa 5 Minuten.</Absatz>
        <Knopf titel="Lektion starten (bald verfügbar)" onPress={() => {}} deaktiviert />
      </Karte>

      <Link href="/notfall" style={s.notfall} accessibilityRole="link">
        Warnzeichen & Notfall
      </Link>
      <KeinErsatzHinweis />
    </Seite>
  );
}

const s = StyleSheet.create({
  kopf: { gap: 4 },
  ssw: { fontSize: 34, fontWeight: "700", color: farben.text },
  unter: { fontSize: 15, color: farben.textLeise },
  kartenTitel: { fontSize: 18, fontWeight: "600", color: farben.text },
  masse: { fontSize: 15, color: farben.textLeise },
  geprueft: { fontSize: 13, color: farben.textLeise },
  notfall: {
    color: farben.notfall,
    backgroundColor: farben.notfallFlaeche,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    padding: 14,
    borderRadius: 14,
    overflow: "hidden",
  },
});
