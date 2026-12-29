import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { DarfIch, DarfIchKategorie, inhalte, Kurzantwort, WasHilft } from "../../inhalte";
import { lektionenSuchen } from "../../logik/lektionssuche";
import { haeufigGefragt, kurzfrage, warnung, sichererTreffer, suchen, vorschlaege, wasHilftSuchen } from "../../logik/suche";
import { Absatz, EntwurfHinweis, KeinErsatzHinweis, Knopf, Seite, SymbolKnopf, Titel, Zwischentitel } from "../../ui/bausteine";
import { Symbolname, Zeichen } from "../../ui/Bild";
import { AufFragenliste } from "../../ui/AufFragenliste";
import { GefuehlHinweis } from "../../ui/GefuehlHinweis";
import { LektionsTrefferListe, useSuchbareLektionen } from "../../ui/LektionsTreffer";
import { KrisenHinweis } from "../../ui/KrisenHinweis";
import { NotfallHinweis } from "../../ui/NotfallHinweis";
import { Farben } from "../../ui/farben";
import { abstand, radius, schrift } from "../../ui/stil";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { stile, useThema } from "../../ui/thema";

/** Text und Zeichen sagen dasselbe wie die Farbe, damit die Antwort auch ohne Farbsehen klar ist. */
const antworten = (farben: Farben): Record<Kurzantwort, { text: string; zeichen: Symbolname; farbe: string; flaeche: string }> => ({
  ja: { text: "Ja", zeichen: "haken", farbe: farben.gut, flaeche: farben.gutFlaeche },
  vorsicht: { text: "Mit Vorsicht", zeichen: "achtung", farbe: farben.entwurf, flaeche: farben.entwurfFlaeche },
  nein: { text: "Besser meiden", zeichen: "kreuz", farbe: farben.notfall, flaeche: farben.notfallFlaeche },
});

/** "beschwerden" zeigt die Karten "Was hilft bei ...?" (F-14). */
type Filter = DarfIchKategorie | "beschwerden";

const KATEGORIEN: { wert: Filter | null; titel: string }[] = [
  { wert: null, titel: "Alle" },
  { wert: "beschwerden", titel: "Beschwerden" },
  { wert: "essen", titel: "Essen" },
  { wert: "bewegung", titel: "Bewegung" },
  { wert: "alltag", titel: "Alltag" },
  { wert: "medikament", titel: "Medikamente" },
];

/** Bis zu so vielen Treffern steht die Antwort sofort da, ohne weiteren Tipp. */
const SOFORT_OFFEN = 3;

