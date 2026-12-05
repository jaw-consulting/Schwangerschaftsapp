import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { inhalte, lektion as findeLektion, wochenpaket } from "../../inhalte";
import { heute } from "../../logik/datum";
import { ABZEICHEN, Ereignisse, istAbgeschlossen } from "../../logik/fortschritt";
import { Antwort, istRichtig, richtigeAntwortText, rueckmeldung, schritte } from "../../logik/lektion";
import { standAm } from "../../logik/schwangerschaft";
import { Absatz, Auswahl, EntwurfHinweis, Karte, Knopf, Seite } from "../../ui/bausteine";
import { farben } from "../../ui/farben";
import { NotfallHinweis } from "../../ui/NotfallHinweis";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { WischKarte } from "../../ui/WischKarte";

export default function LektionSeite() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profil, fortschritt } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const l = findeLektion(inhalte, id);
  const woche = standAm(profil.termin, heute()).woche;
  if (!l) {
    return (
      <Seite>
        <Absatz>Diese Lektion gibt es nicht mehr.</Absatz>
      </Seite>
    );
  }
  if (l.ssw > woche) {
    return (
      <Seite>
        <Absatz>Diese Lektion passt zu SSW {l.ssw} und öffnet sich, wenn du so weit bist.</Absatz>
      </Seite>
    );
  }
  return <Ablauf key={l.id} lektionId={l.id} start={fortschritt.angefangen[l.id] ?? 0} />;
}

