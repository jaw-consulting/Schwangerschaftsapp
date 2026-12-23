import { Link, useRouter } from "expo-router";
import { useEffect } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProfil } from "../../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, wocheninhalt, wochenpaket } from "../../inhalte";
import { masseText, terminText } from "../../logik/anzeige";
import { } from "../../logik/datum";
import { ABZEICHEN, istAbgeschlossen } from "../../logik/fortschritt";
import { anzeigewoche, standAlsText, standAm } from "../../logik/schwangerschaft";
import { endeEintrag, geburtTexte } from "../../logik/texte";
import { KURS_NAME } from "../../marke";
import { Absatz, EntwurfHinweis, Karte, KeinErsatzHinweis, Knopf, SymbolKnopf, Zwischentitel } from "../../ui/bausteine";
import { Fruchtbild, Sproessling } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { SoSiehtEsAus } from "../../ui/SoSiehtEsAus";
import { Ruheseite } from "../../ui/Ruheseite";
import { abstand, radius, schrift } from "../../ui/stil";
import { ZumEinstieg } from "../../ui/umleitung";
import { MehrlingeHinweis } from "../../ui/MehrlingeHinweis";
import { WochenfaktenKarte } from "../../ui/WochenfaktenKarte";
import { GeburtNachfrage, NachfrageSeite } from "../../ui/GeburtNachfrage";
import { NachGeburt } from "../../ui/NachGeburt";
import { AB_WOCHE_GEBURT_EINTRAG, phase } from "../../logik/geburt";
import { stile, useThema } from "../../ui/thema";

export default function Start() {
  const { profil, heuteDatum } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <Ruheseite />;
  // A-6: nach der Geburt eigene Seite, nach dem Termin sanfte Nachfrage, ab 42+0 keine Wocheninhalte mehr.
  const ph = phase(profil.termin, heuteDatum, profil.geburt, profil.nachfrageAb);
  if (ph === "geboren") return <NachGeburt />;
  if (ph === "ohneInhalte") return <NachfrageSeite />;
  return <Wochenseite nachfrage={ph === "nachfrage"} />;
}

