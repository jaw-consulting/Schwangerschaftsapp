import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useProfil } from "../../daten/ProfilKontext";
import { inhalte, lektion as findeLektion, wocheninhalt, wochenpaket } from "../../inhalte";
import { ABZEICHEN, Ereignisse, istAbgeschlossen } from "../../logik/fortschritt";
import { Antwort, aufloesung, istRichtig, rueckmeldung, schritte } from "../../logik/lektion";
import { standAm, trimesterFuer } from "../../logik/schwangerschaft";
import { Absatz, Auswahl, EntwurfHinweis, Fuss, Knopf, Seite, SymbolKnopf, Titel } from "../../ui/bausteine";
import { Fruchtbild, Sproessling } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { NotfallHinweis } from "../../ui/NotfallHinweis";
import { WuenscheKarte } from "../../ui/WuenscheKarte";
import { TaschenKarte } from "../../ui/TaschenKarte";
import { WUENSCHE_LEKTIONEN } from "../../logik/geburtswuensche";
import { TASCHEN_LEKTIONEN } from "../../logik/kliniktasche";
import { abstand, radius, schrift } from "../../ui/stil";
import { auftritt } from "../../ui/auftritt";
import { Blaetterregen } from "../../ui/Blaetterregen";
import { antwortSpueren, feierSpueren } from "../../ui/spuerbar";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { WischKarte } from "../../ui/WischKarte";
import { stile, useThema } from "../../ui/thema";

export default function LektionSeite() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profil, fortschritt, heuteDatum } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const l = findeLektion(inhalte, id);
  const woche = standAm(profil.termin, heuteDatum).woche;
  if (!l) {
    return (
      <Seite kopf={<Kopf />}>
        <Absatz>Diese Lektion gibt es nicht mehr.</Absatz>
      </Seite>
    );
  }
  // Nach der Geburt sind alle Lektionen offen (S-2, dev-fragen F18.3).
  if (l.ssw > woche && !profil.geburt) {
    return (
      <Seite kopf={<Kopf />}>
        <Absatz>Diese Lektion passt zu SSW {l.ssw} und öffnet sich, wenn du so weit bist.</Absatz>
      </Seite>
    );
  }
  return <Ablauf key={l.id} lektionId={l.id} start={fortschritt.angefangen[l.id] ?? 0} />;
}

/** Schliessen und Fortschritt. Eine Lektion läuft im Vollbild, damit nichts ablenkt. */
function Kopf({ anteil, beschreibung }: { anteil?: number; beschreibung?: string }) {
  const s = useStile();
  const router = useRouter();
  const breite = useAnimatedStyle(() => ({ width: withTiming(`${Math.round((anteil ?? 0) * 100)}%`, { duration: 300 }) }));
  return (
    <View style={s.kopf}>
      <SymbolKnopf name="kreuz" titel="Lektion schliessen" onPress={() => (router.canGoBack() ? router.back() : router.replace("/pfad"))} />
      {anteil != null && (
        <View style={s.balken} accessible accessibilityRole="progressbar" accessibilityLabel={beschreibung} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(anteil * 100)}>
          <Animated.View style={[s.fuellung, breite]} />
        </View>
      )}
    </View>
  );
}

