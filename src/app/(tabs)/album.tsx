import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wocheninhalt } from "../../inhalte";
import { ABZEICHEN, AbzeichenId, albumWochen, punkte } from "../../logik/fortschritt";
import { einstiegswoche } from "../../logik/schwangerschaft";
import { Absatz, Seite, Titel, Zwischentitel } from "../../ui/bausteine";
import { Fruchtbild, Sproessling, Zeichen } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { abstand, radius, schrift } from "../../ui/stil";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { stile, useThema } from "../../ui/thema";

const STUFE: Record<AbzeichenId, 1 | 2 | 3> = { "erste-lektion": 1, "erstes-wochenpaket": 1, "trimester-2": 2, "trimester-3": 3 };

/** F-11 Wachstumskarten-Album und F-08 Abzeichen. Offene Karten neutral, nie "verpasst". Start bei der Einstiegswoche. */
export default function Album() {
  const { farben, text } = useThema();
  const s = useStile();
  const router = useRouter();
  const { profil, fortschritt, briefe } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const wochen = albumWochen(einstiegswoche(profil.termin, profil.einwilligungAm), fortschritt.karten, ERSTE_WOCHE, LETZTE_WOCHE);
  const abzeichen = (Object.keys(ABZEICHEN) as AbzeichenId[]).filter((a) => fortschritt.abzeichen[a]);

  return (
    <Seite
      inTabs
      kopf={
        <View style={s.kopf}>
          <Titel>Album</Titel>
          <Text style={s.punkte}>{punkte(fortschritt)} Punkte</Text>
        </View>
      }
    >
      {abzeichen.length === 0 ? (
        <Absatz leise>Dein erstes Abzeichen bekommst du nach deiner ersten Lektion.</Absatz>
      ) : (
        <View style={s.abzeichenReihe}>
          {abzeichen.map((a) => (
            <View key={a} style={s.abzeichen} accessible accessibilityLabel={`Abzeichen ${ABZEICHEN[a].titel}. ${ABZEICHEN[a].text}`}>
              <View style={s.medaille}>
                <Sproessling stufe={STUFE[a]} laune="froh" groesse={50} />
              </View>
              <Text style={s.abzeichenText}>{ABZEICHEN[a].titel}</Text>
            </View>
          ))}
        </View>
      )}

      {/* F-13: Die Briefe ans Baby fliessen ins Album. */}
      <Pressable accessibilityRole="button" onPress={() => router.push("/brief")} style={({ pressed }) => [s.brief, pressed && s.gedrueckt]}>
        <View style={s.briefText}>
          <Text style={text.betont}>Brief ans Baby</Text>
          <Text style={text.klein}>{briefe.length === 0 ? "Jede Woche eine Frage, wenn du magst" : briefe.length === 1 ? "1 Eintrag" : `${briefe.length} Einträge`}</Text>
        </View>
        <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
      </Pressable>

      <Zwischentitel>Wachstumskarten</Zwischentitel>
      <Absatz leise>Für jedes fertige Wochenpaket kommt die Karte der Woche in dein Album.</Absatz>
      <View style={s.raster}>
        {wochen.map((w) => {
          if (!fortschritt.karten.includes(w)) {
            return (
              <View key={w} style={[s.karte, s.offen]} accessible accessibilityLabel={`SSW ${w}, noch nicht gesammelt`}>
                <Text style={s.offenWoche}>SSW {w}</Text>
                <View style={s.blass}>
                  <Fruchtbild woche={w} groesse={64} />
                </View>
              </View>
            );
          }
          const inhalt = wocheninhalt(inhalte, w, profil.land);
          return (
            <Pressable
              key={w}
              onPress={() => router.push(`/karte/${w}`)}
              style={({ pressed }) => [s.karte, { backgroundColor: farben.felder[wochenbild(w).feld] }, pressed && s.gedrueckt]}
              accessibilityRole="button"
              accessibilityLabel={`Wachstumskarte SSW ${w}: so gross wie ${inhalt.vergleich}`}
            >
              <Text style={s.kartenWoche}>SSW {w}</Text>
              <Fruchtbild woche={w} groesse={76} />
              <Text style={s.kartenName} numberOfLines={2}>
                {inhalt.vergleich}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  kopf: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: abstand.xl, minHeight: 60 },
  punkte: { fontFamily: schrift.titel, fontSize: 16, lineHeight: 21, color: farben.tinte, backgroundColor: farben.sonne, borderRadius: radius.m, overflow: "hidden", paddingVertical: 6, paddingHorizontal: 13 },
  brief: { flexDirection: "row", alignItems: "center", gap: abstand.m, backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", paddingVertical: abstand.l, paddingHorizontal: abstand.xl },
  briefText: { flex: 1, minWidth: 0, gap: 2 },
  raster: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  karte: { width: "31%", minHeight: 142, flexGrow: 1, borderRadius: 20, borderCurve: "continuous", padding: 10, justifyContent: "center", alignItems: "center", gap: 2 },
  offen: { backgroundColor: farben.leer },
  offenWoche: { ...text.kleinBetont, fontSize: 13, color: farben.textLeise },
  // Alle offenen Karten gleich blass, ob früher oder später: nichts wirkt verpasst.
  blass: { opacity: 0.22 },
  gedrueckt: { transform: [{ scale: 0.97 }] },
  kartenWoche: { ...text.kleinBetont, fontSize: 13 },
  kartenName: { ...text.kleinBetont, fontSize: 13, lineHeight: 16, textAlign: "center" },
  abzeichenReihe: { flexDirection: "row", gap: abstand.s },
  abzeichen: { flex: 1, maxWidth: 110, alignItems: "center", gap: abstand.xs },
  medaille: { width: 68, height: 68, borderRadius: 34, backgroundColor: farben.sonne, alignItems: "center", justifyContent: "center" },
  abzeichenText: { ...text.kleinBetont, fontSize: 13, lineHeight: 16, textAlign: "center" },
}));