function Wochenseite({ nachfrage }: { nachfrage: boolean }) {
  const { farben, text } = useThema();
  const s = useStile();
  const { profil, fortschritt, meilensteine, meilensteineGesehen, heuteDatum } = useProfil();
  const router = useRouter();
  const { height } = useWindowDimensions();
  const stand = standAm(profil!.termin, heuteDatum);

  useEffect(() => {
    meilensteine(stand.woche).catch(() => {});
  }, [stand.woche, meilensteine]);
  // Neue Trimester-Meilensteine kurz feiern statt still zu vergeben (QA Q-6).
  const gefeiert = fortschritt.ungesehen;

  const p = profil!;
  const woche = anzeigewoche(stand);
  const inhalt = wocheninhalt(inhalte, stand.woche, p.land);
  const masse = masseText(inhalt);
  const baby = p.rolle === "partner" ? "Euer Baby" : "Dein Baby";
  const paket = wochenpaket(inhalte, woche, p.land, p.rolle);
  // Q-29: Nur auf den Lernpfad verweisen, wenn dort schon etwas offen ist.
  const frueheres = inhalte.lektionen().some((l) => l.ssw < woche && wochenpaket(inhalte, l.ssw, p.land, p.rolle).length > 0);
  const erledigt = paket.filter((l) => istAbgeschlossen(fortschritt, l.id)).length;
  const naechste = paket.find((l) => !istAbgeschlossen(fortschritt, l.id));
  const feld = farben.felder[wochenbild(woche).feld];

  return (
    <View style={[s.seite, { backgroundColor: feld }]}>
      <SafeAreaView edges={["top", "left", "right"]} style={s.seite}>
        <View style={s.leiste}>
          <Text style={s.kurs}>{KURS_NAME}</Text>
          <SymbolKnopf name="einstellungen" titel="Einstellungen" onPress={() => router.push("/einstellungen")} />
        </View>
        <ScrollView contentContainerStyle={s.rolle} bounces={false} overScrollMode="never">
          <View style={s.held}>
            <Text style={text.riesig} accessibilityRole="header">
              {standAlsText(stand)}
            </Text>
            <Text style={s.unter}>
              {stand.trimester}. Trimester · {terminText(stand.tageBisTermin)}
            </Text>
            {stand.woche < ERSTE_WOCHE && <Text style={s.vorab}>Die Wocheninhalte beginnen mit SSW {ERSTE_WOCHE}. Bis dahin siehst du schon einmal, was als Nächstes kommt.</Text>}
            <Fruchtbild woche={woche} groesse={Math.min(196, Math.round(height * 0.23))} />
            <Text style={s.vergleich}>
              {baby} ist etwa so gross wie {inhalt.vergleich}
            </Text>
            {masse && <Text style={s.masse}>{masse}</Text>}
          </View>

          <View style={s.blatt}>
            {nachfrage && <GeburtNachfrage ueberfaellig={false} />}

            <Karte>
              {paket.length === 0 ? (
                <>
                  <Zwischentitel>Dein Wochenpaket</Zwischentitel>
                  <Absatz leise>Für diese Woche entstehen die Lektionen gerade.{frueheres && " Schau im Lernpfad, was du schon machen kannst."}</Absatz>
                  {frueheres && <Knopf titel="Lernpfad ansehen" art="neben" onPress={() => router.navigate("/pfad")} />}
                </>
              ) : naechste ? (
                <>
                  <View style={s.paketKopf}>
                    <Text style={text.klein}>{erledigt === 0 ? `${paket.length} kurze Lektionen` : "Weiter, wann es dir passt"}</Text>
                    <View
                      style={s.schritte}
                      accessible
                      accessibilityRole="progressbar"
                      accessibilityLabel={`${erledigt} von ${paket.length} Lektionen gemacht`}
                      aria-valuemin={0}
                      aria-valuemax={paket.length}
                      aria-valuenow={erledigt}
                    >
                      {paket.map((l) => (
                        <View key={l.id} style={[s.schritt, istAbgeschlossen(fortschritt, l.id) && s.schrittFertig]} />
                      ))}
                    </View>
                  </View>
                  <Zwischentitel>{naechste.titel}</Zwischentitel>
                  <Knopf titel={erledigt === 0 ? "Lektion starten" : "Weiter lernen"} onPress={() => router.push(`/lektion/${naechste.id}`)} />
                </>
              ) : (
                <>
                  <Zwischentitel>Wochenpaket geschafft</Zwischentitel>
                  <Absatz>Die Wachstumskarte dieser Woche liegt in deinem Album.</Absatz>
                  <Knopf titel="Album ansehen" art="neben" onPress={() => router.navigate("/album")} />
                </>
              )}
            </Karte>

            {gefeiert.length > 0 && (
              <Karte style={s.feier}>
                <View style={s.feierZeile}>
                  <Sproessling stufe={stand.trimester} laune="froh" groesse={76} />
                  <View style={s.voll}>
                    {gefeiert.map((a) => (
                      <Text key={a} style={text.abschnitt}>
                        {ABZEICHEN[a].text}
                      </Text>
                    ))}
                    <Text style={s.feierText}>Das Abzeichen liegt in deinem Album.</Text>
                  </View>
                </View>
                <Knopf titel="Schön" art="neben" onPress={meilensteineGesehen} />
              </Karte>
            )}

            <SoSiehtEsAus woche={woche} rolle={p.rolle} />

            <WochenfaktenKarte woche={woche} mitVater={p.vaterFakten} />

            <Karte>
              <Zwischentitel>Diese Woche</Zwischentitel>
              <Absatz>{inhalt.ueberblick}</Absatz>
              {inhalt.status === "entwurf" ? (
                <EntwurfHinweis />
              ) : (
                <Text style={text.klein}>
                  Geprüft von {inhalt.geprueftVon} am {inhalt.geprueftAm}
                </Text>
              )}
            </Karte>

            {p.mehrlinge && <MehrlingeHinweis />}

            <Knopf titel="Warnzeichen & Notfall" art="gefahr" symbol="telefon" onPress={() => router.push("/notfall")} />
            <KeinErsatzHinweis />
            {/* QA Q-45: vor 22+0 wäre eine Geburt ein Verlust; dort nur über die Einstellungen (dev-fragen F18). */}
            {stand.woche >= AB_WOCHE_GEBURT_EINTRAG && (
              <Link href="/geburt" style={s.beenden}>
                {geburtTexte(p.mehrlinge).eintrag}
              </Link>
            )}
            <Link href="/beenden" style={s.beenden}>
              {endeEintrag(p.rolle)}
            </Link>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  seite: { flex: 1 },
  voll: { flex: 1 },
  leiste: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: abstand.xl, paddingRight: abstand.m, minHeight: 48 },
  kurs: { fontFamily: schrift.titel, fontSize: 19, lineHeight: 24, color: farben.text },
  rolle: { flexGrow: 1 },
  held: { alignItems: "center", paddingHorizontal: abstand.xl, paddingBottom: abstand.xl },
  unter: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center" },
  vorab: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center", marginTop: abstand.s, maxWidth: 320 },
  vergleich: { ...text.abschnitt, fontSize: 23, lineHeight: 28, textAlign: "center", maxWidth: 310 },
  masse: { ...text.normal, fontSize: 15, lineHeight: 21, marginTop: abstand.xs },
  blatt: { flexGrow: 1, backgroundColor: farben.hintergrund, borderTopLeftRadius: 32, borderTopRightRadius: 32, borderCurve: "continuous", padding: abstand.l, paddingBottom: abstand.xxl, gap: abstand.l },
  feier: { backgroundColor: farben.felder.butter },
  feierZeile: { flexDirection: "row", alignItems: "center", gap: abstand.m },
  feierText: { ...text.normal, fontSize: 15, lineHeight: 21 },
  paketKopf: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: abstand.s },
  schritte: { flexDirection: "row", gap: 5 },
  schritt: { width: 16, height: 8, borderRadius: radius.voll, backgroundColor: farben.rahmen },
  schrittFertig: { backgroundColor: farben.spross },
  beenden: { ...text.klein, textAlign: "center", paddingVertical: abstand.m },
}));