function Ablauf({ lektionId, start }: { lektionId: string; start: number }) {
  const { farben, text } = useThema();
  const s = useStile();
  const { profil, fortschritt, lektionSchritt, lektionAbschliessen } = useProfil();
  const router = useRouter();
  const figur = Math.min(190, Math.round(useWindowDimensions().height * 0.22));
  const l = findeLektion(inhalte, lektionId)!;
  const p = profil!;
  const liste = schritte(l);
  const [nr, setNr] = useState(Math.min(start, liste.length - 1));
  // Je Schritt gemerkt, damit eine beantwortete Frage beim Zurückgehen beantwortet bleibt.
  const [antworten, setAntworten] = useState<Record<number, Antwort>>({});
  const antwort = antworten[nr] ?? null;
  const [ereignisse, setEreignisse] = useState<Ereignisse | null>(null);
  const [warBereitsFertig] = useState(() => istAbgeschlossen(fortschritt, l.id));
  const abgeschlossen = useRef(false);
  const paket = wochenpaket(inhalte, l.ssw, p.land, p.rolle);
  const schritt = liste[nr];

  useEffect(() => {
    if (schritt.art !== "ende" || abgeschlossen.current) return;
    abgeschlossen.current = true;
    lektionAbschliessen(l, paket)
      .then((e) => {
        setEreignisse(e);
        if (e.karte != null && !l.warnzeichen) feierSpueren();
      })
      .catch(() => setEreignisse({ punkte: 0, karte: null, abzeichen: [] }));
  }, [schritt.art, l, paket, lektionAbschliessen]);

  const frage = schritt.art === "frage" ? schritt.frage : null;

  const beantworten = (a: Antwort) => {
    if (!frage || antwort != null) return;
    setAntworten({ ...antworten, [nr]: a });
    antwortSpueren(istRichtig(frage, a));
  };

  const weiter = () => {
    const neu = nr + 1;
    setNr(neu);
    if (liste[neu].art !== "ende") lektionSchritt(l.id, neu);
  };

  // Zum Nachlesen einen Schritt zurück. Der gespeicherte Stand bleibt beim weitesten Schritt.
  const zurueck = () => setNr(nr - 1);

  const naechste = paket.find((x) => x.id !== l.id && !istAbgeschlossen(fortschritt, x.id));
  const anteil = nr / (liste.length - 1);

  const richtig = frage != null && antwort != null && istRichtig(frage, antwort);
  const kopf = <Kopf anteil={anteil} beschreibung={`Schritt ${nr + 1} von ${liste.length}`} />;

  if (schritt.art === "ende") {
    const karte = ereignisse?.karte ?? null;
    return (
      <View style={s.voll}>
        <Seite
          kopf={kopf}
          fuss={
            <Fuss>
              {naechste && <Knopf titel="Nächste Lektion" onPress={() => router.replace(`/lektion/${naechste.id}`)} />}
              <Knopf titel="Zum Lernpfad" art={naechste ? "neben" : "haupt"} onPress={() => router.dismissTo("/pfad")} />
            </Fuss>
          }
        >
          <View style={s.ende}>
            {karte != null ? (
              <Animated.View entering={l.warnzeichen ? FadeIn : auftritt()} style={[s.neueKarte, { backgroundColor: farben.felder[wochenbild(karte).feld] }]}>
                <Text style={text.kleinBetont}>SSW {karte}</Text>
                <Fruchtbild woche={karte} groesse={170} />
                <Text style={s.neueKarteName}>{wocheninhalt(inhalte, karte, p.land).vergleich}</Text>
              </Animated.View>
            ) : (
              <Animated.View entering={l.warnzeichen ? FadeIn : auftritt()} style={[s.jubel, { width: figur * 1.3, height: figur * 1.3 }]}>
                <Sproessling laune={l.warnzeichen ? "wach" : "froh"} stufe={trimesterFuer(l.ssw)} groesse={figur} />
              </Animated.View>
            )}
            <Titel>{karte != null ? "Wochenpaket geschafft!" : "Geschafft!"}</Titel>
            {karte == null && <Text style={s.endeText}>{l.lernziel}</Text>}
            {/* T-63: nach der Lektion zum Packen gleich zur Liste. */}
            {TASCHEN_LEKTIONEN.includes(l.id) && (
              <View style={s.tasche}>
                <TaschenKarte unter="Zur Liste zum Abhaken" />
              </View>
            )}
            {/* T-74: nach der Lektion gleich zu den eigenen Wünschen (blendet sich selbst aus, wo sie nicht passen). */}
            {WUENSCHE_LEKTIONEN.includes(l.id) && (
              <View style={s.tasche}>
                <WuenscheKarte />
              </View>
            )}
            {ereignisse && (
              <>
                {karte != null && <Text style={s.endeText}>Die Wachstumskarte für SSW {karte} liegt jetzt in deinem Album.</Text>}
                {ereignisse.punkte === 0 && <Text style={s.endeText}>{warBereitsFertig ? "Schön, dass du das noch einmal angeschaut hast." : "Gespeichert."}</Text>}
                <View style={s.lohn}>
                  {ereignisse.punkte > 0 && <Text style={s.lohnMarke}>+{ereignisse.punkte} Punkte</Text>}
                  {ereignisse.abzeichen.map((a) => (
                    <Text key={a} style={s.lohnMarke}>
                      Abzeichen: {ABZEICHEN[a].titel}
                    </Text>
                  ))}
                </View>
              </>
            )}
          </View>
        </Seite>
        {karte != null && !l.warnzeichen && <Blaetterregen />}
      </View>
    );
  }

  return (
    <Seite
      kopf={kopf}
      fuss={
        schritt.art === "karte" ? (
          <Fuss>
            <View style={s.fussZeile}>
              {nr > 0 && <Zurueck onPress={zurueck} />}
              <View style={s.voll}>
                <Knopf titel="Weiter" onPress={weiter} />
              </View>
            </View>
          </Fuss>
        ) : antwort == null ? (
          <Fuss>
            <View style={s.fussZeile}>
              <Zurueck onPress={zurueck} />
            </View>
          </Fuss>
        ) : (
          frage && (
            <Animated.View entering={FadeInDown.duration(220)}>
              <Fuss farbe={richtig ? farben.gutFlaeche : farben.entwurfFlaeche}>
                <View accessibilityRole="alert" style={s.antwort}>
                  <View style={s.antwortKopf}>
                    <Text style={[text.abschnitt, s.antwortTitel]}>{rueckmeldung(richtig)}</Text>
                    <Sproessling stufe={trimesterFuer(l.ssw)} laune={richtig ? "froh" : "wach"} groesse={56} />
                  </View>
                  {!richtig && <Text style={text.betont}>{aufloesung(frage)}</Text>}
                  <Text style={s.antwortText}>{frage.erklaerung}</Text>
                </View>
                <View style={s.fussZeile}>
                  <Zurueck onPress={zurueck} grund={farben.flaeche} />
                  <View style={s.voll}>
                    <Knopf titel="Weiter" onPress={weiter} />
                  </View>
                </View>
              </Fuss>
            </Animated.View>
          )
        )
      }
    >
      <View style={s.angaben}>
        <Text style={text.klein}>
          SSW {l.ssw} · {l.thema}
        </Text>
        {l.status === "entwurf" && <EntwurfHinweis text="Entwurf, ungeprüft" />}
      </View>

      {/* S-5: immer oben, damit niemand am Hinweis vorbeitippt (QA Q-16). */}
      {l.warnzeichen && <NotfallHinweis land={p.land} nachGeburt={p.geburt !== null} />}

      {schritt.art === "karte" && (
        <>
          {nr === 0 && (
            <View style={s.auftakt}>
              <Titel>{l.titel}</Titel>
              <Absatz leise>{l.lernziel}</Absatz>
            </View>
          )}
          <Animated.View key={nr} entering={FadeInDown.duration(260)} style={s.blase}>
            <Text style={s.blasenText}>{schritt.text}</Text>
            {!l.warnzeichen && <View style={s.spitze} />}
          </Animated.View>
          {!l.warnzeichen && <Sproessling stufe={trimesterFuer(l.ssw)} groesse={120} />}
        </>
      )}

      {frage && (
        <Animated.View key={nr} entering={FadeInDown.duration(260)} style={s.frage}>
          {frage.typ === "quiz" && (
            <>
              <Titel>{frage.frage}</Titel>
              <Auswahl<string>
                optionen={frage.antworten.map((a, i) => ({ wert: String(i + 1), titel: a }))}
                wert={antwort == null ? null : String(antwort)}
                onWahl={(w) => beantworten(Number(w))}
                loesung={antwort == null ? undefined : String(frage.richtig)}
              />
            </>
          )}
          {frage.typ === "wahrfalsch" && (
            <>
              <Titel>{frage.aussage}</Titel>
              <Auswahl<"wahr" | "falsch">
                optionen={[
                  { wert: "wahr", titel: "Wahr" },
                  { wert: "falsch", titel: "Falsch" },
                ]}
                wert={antwort == null ? null : antwort ? "wahr" : "falsch"}
                onWahl={(w) => beantworten(w === "wahr")}
                loesung={antwort == null ? undefined : frage.wahr ? "wahr" : "falsch"}
              />
            </>
          )}
          {frage.typ === "wischen" && (
            <>
              <Titel>Okay oder besser meiden?</Titel>
              <WischKarte aussage={frage.aussage} gesperrt={antwort != null} loesung={antwort == null ? undefined : frage.okay} onWahl={beantworten} />
            </>
          )}
        </Animated.View>
      )}
    </Seite>
  );
}

