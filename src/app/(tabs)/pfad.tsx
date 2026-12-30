import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, Lektion, wocheninhalt, wochenpaket } from "../../inhalte";
import { Fortschritt, istAbgeschlossen } from "../../logik/fortschritt";
import { paketDauerText, paketVorschau } from "../../logik/lektion";
import { anzeigewoche, LETZTE_ANZEIGEWOCHE, standAm } from "../../logik/schwangerschaft";
import { Absatz, Knopf, Seite, SymbolKnopf, Titel, Zeilenkarte, Zwischentitel } from "../../ui/bausteine";
import { Fruchtbild, Zeichen } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { abstand, radius, schrift } from "../../ui/stil";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { stile, useThema } from "../../ui/thema";

const VORSCHAU_WOCHEN = 2;
const KREIS = 64;
/** Seitlicher Versatz der Stationen: Der Weg schlängelt sich. */
const BOGEN = [0, 30, 44, 30, 0, 18];

/** F-03 / A-2 / A-3: Wochenpakete als Pfad. Aktuelle Woche offen, künftige gesperrt, frühere freiwillig. */
export default function Pfad() {
  const { farben, text } = useThema();
  const s = useStile();
  const { profil, fortschritt, heuteDatum } = useProfil();
  const router = useRouter();
  const [frueherOffen, setFrueherOffen] = useState(false);
  // Von den früheren Wochen ist höchstens eine aufgeklappt, sonst wird die Seite sehr lang.
  const [offeneWoche, setOffeneWoche] = useState<number | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  // Nach der Geburt bleiben alle Lektionen offen (S-2, dev-fragen F18.3).
  const nachGeburt = profil.geburt !== null;
  const woche = nachGeburt ? LETZTE_ANZEIGEWOCHE : anzeigewoche(standAm(profil.termin, heuteDatum));
  const paket = (w: number) => wochenpaket(inhalte, w, profil.land, profil.rolle);
  const frueher: number[] = [];
  for (let w = woche - 1; w >= ERSTE_WOCHE; w--) if (paket(w).length) frueher.push(w);
  const kommend = Array.from({ length: VORSCHAU_WOCHEN }, (_, i) => woche + i + 1).filter((w) => w <= LETZTE_ANZEIGEWOCHE);
  const vergleich = (w: number) => wocheninhalt(inhalte, w, profil.land).vergleich;
  const gemacht = (w: number) => paket(w).filter((l) => istAbgeschlossen(fortschritt, l.id)).length;
  const gemachtText = (w: number) => `${gemacht(w)} von ${paket(w).length} gemacht`;
  const oeffnen = (id: string) => router.push(`/lektion/${id}`);

  return (
    <Seite
      inTabs
      kopf={
        <View style={[s.kopf, s.kopfZeile]}>
          <Titel>Lernpfad</Titel>
          {/* Wunsch Testkundschaft: Themen aus früheren Wochen wiederfinden. */}
          <SymbolKnopf name="lupe" titel="In Lektionen suchen" farbe={farben.akzent} onPress={() => router.push("/lektionen-suche")} />
        </View>
      }
    >
      <View>
        <Zwischentitel>{nachGeburt ? `SSW ${woche}` : `SSW ${woche} · diese Woche`}</Zwischentitel>
        {paket(woche).length > 0 && <Text style={text.klein}>{gemacht(woche) > 0 ? gemachtText(woche) : paketDauerText(paket(woche))}</Text>}
      </View>
      {paket(woche).length ? (
        <Weg woche={woche} vergleich={vergleich(woche)} lektionen={paket(woche)} fortschritt={fortschritt} onOeffnen={oeffnen} fuehrt />
      ) : (
        <Absatz leise>Für diese Woche entstehen die Lektionen gerade.</Absatz>
      )}

      {kommend.map((w) => (
        <View key={w} style={s.gesperrt} accessible accessibilityLabel={`SSW ${w}, öffnet sich, wenn du so weit bist. ${paketVorschau(paket(w))}`}>
          <View style={[s.vorschau, s.blass, { backgroundColor: farben.felder[wochenbild(w).feld] }]}>
            <Fruchtbild woche={w} groesse={48} />
          </View>
          <View style={s.voll}>
            <Text style={text.betont}>SSW {w}</Text>
            {/* Zeigt, worauf man sich freuen kann (Testkunden: vorher sehen, was in den nächsten Wochen steckt). */}
            <Text style={text.klein}>{paketVorschau(paket(w)) || "Öffnet sich, wenn du so weit bist"}</Text>
          </View>
          <Zeichen name="schloss" farbe={farben.textLeise} />
        </View>
      ))}

      {/* Wunsch Testkundschaft (Lea): alle Themen des Kurses auf einen Blick. */}
      {!nachGeburt && <Zeilenkarte titel="Das steckt in Kugelzeit" unter="Alle Themen bis zur Geburt ansehen" onPress={() => router.push("/kurs")} />}

      {frueher.length > 0 && (
        <>
          <Knopf titel={frueherOffen ? "Frühere Wochen ausblenden" : "Frühere Wochen ansehen"} art="neben" onPress={() => setFrueherOffen(!frueherOffen)} />
          {frueherOffen && (
            <>
              <Absatz leise>Ganz freiwillig, wenn dich ein Thema interessiert.</Absatz>
              {frueher.map((w) => {
                const lektionen = paket(w);
                const offen = offeneWoche === w;
                return (
                  <View key={w} style={s.woche}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ expanded: offen }}
                      onPress={() => setOffeneWoche(offen ? null : w)}
                      style={({ pressed }) => [s.frueher, pressed && s.gedrueckt]}
                    >
                      <View style={[s.vorschau, { backgroundColor: farben.felder[wochenbild(w).feld] }]}>
                        <Fruchtbild woche={w} groesse={48} />
                      </View>
                      <View style={s.voll}>
                        <Text style={text.betont}>SSW {w}</Text>
                        <Text style={text.klein}>{gemacht(w) > 0 ? gemachtText(w) : paketVorschau(lektionen) || paketDauerText(lektionen)}</Text>
                      </View>
                      <View style={offen ? s.pfeilOffen : s.pfeil}>
                        <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
                      </View>
                    </Pressable>
                    {offen && <Weg woche={w} vergleich={vergleich(w)} lektionen={lektionen} fortschritt={fortschritt} onOeffnen={oeffnen} />}
                  </View>
                );
              })}
            </>
          )}
        </>
      )}
    </Seite>
  );
}

