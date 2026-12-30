import { Link, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, ScrollViewInstance, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProfil } from "../../daten/ProfilKontext";
import { entwicklungsstufe, ERSTE_WOCHE, inhalte, wochenfakten, wocheninhalt, wochenpaket } from "../../inhalte";
import { masseText, naechstesPaketText, terminText, wochenErklaerung } from "../../logik/anzeige";
import { ABZEICHEN, istAbgeschlossen } from "../../logik/fortschritt";
import { dauerText } from "../../logik/lektion";
import { anzeigewoche, LETZTE_ANZEIGEWOCHE, standAlsText, standAm } from "../../logik/schwangerschaft";
import { endeEintrag, geburtTexte } from "../../logik/texte";
import { Absatz, EntwurfHinweis, Karte, KeinErsatzHinweis, Knopf, Zeilenkarte, Zeilengruppe, Zwischentitel } from "../../ui/bausteine";
import { frageDesTages, kurzfrage, suchen } from "../../logik/suche";
import { tagesnummer } from "../../logik/datum";
import { Fruchtbild, Sproessling } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { Schwangerschaftsweg } from "../../ui/Schwangerschaftsweg";
import { DieseWoche } from "../../ui/DieseWoche";
import { BriefKarte } from "../../ui/BriefKarte";
import { FragenKarte } from "../../ui/FragenKarte";
import { TaschenKarte } from "../../ui/TaschenKarte";
import { WuenscheKarte } from "../../ui/WuenscheKarte";
import { Ruheseite } from "../../ui/Ruheseite";
import { abstand } from "../../ui/stil";
import { ZumEinstieg } from "../../ui/umleitung";
import { MehrlingeHinweis } from "../../ui/MehrlingeHinweis";
import { Kopfleiste } from "../../ui/Kopfleiste";
import { WochenfaktenKarte } from "../../ui/WochenfaktenKarte";
import { GeburtNachfrage, NachfrageSeite } from "../../ui/GeburtNachfrage";
import { NachGeburt } from "../../ui/NachGeburt";
import { AB_WOCHE_GEBURT_EINTRAG, FRUEHGEBURT_VOR_WOCHE, phase } from "../../logik/geburt";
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
  const [erklaert, setErklaert] = useState(false);
  // T-50: Sprung von der Grösse zum Mehrlingshinweis weiter unten.
  const rolle = useRef<ScrollViewInstance>(null);
  const hinweisLage = useRef({ blatt: 0, hinweis: 0 });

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
  const naechste = paket.find((l) => !istAbgeschlossen(fortschritt, l.id));
  const tagesfrage = naechste ? null : frageDesTages(suchen(inhalte.darfIch(), "", profil!.land), tagesnummer(heuteDatum));
  // Sind alle Inhalte der Woche noch Entwurf, steht der Hinweis einmal für alle statt in jeder Karte.
  const alleEntwurf = [inhalt, entwicklungsstufe(inhalte, woche), wochenfakten(inhalte, woche)].every((x) => x.status === "entwurf");
  const feld = farben.felder[wochenbild(woche).feld];

  return (
    <View style={[s.seite, { backgroundColor: feld }]}>
      <SafeAreaView edges={["top", "left", "right"]} style={s.seite}>
        <Kopfleiste />
        <ScrollView ref={rolle} contentContainerStyle={s.rolle} bounces={false} overScrollMode="never">
          <View style={s.held}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${standAlsText(stand)}, was heisst das?`}
              accessibilityState={{ expanded: erklaert }}
              onPress={() => setErklaert(!erklaert)}
              style={({ pressed }) => [s.stand, pressed && s.gedrueckt]}
            >
              {/* Schon sehr gross: wächst mit der Systemschrift nur begrenzt mit, damit es auf eine Zeile passt (Testkunden T-43). */}
              <Text style={s.standText} maxFontSizeMultiplier={1.3}>
                {standAlsText(stand)}
              </Text>
              <View style={s.frage}>
                <Text style={s.frageText} maxFontSizeMultiplier={1.2}>?</Text>
              </View>
            </Pressable>
            {erklaert && <Text style={s.erklaerung}>{wochenErklaerung(stand.woche, stand.tag)}</Text>}
            <Text style={s.unter}>
              {stand.trimester}. Trimester · {terminText(stand.tageBisTermin)}
            </Text>
            <Schwangerschaftsweg tageBisTermin={stand.tageBisTermin} />
            {stand.woche < ERSTE_WOCHE && <Text style={s.vorab}>Die Wocheninhalte beginnen mit SSW {ERSTE_WOCHE}. Bis dahin siehst du schon einmal, was als Nächstes kommt.</Text>}
            <Fruchtbild woche={woche} groesse={Math.min(196, Math.round(height * 0.23))} />
            <Text style={s.vergleich}>
              {p.mehrlinge ? "Ein einzelnes Baby" : baby} ist etwa so gross wie {inhalt.vergleich}
            </Text>
            {masse && <Text style={s.masse}>{masse}</Text>}
            {p.mehrlinge && (
              <Pressable
                accessibilityRole="button"
                hitSlop={4}
                onPress={() => rolle.current?.scrollTo({ y: hinweisLage.current.blatt + hinweisLage.current.hinweis - abstand.l, animated: true })}
                style={({ pressed }) => [s.mehrlinge, pressed && s.gedrueckt]}
              >
                <Text style={s.mehrlingeText}>Bei Zwillingen und mehr oft anders</Text>
              </Pressable>
            )}
          </View>

          <View style={s.blatt} onLayout={(e) => void (hinweisLage.current.blatt = e.nativeEvent.layout.y)}>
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
                  <Text style={text.klein}>
                    Lektion {paket.indexOf(naechste) + 1} von {paket.length} · {dauerText(naechste)}
                  </Text>
                  <Zwischentitel>{naechste.titel}</Zwischentitel>
                  <Knopf titel={naechste.id in fortschritt.angefangen ? "Weitermachen" : "Lektion starten"} onPress={() => router.push(`/lektion/${naechste.id}`)} />
                </>
              ) : (
                <>
                  <Zwischentitel>Wochenpaket geschafft</Zwischentitel>
                  <Absatz>
                    Die Wachstumskarte dieser Woche liegt in deinem Album.{stand.woche < LETZTE_ANZEIGEWOCHE && ` ${naechstesPaketText(stand.woche, stand.tag)}`}
                  </Absatz>
                  <Knopf titel="Album ansehen" art="neben" onPress={() => router.navigate("/album")} />
                </>
              )}
            </Karte>

            {/* T-59: nach dem fertigen Paket eine kleine Frage für heute, ohne Punkte und Serie (Aussehen: Gestaltung). */}
            {paket.length > 0 && !naechste && tagesfrage && (
              <Zeilenkarte titel={tagesfrage.frage} unter="Frage des Tages" onPress={() => router.navigate({ pathname: "/suche", params: { q: kurzfrage(tagesfrage.frage), n: String(Date.now()) } })} />
            )}

            {/* Ab 37+0 kann es jeden Tag so weit sein: gut sichtbar statt ganz unten. */}
            {stand.woche >= FRUEHGEBURT_VOR_WOCHE && !nachfrage && <Knopf titel={geburtTexte(p.mehrlinge).eintrag} art="neben" onPress={() => router.push("/geburt")} />}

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

            {alleEntwurf && <EntwurfHinweis text="Entwurf: Inhalte noch nicht fachlich geprüft" />}

            <DieseWoche woche={woche} inhalt={inhalt} rolle={p.rolle} ohneEntwurf={alleEntwurf} />

            <WochenfaktenKarte woche={woche} mitVater={p.vaterFakten} ohneEntwurf={alleEntwurf} />

            <BriefKarte ohneEntwurf={alleEntwurf} />

            <Zeilengruppe>
              <FragenKarte />
              <TaschenKarte />
              <WuenscheKarte />
            </Zeilengruppe>

            {p.mehrlinge && (
              <View onLayout={(e) => void (hinweisLage.current.hinweis = e.nativeEvent.layout.y)}>
                <MehrlingeHinweis />
              </View>
            )}

            <Knopf titel="Warnzeichen & Notfall" art="gefahr" symbol="telefon" onPress={() => router.push("/notfall")} />
            <KeinErsatzHinweis />
            {/* QA Q-45: vor 22+0 wäre eine Geburt ein Verlust; dort nur über die Einstellungen (dev-fragen F18). */}
            {stand.woche >= AB_WOCHE_GEBURT_EINTRAG && stand.woche < FRUEHGEBURT_VOR_WOCHE && (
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
  gedrueckt: { opacity: 0.65 },
  stand: { flexDirection: "row", alignItems: "center", gap: abstand.s },
  standText: { ...text.riesig, textAlign: "center", flexShrink: 1 },
  frage: { width: 24, height: 24, borderRadius: 12, backgroundColor: farben.flaeche, alignItems: "center", justifyContent: "center" },
  frageText: { ...text.kleinBetont, color: farben.akzent },
  erklaerung: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center", maxWidth: 300, marginBottom: abstand.s },
  rolle: { flexGrow: 1 },
  held: { alignItems: "center", paddingHorizontal: abstand.xl, paddingBottom: abstand.xl },
  unter: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center" },
  vorab: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center", marginTop: abstand.s, maxWidth: 320 },
  vergleich: { ...text.abschnitt, fontSize: 23, lineHeight: 28, textAlign: "center", maxWidth: 310 },
  masse: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center", marginTop: abstand.xs },
  mehrlinge: { minHeight: 40, justifyContent: "center" },
  mehrlingeText: { ...text.kleinBetont, color: farben.akzent, textAlign: "center", textDecorationLine: "underline" },
  blatt: { flexGrow: 1, backgroundColor: farben.hintergrund, borderTopLeftRadius: 32, borderTopRightRadius: 32, borderCurve: "continuous", padding: abstand.l, paddingBottom: abstand.xxl, gap: abstand.l },
  feier: { backgroundColor: farben.felder.butter },
  feierZeile: { flexDirection: "row", alignItems: "center", gap: abstand.m },
  feierText: { ...text.normal, fontSize: 15, lineHeight: 21 },
  beenden: { ...text.klein, textAlign: "center", paddingVertical: abstand.m },
}));