function Zurueck({ onPress, grund }: { onPress: () => void; grund?: string }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <View style={[s.zurueck, grund != null && { backgroundColor: grund }]}>
      <SymbolKnopf name="zurueck" titel="Einen Schritt zurück" onPress={onPress} farbe={farben.akzent} />
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  voll: { flex: 1 },
  kopf: { flexDirection: "row", alignItems: "center", gap: abstand.xs, paddingLeft: abstand.s, paddingRight: abstand.xl, minHeight: 52 },
  balken: { flex: 1, height: 12, borderRadius: 6, backgroundColor: farben.rahmen, overflow: "hidden" },
  fuellung: { position: "absolute", left: 0, top: 0, height: 12, borderRadius: 6, backgroundColor: farben.spross },
  fussZeile: { flexDirection: "row", alignItems: "center", gap: abstand.m },
  zurueck: { width: 54, height: 54, borderRadius: 27, backgroundColor: farben.akzentFlaeche, alignItems: "center", justifyContent: "center" },
  angaben: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: abstand.s },
  auftakt: { gap: abstand.xs },
  blase: { backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", padding: 22 },
  blasenText: { fontFamily: schrift.text, fontSize: 20, lineHeight: 30, color: farben.text },
  spitze: { position: "absolute", bottom: -9, left: 52, width: 20, height: 20, backgroundColor: farben.flaeche, transform: [{ rotate: "45deg" }], borderRadius: 4 },
  frage: { gap: abstand.xl },
  antwort: { gap: abstand.xs, paddingTop: abstand.s },
  antwortKopf: { flexDirection: "row", alignItems: "center", gap: abstand.m, minHeight: 56 },
  antwortTitel: { flex: 1 },
  antwortText: { ...text.normal, fontSize: 16, lineHeight: 23 },
  ende: { flex: 1, alignItems: "center", justifyContent: "center", gap: abstand.l },
  tasche: { alignSelf: "stretch" },
  jubel: { borderRadius: radius.voll, backgroundColor: farben.akzentFlaeche, alignItems: "center", justifyContent: "center" },
  neueKarte: { alignItems: "center", borderRadius: radius.l, borderCurve: "continuous", paddingVertical: abstand.xl, paddingHorizontal: abstand.xxl, boxShadow: "0 12px 32px " + farben.schatten },
  neueKarteName: { ...text.abschnitt, textAlign: "center" },
  endeText: { ...text.normal, textAlign: "center" },
  lohn: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: abstand.s },
  lohnMarke: { fontFamily: schrift.titel, fontSize: 16, lineHeight: 21, color: farben.tinte, backgroundColor: farben.sonne, borderRadius: radius.m, overflow: "hidden", paddingVertical: 7, paddingHorizontal: 14 },
}));