/** Stationen eines Wochenpakets; am Ende wartet die Wachstumskarte. `fuehrt` hebt die nächste Lektion hervor. */
function Weg({
  woche,
  vergleich,
  lektionen,
  fortschritt,
  onOeffnen,
  fuehrt,
}: {
  woche: number;
  vergleich: string;
  lektionen: Lektion[];
  fortschritt: Fortschritt;
  onOeffnen: (id: string) => void;
  fuehrt?: boolean;
}) {
  const { farben, text } = useThema();
  const s = useStile();
  const naechste = fuehrt ? lektionen.find((l) => !istAbgeschlossen(fortschritt, l.id))?.id : undefined;
  const hatKarte = fortschritt.karten.includes(woche);
  const versatz = (i: number) => BOGEN[i % BOGEN.length];

  return (
    <View>
      {lektionen.map((l, i) => {
        const fertig = istAbgeschlossen(fortschritt, l.id);
        const angefangen = !fertig && l.id in fortschritt.angefangen;
        const dran = l.id === naechste;
        return (
          <View key={l.id}>
            <Pressable
              onPress={() => onOeffnen(l.id)}
              accessibilityRole="button"
              accessibilityLabel={`${l.titel}, ${l.thema}${fertig ? ", gemacht" : angefangen ? ", angefangen" : ""}`}
              style={({ pressed }) => [s.station, { paddingLeft: versatz(i) }, pressed && s.gedrueckt]}
            >
              <View style={[s.hof, dran && s.hofDran]}>
                <View style={[s.kreis, fertig && s.kreisFertig, dran && s.kreisDran]}>
                  {fertig ? <Zeichen name="haken" farbe={farben.tinte} groesse={28} stark /> : <Text style={[s.zahl, dran && s.zahlDran]}>{i + 1}</Text>}
                </View>
              </View>
              <View style={s.voll}>
                <Text style={text.betont}>{l.titel}</Text>
                <Text style={text.klein}>
                  {l.thema}
                  {angefangen ? " · weitermachen" : ""}
                </Text>
              </View>
            </Pressable>
            <Spur von={versatz(i)} nach={i === lektionen.length - 1 ? 0 : versatz(i + 1)} />
          </View>
        );
      })}
      <View style={[s.ziel, { backgroundColor: hatKarte ? farben.felder[wochenbild(woche).feld] : farben.akzentFlaeche }]} accessible>
        <Fruchtbild woche={woche} groesse={64} />
        <View style={s.voll}>
          <Text style={text.betont}>{hatKarte ? "In deinem Album" : "Deine Wachstumskarte"}</Text>
          <Text style={s.zielText}>{hatKarte ? vergleich : "Kommt ins Album, sobald das Paket fertig ist"}</Text>
        </View>
      </View>
    </View>
  );
}

