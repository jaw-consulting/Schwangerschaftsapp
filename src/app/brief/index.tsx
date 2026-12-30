import { Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { briefFrage, briefFrageText, ERSTE_WOCHE, inhalte, LETZTE_WOCHE } from "../../inhalte";
import { briefBisWoche, briefWochen } from "../../logik/brief";
import { einstiegswoche, standAm } from "../../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Knopf, Seite, Titel } from "../../ui/bausteine";
import { Zeichen } from "../../ui/Bild";
import { useBriefPdf } from "../../ui/briefPdf";
import { abstand, radius } from "../../ui/stil";
import { stile, useThema } from "../../ui/thema";
import { ZumEinstieg } from "../../ui/umleitung";

// T-75: Oben steht schon, dass die Einträge nur auf diesem Gerät liegen.
const NEUTRAL_SICHERN_UNTEN = "Als PDF oder mit einer Sicherung kannst du sie zusätzlich aufbewahren.";

/**
 * F-13 "Brief ans Baby": eine freiwillige Frage pro Woche, Antworten nur auf diesem Gerät.
 * Nach einem Verlust (S-1, F20.2) keine Fragen mehr, nur die geschriebenen Einträge zum Lesen und Sichern.
 */
export default function Briefe() {
  const s = useStile();
  const { farben } = useThema();
  const router = useRouter();
  const { profil, briefe, heuteDatum } = useProfil();
  const pdf = useBriefPdf();
  if (!profil) return <ZumEinstieg />;
  const ruhe = profil.beendetAm !== null;
  const aktuell = standAm(profil.termin, heuteDatum).woche;
  const geschrieben = new Map(briefe.map((b) => [b.woche, b]));
  const wochen = ruhe
    ? [...geschrieben.keys()].sort((a, b) => b - a)
    : briefWochen(einstiegswoche(profil.termin, profil.einwilligungAm), briefBisWoche(profil, aktuell), [...geschrieben.keys()], ERSTE_WOCHE, LETZTE_WOCHE);

  return (
    <Seite>
      {/* Testkunden T-37: nach einem Verlust auch die Kopfzeile ohne "Baby". */}
      <Stack.Screen options={{ title: ruhe ? "Deine Einträge" : "Brief ans Baby" }} />
      <Titel>{ruhe ? "Deine Einträge" : "Brief ans Baby"}</Titel>
      {!ruhe && <Absatz>Jede Woche eine Frage an dich. Antworten ist freiwillig, auch ein Satz genügt.</Absatz>}
      <Absatz leise>{ruhe ? "Deine Einträge liegen nur auf diesem Gerät." : "Was du hier schreibst, bleibt nur auf diesem Gerät."}</Absatz>
      {!ruhe && <EntwurfHinweis text="Entwurf: Die Fragen sind noch nicht gegengelesen" />}

      <View style={s.liste}>
        {wochen.map((w) => {
          const eintrag = geschrieben.get(w);
          const vorlage = briefFrage(inhalte, w);
          const frage = eintrag?.frage ?? (vorlage ? briefFrageText(vorlage, profil.rolle, profil.mehrlinge) : null);
          if (!frage) return null;
          return (
            <Pressable
              key={w}
              accessibilityRole="button"
              accessibilityLabel={`SSW ${w}: ${frage}${eintrag ? "" : ", noch nicht beantwortet"}`}
              onPress={() => router.push({ pathname: "/brief/[woche]", params: { woche: String(w) } })}
              style={({ pressed }) => [s.karte, pressed && s.gedrueckt]}
            >
              <View style={s.text}>
                <Text style={s.woche}>SSW {w}</Text>
                <Text style={s.frage}>{frage}</Text>
                {eintrag ? (
                  <Text style={s.antwort} numberOfLines={3}>
                    {eintrag.text}
                  </Text>
                ) : (
                  <Text style={s.offen}>Schreiben</Text>
                )}
              </View>
              <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
            </Pressable>
          );
        })}
      </View>

      {pdf && (
        <>
          {/* T-58 / CPO F11 (4.12.): klar sagen, dass die Einträge nur auf diesem Gerät liegen. Nach einem Verlust neutral. */}
          <Absatz leise>{profil.beendetAm ? NEUTRAL_SICHERN_UNTEN : "Geht das Handy verloren, sind auch deine Einträge weg. Sichere sie ab und zu als PDF oder mit einer Sicherung fürs neue Handy."}</Absatz>
          <Knopf titel="Als PDF sichern" art="neben" onPress={pdf} />
          {/* Testkunden T-71: auch zur Sicherung führen. */}
          <Knopf titel="Sicherung fürs neue Handy" art="neben" onPress={() => router.push("/sicherung")} />
        </>
      )}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  liste: { gap: abstand.m },
  karte: { flexDirection: "row", alignItems: "center", gap: abstand.m, backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous", padding: abstand.l },
  gedrueckt: { opacity: 0.65 },
  text: { flex: 1, minWidth: 0, gap: 4 },
  woche: text.kleinBetont,
  frage: text.betont,
  antwort: text.normal,
  offen: { ...text.kleinBetont, color: farben.akzent },
}));