/** F-05: Nachschlagen "Darf ich ...?" (Lebensmittel, Bewegung, Alltag, Medikamente mit "frag nach"). */
export default function Suche() {
  const { farben } = useThema();
  const s = useStile();
  const router = useRouter();
  const { profil } = useProfil();
  const { q, n } = useLocalSearchParams<{ q?: string; n?: string }>();
  const [text, setText] = useState(typeof q === "string" ? q : "");
  const [fokus, setFokus] = useState(false);
  const [kategorie, setKategorie] = useState<Filter | null>(null);
  /** Von Hand auf- oder zugeklappt, sonst gilt SOFORT_OFFEN. */
  const [geklappt, setGeklappt] = useState<Record<string, boolean>>({});
  // T-59: Die "Frage des Tages" öffnet die Suche mit dieser Frage, auch wenn der Tab schon offen war (n ändert sich je Tipp).
  const [uebernommen, setUebernommen] = useState(n);
  if (n !== uebernommen) {
    setUebernommen(n);
    if (typeof q === "string" && q) {
      setText(q);
      setGeklappt({});
    }
  }
  const suchbar = useSuchbareLektionen();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const sucht = text.trim().length > 1;
  const gefunden = suchen(inhalte.darfIch(), text, profil.land);
  // Eine Suche geht immer über alle Bereiche, sonst fehlt eine Antwort, die es gibt.
  const treffer = kategorie === "beschwerden" && !sucht ? [] : sucht || !kategorie ? gefunden : gefunden.filter((e) => e.kategorie === kategorie);
  // F-14: dieselbe Suche findet auch die Karten "Was hilft bei ...?"; gespeichert wird keine Suche (S-9, D-1).
  const hilfe = sucht || kategorie === "beschwerden" ? wasHilftSuchen(inhalte.wasHilft(), text, profil.land) : [];
  const haeufig = sucht || kategorie ? [] : haeufigGefragt(gefunden);
  // Testkunden T-2: nur sichere Treffer klappen von selbst auf, "reis" öffnet nicht "Reisen".
  const vonSelbstOffen = (e: DarfIch) => sucht && treffer.length <= SOFORT_OFFEN && sichererTreffer(e, text);
  // T-1/T-3: Tippfehler und Wörter aus der Erklärung nur als "Meintest du …?", immer zugeklappt.
  const vielleicht = sucht && treffer.length === 0 && hilfe.length === 0 ? vorschlaege(inhalte.darfIch(), text, profil.land) : [];
  const warnart = sucht ? warnung(text) : null;
  // Wunsch Testkundschaft: dieselbe Suche findet auch Lektionen bis zu dieser Woche. Bei einer Krise steht nur der Hinweis da.
  const lektionen = sucht && warnart !== "krise" ? lektionenSuchen(suchbar.offen, text) : [];
  const eingeben = (t: string) => {
    setText(t);
    setGeklappt({});
  };

  // Der Vorsatz hält die Auswahl und die ganze Liste beim Aufklappen getrennt.
  const liste = (eintraege: DarfIch[], vorsatz = "") => (
    <View style={s.liste}>
      {eintraege.map((e) => {
        const k = vorsatz + e.id;
        const offen = geklappt[k] ?? (vorsatz === "" && vonSelbstOffen(e));
        return <Eintrag key={k} e={e} offen={offen} mitFrage={warnart !== "notfall" && warnart !== "krise"} onPress={() => setGeklappt({ ...geklappt, [k]: !offen })} />;
      })}
    </View>
  );

  const LEKTIONEN_KURZ = 3;
  const lektionsAbschnitt = (
    <>
      <Zwischentitel>In deinen Lektionen</Zwischentitel>
      <LektionsTrefferListe treffer={lektionen.slice(0, LEKTIONEN_KURZ)} />
      {lektionen.length > LEKTIONEN_KURZ && (
        <Knopf titel={`Alle ${lektionen.length} Lektionen zeigen`} art="neben" onPress={() => router.push({ pathname: "/lektionen-suche", params: { q: text } })} />
      )}
    </>
  );

  return (
    <Seite
      // Beim Wechsel des Filters beginnt die Liste wieder oben.
      key={kategorie ?? "alle"}
      inTabs
      kopf={
        <View style={s.oben}>
          <View style={s.rand}>
            <Titel>Darf ich …?</Titel>
            <View style={[s.suchfeld, fokus && s.suchfeldFokus]}>
              <Zeichen name="lupe" farbe={farben.textLeise} />
              <TextInput
                value={text}
                onChangeText={eingeben}
                onFocus={() => setFokus(true)}
                onBlur={() => setFokus(false)}
                placeholder="Sushi, Kaffee, Sodbrennen"
                placeholderTextColor={farben.textLeise}
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel="Suche: Darf ich …?"
                style={s.feld}
              />
              {text !== "" && <SymbolKnopf name="kreuz" titel="Suche leeren" farbe={farben.textLeise} onPress={() => eingeben("")} />}
            </View>
          </View>
          {!sucht && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.filter}>
              {KATEGORIEN.map((k) => {
                const aktiv = k.wert === kategorie;
                return (
                  <Pressable
                    key={k.titel}
                    accessibilityRole="button"
                    accessibilityState={{ selected: aktiv }}
                    onPress={() => setKategorie(k.wert)}
                    style={({ pressed }) => [s.filterKnopf, aktiv && s.filterAktiv, pressed && s.gedrueckt]}
                  >
                    <Text style={[s.filterText, aktiv && s.filterTextAktiv]}>{k.titel}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      }
    >
      {/* T-19: Bei Suchwörtern zu Warnzeichen steht zuerst der Notfall-Hinweis, nie nur "kein Eintrag". */}
      {warnart === "krise" && <KrisenHinweis land={profil.land} />}
      {warnart === "notfall" && <NotfallHinweis land={profil.land} />}
      {warnart === "gefuehl" && <GefuehlHinweis land={profil.land} />}
      {hilfe.length > 0 && (
        <>
          <Zwischentitel>Was hilft bei …?</Zwischentitel>
          {/* Solange alle Karten Entwurf sind, genügt ein Hinweis über der Liste; auf der Karte steht er auch. */}
          {hilfe.every((k) => k.status === "entwurf") && <EntwurfHinweis />}
          <View style={s.liste}>
            {hilfe.map((k) => (
              <HilfeEintrag key={k.id} k={k} einzeln={!hilfe.every((x) => x.status === "entwurf")} onPress={() => router.push({ pathname: "/hilfe/[id]", params: { id: k.id } })} />
            ))}
          </View>
          {treffer.length > 0 && <Zwischentitel>Darf ich …?</Zwischentitel>}
        </>
      )}
      {kategorie === "beschwerden" && !sucht ? null : treffer.length === 0 && hilfe.length === 0 ? (
        <>
          {vielleicht.length > 0 && (
            <>
              <Zwischentitel>Meintest du …?</Zwischentitel>
              {liste(vielleicht, "vielleicht-")}
            </>
          )}
          {/* T-26: Unter einem Notfall- oder Krisenhinweis kein "kein Eintrag". */}
          {lektionen.length > 0 && lektionsAbschnitt}
          {!warnart && <Absatz>
            {/* Testkunden: Der Satz ohne Treffer soll nie beruhigen. Text: Entwurf. */}
            {lektionen.length > 0 ? "In „Darf ich …?“ gibt es dazu keinen Eintrag." : vielleicht.length > 0 ? "Genau dazu haben wir keinen Eintrag." : "Dazu haben wir keinen Eintrag."} Das heisst nicht, dass es harmlos ist. Wenn du Beschwerden hast oder unsicher bist, ruf deine Ärztin, deinen Arzt oder deine Hebamme an.
          </Absatz>}
          {warnart !== "krise" && (
            <>
              {/* T-53: bei Gefühlen kein roter Notfall-Knopf, der Hinweis oben ist ruhig. */}
              {warnart !== "gefuehl" && <Knopf titel="Warnzeichen & Notfall" art="gefahr" symbol="telefon" onPress={() => router.push("/notfall")} />}
              <Knopf titel="Alle Einträge ansehen" art="neben" onPress={() => eingeben("")} />
            </>
          )}
        </>
      ) : treffer.length === 0 ? null : (
        <>
          {haeufig.length > 0 && (
            <>
              <Zwischentitel>Häufig gefragt</Zwischentitel>
              {liste(haeufig, "haeufig-")}
              <Pressable
                accessibilityRole="button"
                onPress={() => setKategorie("beschwerden")}
                style={({ pressed }) => [s.eintrag, s.zeile, pressed && s.gedrueckt]}
              >
                <View style={s.hilfeText}>
                  <Text style={[s.frage, s.frageInSpalte]}>Was hilft bei …?</Text>
                  <Text style={s.leise}>Übelkeit, Sodbrennen, Rückenschmerzen und mehr</Text>
                </View>
                <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
              </Pressable>
              <Zwischentitel>Alle von A bis Z</Zwischentitel>
            </>
          )}
          {liste(treffer)}
        </>
      )}
      {(treffer.length > 0 || hilfe.length > 0) && lektionen.length > 0 && lektionsAbschnitt}
      <KeinErsatzHinweis />
    </Seite>
  );
}

function HilfeEintrag({ k, onPress, einzeln }: { k: WasHilft; onPress: () => void; einzeln: boolean }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Was hilft bei ${k.beschwerde}?`} onPress={onPress} style={({ pressed }) => [s.eintrag, s.zeile, pressed && s.gedrueckt]}>
      <Text style={[s.frage, s.zeileText]}>{k.beschwerde}</Text>
      {einzeln && k.status === "entwurf" && <Text style={s.entwurf}>Entwurf</Text>}
      <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
    </Pressable>
  );
}

function Eintrag({ e, offen, onPress, mitFrage }: { e: DarfIch; offen: boolean; onPress: () => void; mitFrage: boolean }) {
  const { farben } = useThema();
  const s = useStile();
  const a = antworten(farben)[e.kurzantwort];
  return (
    <View style={s.eintrag}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${e.frage} ${a.text}`}
        accessibilityState={{ expanded: offen }}
        style={({ pressed }) => [s.kopf, pressed && s.gedrueckt]}
      >
        <Text style={s.frage}>{kurzfrage(e.frage)}</Text>
        <View style={[s.marke, { backgroundColor: a.flaeche }]}>
          <Zeichen name={a.zeichen} farbe={a.farbe} groesse={15} stark />
          <Text style={[s.markeText, { color: a.farbe }]}>{a.text}</Text>
        </View>
      </Pressable>
      {offen && (
        <View style={s.antwort}>
          <Absatz>{e.erklaerung}</Absatz>
          {e.kategorie === "medikament" && <Text style={s.medikament}>Frag deine Ärztin, Hebamme oder Apotheke, bevor du ein Medikament nimmst.</Text>}
          {/* T-56: bei "Mit Vorsicht" und Medikamenten die Frage gleich für den Termin merken. */}
          {mitFrage && (e.kurzantwort === "vorsicht" || e.kategorie === "medikament") && <AufFragenliste frage={e.frage} />}
          {e.status === "entwurf" ? <EntwurfHinweis /> : <Text style={s.leise}>Geprüft von {e.geprueftVon} am {e.geprueftAm}</Text>}
        </View>
      )}
    </View>
  );
}

const useStile = stile(({ farben, text: textstil }) => ({
  oben: { paddingBottom: abstand.s, gap: abstand.m, paddingTop: 13 },
  rand: { paddingHorizontal: abstand.xl, gap: abstand.s },
  suchfeld: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.s,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.voll,
    paddingLeft: abstand.l,
    paddingRight: abstand.xs,
    backgroundColor: farben.flaeche,
  },
  suchfeldFokus: { borderColor: farben.akzent },
  // Den Fokus zeigt der Rahmen des ganzen Suchfelds.
  feld: { flex: 1, minWidth: 0, minHeight: 50, fontFamily: schrift.text, fontSize: 17, color: farben.text, outlineStyle: "solid", outlineWidth: 0 },
  filter: { gap: abstand.s, paddingHorizontal: abstand.xl },
  filterKnopf: { minHeight: 44, justifyContent: "center", paddingHorizontal: 15, borderRadius: radius.voll, backgroundColor: farben.akzentFlaeche },
  filterAktiv: { backgroundColor: farben.akzent },
  filterText: { ...textstil.kleinBetont, fontSize: 15, color: farben.akzent },
  filterTextAktiv: { color: farben.akzentText },
  liste: { gap: 10 },
  eintrag: { backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous" },
  gedrueckt: { opacity: 0.65 },
  // Reicht der Platz nicht (kleines Handy, grosse Schrift), rutscht die Antwort unter die Frage.
  kopf: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10, padding: abstand.l },
  frage: { ...textstil.betont, flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  // In einer Spalte würde flexBasis zur Höhe (Lücke unter dem Titel, Hinweis Verkauf 23.12.).
  frageInSpalte: { flexGrow: 0, flexBasis: "auto" },
  marke: { flexDirection: "row", alignItems: "center", gap: 5, paddingLeft: 8, paddingRight: 11, paddingVertical: 4, borderRadius: 14 },
  markeText: { fontFamily: schrift.textFett, fontSize: 14, lineHeight: 19 },
  antwort: { gap: abstand.m, paddingHorizontal: abstand.l, paddingBottom: abstand.l },
  medikament: textstil.betont,
  leise: textstil.klein,
  zeile: { flexDirection: "row", alignItems: "center", gap: 10, padding: abstand.l },
  zeileText: { flexBasis: "auto", flex: 1 },
  hilfeText: { flex: 1, minWidth: 0, gap: 2 },
  entwurf: { ...textstil.kleinBetont, color: farben.entwurf, backgroundColor: farben.entwurfFlaeche, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: "hidden" },
}));