/** Gepunktete Spur zwischen zwei Stationen. */
function Spur({ von, nach }: { von: number; nach: number }) {
  const s = useStile();
  return (
    <View style={s.spur}>
      {[0.25, 0.5, 0.75].map((t) => (
        <View key={t} style={[s.spurPunkt, { marginLeft: MITTE + von + (nach - von) * t }]} />
      ))}
    </View>
  );
}

const HOF = KREIS + 12;
const MITTE = HOF / 2 - 3;

const useStile = stile(({ farben, text }) => ({
  kopf: { paddingHorizontal: abstand.xl, minHeight: 60, justifyContent: "center" },
  kopfZeile: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: abstand.s },
  voll: { flex: 1 },
  woche: { gap: abstand.m },
  gedrueckt: { opacity: 0.65 },
  station: { flexDirection: "row", alignItems: "center", gap: abstand.m },
  hof: { width: HOF, height: HOF, borderRadius: HOF / 2, alignItems: "center", justifyContent: "center" },
  hofDran: { backgroundColor: farben.wegDran },
  kreis: { width: KREIS, height: KREIS, borderRadius: KREIS / 2, backgroundColor: farben.flaeche, borderWidth: 2, borderColor: farben.rahmen, alignItems: "center", justifyContent: "center" },
  kreisFertig: { backgroundColor: farben.spross, borderColor: farben.spross },
  kreisDran: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  zahl: { fontFamily: schrift.titel, fontSize: 24, lineHeight: 30, color: farben.textLeise },
  zahlDran: { color: farben.akzentText },
  spur: { height: 28, justifyContent: "space-evenly" },
  spurPunkt: { width: 6, height: 6, borderRadius: 3, backgroundColor: farben.wegPunkt },
  ziel: { flexDirection: "row", alignItems: "center", gap: abstand.m, borderRadius: radius.l, borderCurve: "continuous", padding: abstand.m },
  zielText: { ...text.klein, color: farben.text },
  gesperrt: { flexDirection: "row", alignItems: "center", gap: abstand.m, paddingRight: abstand.m },
  frueher: { flexDirection: "row", alignItems: "center", gap: abstand.m, paddingRight: abstand.m },
  pfeil: { transform: [{ rotate: "90deg" }] },
  pfeilOffen: { transform: [{ rotate: "270deg" }] },
  vorschau: { width: HOF, height: 64, borderRadius: radius.m, borderCurve: "continuous", alignItems: "center", justifyContent: "center" },
  blass: { opacity: 0.55 },
}));
