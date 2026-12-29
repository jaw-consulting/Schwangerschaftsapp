import { useLocalSearchParams, useRouter } from "expo-router";
import { Linking, Text, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { inhalte, landinfo, wasHilftKarte } from "../../inhalte";
import { Absatz, EntwurfHinweis, KeinErsatzHinweis, Knopf, Seite, Titel, Zwischentitel } from "../../ui/bausteine";
import { AufFragenliste } from "../../ui/AufFragenliste";
import { abstand, radius, schrift } from "../../ui/stil";
import { stile } from "../../ui/thema";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";

/**
 * F-14 "Was hilft bei ...?": eine Karte nach S-9. "Hol dir Hilfe, wenn ..." steht immer zuoberst und führt
 * zur Notfallseite. Gleiche Karte für alle, unabhängig von der Woche; nichts wird gespeichert.
 */
export default function WasHilftSeite() {
  const s = useStile();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profil } = useProfil();
  if (!profil) return <ZumEinstieg />;
  // S-1: Nach einem Verlust ist die Suche ausgeblendet, also auch diese Karten.
  if (profil.beendetAm) return <ZumStart />;
  const k = wasHilftKarte(inhalte, String(id));
  if (!k) return <ZumStart />;
  const l = landinfo(inhalte, profil.land);

  return (
    <Seite>
      <Titel>{`Was hilft bei ${k.beschwerde}?`}</Titel>
      {k.status === "entwurf" && <EntwurfHinweis />}

      <View style={s.hilfe} accessibilityRole="summary">
        <Text style={s.hilfeTitel}>Hol dir Hilfe, wenn …</Text>
        {k.holDirHilfe.map((t) => (
          <Punkt key={t} text={t} stark />
        ))}
        {/* Testkunden T-21: ein gefüllter Anruf-Knopf, der nicht wie Text wirkt. */}
        <Knopf titel={`${l.notruf} anrufen`} art="notruf" symbol="telefon" onPress={() => Linking.openURL(`tel:${l.notruf}`)} />
        {l.notrufAlternativ && <Text style={s.notruf}>{`oder ${l.notrufAlternativ} (europäischer Notruf)`}</Text>}
        <View style={s.knopfGrund}>
          <Knopf titel="Warnzeichen & Notfall" art="neben" onPress={() => router.push("/notfall")} />
        </View>
      </View>

      <Zwischentitel>Das kann guttun</Zwischentitel>
      <View style={s.liste}>
        {k.kannGuttun.map((t) => (
          <Punkt key={t} text={t} />
        ))}
      </View>

      {k.lieberLassenOderFragen.length > 0 && (
        <>
          <Zwischentitel>Lieber lassen oder vorher fragen</Zwischentitel>
          <View style={s.liste}>
            {k.lieberLassenOderFragen.map((t) => (
              <Punkt key={t} text={t} />
            ))}
          </View>
        </>
      )}

      {/* T-56: Fragen zur Beschwerde für den nächsten Termin merken, weit weg vom roten Hilfe-Kasten oben. */}
      <AufFragenliste frage={`Was hilft bei ${k.beschwerde}?`} />

      <Zwischentitel>Quellen</Zwischentitel>
      <View style={s.liste}>
        {k.quellen.map((q) => (
          <View key={q.titel} style={s.quelle}>
            {/* S-9: Original im Browser öffnen, nicht einbetten. */}
            <Text style={s.link} accessibilityRole="link" onPress={() => q.url && Linking.openURL(q.url)}>
              {q.titel}
            </Text>
            <Text style={s.leise}>{[q.stand && `Stand ${q.stand}`, q.abgerufenAm && `abgerufen ${datum(q.abgerufenAm)}`].filter(Boolean).join(", ")}</Text>
          </View>
        ))}
      </View>
      {k.status === "geprueft" ? (
        <Absatz leise>{`Geprüft von ${k.geprueftVon} am ${datum(k.geprueftAm ?? "")}`}</Absatz>
      ) : (
        <Absatz leise>Noch nicht von einer Hebamme geprüft.</Absatz>
      )}
      <KeinErsatzHinweis />
    </Seite>
  );
}

function Punkt({ text, stark }: { text: string; stark?: boolean }) {
  const s = useStile();
  return (
    <View style={s.punkt}>
      <View style={[s.kreis, stark && s.kreisStark]} />
      <Text style={[s.punktText, stark && s.punktStark]}>{text}</Text>
    </View>
  );
}

/** "2026-12-22" → "22.12.2026" */
function datum(iso: string): string {
  const [j, m, t] = iso.split("-");
  return t && m && j ? `${Number(t)}.${Number(m)}.${j}` : iso;
}

const useStile = stile(({ farben, text }) => ({
  hilfe: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.l, borderCurve: "continuous", padding: 20, gap: abstand.m },
  hilfeTitel: text.abschnitt,
  // Gestaltung: Im roten Kasten braucht der Nebenknopf einen eigenen Grund, sonst wirkt er wie Text.
  knopfGrund: { backgroundColor: farben.flaeche, borderRadius: radius.voll, overflow: "hidden" },
  notruf: { ...text.klein, color: farben.text, textAlign: "center" },
  liste: { gap: abstand.m },
  punkt: { flexDirection: "row", gap: abstand.m, alignItems: "flex-start" },
  kreis: { width: 7, height: 7, borderRadius: 4, marginTop: 10, backgroundColor: farben.akzent },
  kreisStark: { backgroundColor: farben.notfall },
  punktText: { ...text.normal, flex: 1 },
  punktStark: { fontFamily: schrift.textFett },
  quelle: { gap: 2 },
  link: { fontFamily: schrift.textFett, color: farben.akzent, fontSize: 16, lineHeight: 22, textDecorationLine: "underline", paddingVertical: 11 },
  leise: text.klein,
}));
