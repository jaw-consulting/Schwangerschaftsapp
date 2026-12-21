import { StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wocheninhalt } from "../inhalte";
import { ABZEICHEN, AbzeichenId, albumWochen, punkte } from "../logik/fortschritt";
import { einstiegswoche } from "../logik/schwangerschaft";
import { Absatz, Seite } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

/** F-11 Wachstumskarten-Album und F-08 Abzeichen. Offene Karten neutral, nie "verpasst". Start bei der Einstiegswoche. */
export default function Album() {
  const { profil, fortschritt } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const wochen = albumWochen(einstiegswoche(profil.termin, profil.einwilligungAm), fortschritt.karten, ERSTE_WOCHE, LETZTE_WOCHE);
  const abzeichen = (Object.keys(ABZEICHEN) as AbzeichenId[]).filter((a) => fortschritt.abzeichen[a]);

  return (
    <Seite>
      <Text style={s.punkte}>{punkte(fortschritt)} Punkte</Text>

      <Text style={s.abschnitt}>Abzeichen</Text>
      {abzeichen.length === 0 ? (
        <Absatz leise>Dein erstes Abzeichen bekommst du nach deiner ersten Lektion.</Absatz>
      ) : (
        <View style={s.abzeichen}>
          {abzeichen.map((a) => (
            <View key={a} style={s.abzeichenKarte}>
              <Text style={s.abzeichenSymbol}>★</Text>
              <Text style={s.abzeichenTitel}>{ABZEICHEN[a].titel}</Text>
              <Text style={s.leise}>{ABZEICHEN[a].text}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={s.abschnitt}>Wachstumskarten</Text>
      <Absatz leise>Für jedes fertige Wochenpaket kommt die Karte der Woche in dein Album.</Absatz>
      <View style={s.raster}>
        {wochen.map((w) => {
          const hat = fortschritt.karten.includes(w);
          if (!hat) {
            return (
              <View key={w} style={[s.karte, s.offen]} accessibilityLabel={`SSW ${w}`}>
                <Text style={s.offenText}>SSW {w}</Text>
              </View>
            );
          }
          const inhalt = wocheninhalt(inhalte, w, profil.land);
          return (
            <View key={w} style={[s.karte, s.gesammelt]} accessibilityLabel={`Wachstumskarte SSW ${w}: so gross wie ${inhalt.vergleich}`}>
              <Text style={s.kartenWoche}>SSW {w}</Text>
              <Text style={s.kartenVergleich}>{inhalt.vergleich}</Text>
              <Text style={s.kartenSatz}>{inhalt.sammelkarte}</Text>
            </View>
          );
        })}
      </View>
    </Seite>
  );
}

const s = StyleSheet.create({
  punkte: { fontSize: 24, fontWeight: "700", color: farben.text },
  abschnitt: { fontSize: 18, fontWeight: "700", color: farben.text, marginTop: 8 },
  leise: { fontSize: 13, color: farben.textLeise, textAlign: "center" },
  abzeichen: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  abzeichenKarte: { width: "47%", backgroundColor: farben.flaeche, borderRadius: 14, padding: 12, alignItems: "center", gap: 4, borderWidth: 1, borderColor: farben.rahmen },
  abzeichenSymbol: { fontSize: 28, color: farben.akzent },
  abzeichenTitel: { fontSize: 15, fontWeight: "600", color: farben.text, textAlign: "center" },
  raster: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  karte: { width: "31%", aspectRatio: 0.75, borderRadius: 12, padding: 8, justifyContent: "center", alignItems: "center" },
  offen: { borderWidth: 1, borderColor: farben.rahmen, borderStyle: "dashed" },
  offenText: { color: farben.textLeise, fontSize: 13 },
  gesammelt: { backgroundColor: farben.flaeche, borderWidth: 2, borderColor: farben.akzent, gap: 4 },
  kartenWoche: { fontSize: 12, fontWeight: "700", color: farben.akzent },
  kartenVergleich: { fontSize: 13, fontWeight: "600", color: farben.text, textAlign: "center" },
  kartenSatz: { fontSize: 10, color: farben.textLeise, textAlign: "center" },
});