function Ablauf({ lektionId, start }: { lektionId: string; start: number }) {
  const { profil, fortschritt, lektionSchritt, lektionAbschliessen } = useProfil();
  const router = useRouter();
  const l = findeLektion(inhalte, lektionId)!;
  const p = profil!;
  const liste = schritte(l);
  const [nr, setNr] = useState(Math.min(start, liste.length - 1));
  const [antwort, setAntwort] = useState<Antwort | null>(null);
  const [ereignisse, setEreignisse] = useState<Ereignisse | null>(null);
  const [warBereitsFertig] = useState(() => istAbgeschlossen(fortschritt, l.id));
  const abgeschlossen = useRef(false);
  const paket = wochenpaket(inhalte, l.ssw, p.land, p.rolle);
  const schritt = liste[nr];

  useEffect(() => {
    if (schritt.art !== "ende" || abgeschlossen.current) return;
    abgeschlossen.current = true;
    lektionAbschliessen(l, paket)
      .then(setEreignisse)
      .catch(() => setEreignisse({ punkte: 0, karte: null, abzeichen: [] }));
  }, [schritt.art, l, paket, lektionAbschliessen]);

  const weiter = () => {
    const neu = nr + 1;
    setNr(neu);
    setAntwort(null);
    if (liste[neu].art !== "ende") lektionSchritt(l.id, neu);
  };

  const naechste = paket.find((x) => x.id !== l.id && !istAbgeschlossen(fortschritt, x.id));
  const anteil = nr / (liste.length - 1);

  return (
    <Seite>
      <Stack.Screen options={{ title: l.titel, headerBackTitle: "Schliessen" }} />
      <View style={s.balken} accessibilityLabel={`Schritt ${nr + 1} von ${liste.length}`}>
        <View style={[s.fuellung, { width: `${Math.round(anteil * 100)}%` }]} />
      </View>
      {l.status === "entwurf" && <EntwurfHinweis text="Entwurf, ungeprüft" />}
      {l.warnzeichen && <NotfallHinweis land={p.land} />}

      {schritt.art === "karte" && (
        <>
          {nr === 0 && <Text style={s.lernziel}>{l.lernziel}</Text>}
          <Karte>
            <Text style={s.kartenText}>{schritt.text}</Text>
          </Karte>
          <Knopf titel="Weiter" onPress={weiter} />
        </>
      )}

      {schritt.art === "frage" && (
        <>
          {schritt.frage.typ === "quiz" && (
            <>
              <Text style={s.frage}>{schritt.frage.frage}</Text>
              <Auswahl<string>
                optionen={schritt.frage.antworten.map((a, i) => ({ wert: String(i + 1), titel: a }))}
                wert={antwort == null ? null : String(antwort)}
                onWahl={(w) => antwort == null && setAntwort(Number(w))}
              />
            </>
          )}
          {schritt.frage.typ === "wahrfalsch" && (
            <>
              <Text style={s.frage}>{schritt.frage.aussage}</Text>
              <Auswahl<"wahr" | "falsch">
                optionen={[
                  { wert: "wahr", titel: "Wahr" },
                  { wert: "falsch", titel: "Falsch" },
                ]}
                wert={antwort == null ? null : antwort ? "wahr" : "falsch"}
                onWahl={(w) => antwort == null && setAntwort(w === "wahr")}
              />
            </>
          )}
          {schritt.frage.typ === "wischen" && (
            <>
              <Text style={s.frage}>Okay oder besser meiden?</Text>
              <WischKarte aussage={schritt.frage.aussage} gesperrt={antwort != null} onWahl={(okay) => antwort == null && setAntwort(okay)} />
            </>
          )}

          {antwort != null && (
            <View style={[s.antwort, istRichtig(schritt.frage, antwort) ? s.richtig : s.danebenBox]} accessibilityRole="alert">
              <Text style={s.antwortTitel}>{rueckmeldung(istRichtig(schritt.frage, antwort))}</Text>
              {!istRichtig(schritt.frage, antwort) && <Text style={s.antwortText}>Richtig ist: {richtigeAntwortText(schritt.frage)}.</Text>}
              <Text style={s.antwortText}>{schritt.frage.erklaerung}</Text>
            </View>
          )}
          {antwort != null && <Knopf titel="Weiter" onPress={weiter} />}
        </>
      )}

      {schritt.art === "ende" && (
        <>
          <Text style={s.geschafft}>Geschafft!</Text>
          {ereignisse && (
            <Karte>
              {ereignisse.punkte > 0 ? (
                <Text style={s.kartenText}>+{ereignisse.punkte} Punkte</Text>
              ) : (
                <Text style={s.kartenText}>{warBereitsFertig ? "Schön, dass du das noch einmal angeschaut hast." : "Gespeichert."}</Text>
              )}
              {ereignisse.karte != null && <Text style={s.kartenText}>Neue Wachstumskarte für SSW {ereignisse.karte} in deinem Album.</Text>}
              {ereignisse.abzeichen.map((a) => (
                <Text key={a} style={s.kartenText}>
                  Abzeichen: {ABZEICHEN[a].titel}
                </Text>
              ))}
            </Karte>
          )}
          {naechste && <Knopf titel="Nächste Lektion" onPress={() => router.replace(`/lektion/${naechste.id}`)} />}
          <Knopf titel="Zum Lernpfad" art={naechste ? "neben" : "haupt"} onPress={() => router.replace("/pfad")} />
        </>
      )}
    </Seite>
  );
}

const s = StyleSheet.create({
  balken: { height: 8, borderRadius: 4, backgroundColor: farben.rahmen, overflow: "hidden" },
  fuellung: { height: 8, backgroundColor: farben.akzent },
  lernziel: { fontSize: 15, color: farben.textLeise, fontStyle: "italic" },
  kartenText: { fontSize: 17, lineHeight: 25, color: farben.text },
  frage: { fontSize: 20, fontWeight: "700", color: farben.text },
  antwort: { borderRadius: 14, padding: 14, gap: 6 },
  richtig: { backgroundColor: "#EAF4EC" },
  danebenBox: { backgroundColor: farben.entwurfFlaeche },
  antwortTitel: { fontSize: 16, fontWeight: "700", color: farben.text },
  antwortText: { fontSize: 15, lineHeight: 21, color: farben.text },
  geschafft: { fontSize: 28, fontWeight: "700", color: farben.text, textAlign: "center", marginTop: 12 },
});
