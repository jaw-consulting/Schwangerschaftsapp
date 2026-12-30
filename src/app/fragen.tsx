import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ANTWORT_MAX, Arztfrage, FRAGE_MAX, fragenSortiert, MAX_FRAGEN } from "../logik/arztfragen";
import { Absatz, Knopf, Seite, Zwischentitel } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { abstand, radius, schrift } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg } from "../ui/umleitung";

const fehlgeschlagen = () => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");

/**
 * F-16: Fragen für den nächsten Termin bei Ärztin, Arzt oder Hebamme. Notieren, im Termin abhaken.
 * Nur auf diesem Gerät. Bleibt auch nach einem Verlust erreichbar (Nachkontrolle), aber ohne Aufforderung.
 */
export default function Fragen() {
  const s = useStile();
  const { farben } = useThema();
  const { profil, fragen, frageHinzufuegen, frageAbhaken, frageLoeschen, frageAntworten } = useProfil();
  const [neu, setNeu] = useState("");
  const [loeschFrage, setLoeschFrage] = useState<number | null>(null);
  /** Wunsch Testkundschaft: Antwort aus dem Termin notieren. Nur eine Frage zugleich in Bearbeitung. */
  const [antwort, setAntwort] = useState<{ platz: number; text: string } | null>(null);

  // Hinweis Gestaltung: Wer tippt und zurückgeht, verliert nichts. Text und Antwort werden beim Verlassen still gesichert.
  const stand = useRef({ neu, frageHinzufuegen, antwort, frageAntworten });
  useEffect(() => {
    stand.current = { neu, frageHinzufuegen, antwort, frageAntworten };
  });
  useEffect(
    () => () => {
      const z = stand.current;
      if (z.neu.trim()) z.frageHinzufuegen(z.neu).catch(() => {});
      if (z.antwort) z.frageAntworten(z.antwort.platz, z.antwort.text).catch(() => {});
    },
    [],
  );
  if (!profil) return <ZumEinstieg />;
  const { offen, erledigt } = fragenSortiert(fragen);
  const voll = fragen.length >= MAX_FRAGEN;

  const hinzufuegen = async () => {
    try {
      if (await frageHinzufuegen(neu)) setNeu("");
    } catch {
      fehlgeschlagen();
    }
  };

  const antwortSpeichern = () => {
    if (!antwort) return;
    frageAntworten(antwort.platz, antwort.text)
      .then(() => setAntwort(null))
      .catch(fehlgeschlagen);
  };

  const zeile = ({ platz, text, erledigt: fertig, antwort: notiert }: Arztfrage) => (
    <View key={platz} style={s.zeileMitFrage}>
      <View style={s.zeile}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: fertig }}
          accessibilityLabel={text}
          accessibilityHint={fertig ? "Als offen markieren" : "Als gefragt abhaken"}
          onPress={() => frageAbhaken(platz, !fertig).catch(fehlgeschlagen)}
          style={({ pressed }) => [s.haken, pressed && s.gedrueckt]}
        >
          <View style={[s.kaestchen, fertig && s.kaestchenAn]}>{fertig && <Zeichen name="haken" farbe={farben.akzentText} groesse={16} stark />}</View>
          <Text style={[s.text, fertig && s.textErledigt]}>{text}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Frage löschen: ${text}`}
          onPress={() => (fertig ? frageLoeschen(platz).catch(fehlgeschlagen) : setLoeschFrage(platz))}
          hitSlop={6}
          style={s.loeschen}
        >
          <Zeichen name="kreuz" farbe={farben.textLeise} groesse={16} />
        </Pressable>
      </View>
      {/* Während der Rückfrage zum Löschen ist die Antwort ausgeblendet, ihr Text bleibt erhalten. */}
      {loeschFrage === platz ? null : antwort?.platz === platz ? (
        <View style={s.antwortFeld}>
          <TextInput
            value={antwort.text}
            onChangeText={(t) => setAntwort({ platz, text: t })}
            maxLength={ANTWORT_MAX}
            multiline
            autoFocus
            placeholder="Was wurde gesagt?"
            placeholderTextColor={farben.textLeise}
            accessibilityLabel={`Antwort zu: ${text}`}
            style={[s.feld, s.feldMehrzeilig]}
          />
          <Knopf titel="Antwort speichern" onPress={antwortSpeichern} />
          <Knopf titel="Abbrechen" art="neben" onPress={() => setAntwort(null)} />
        </View>
      ) : (
        <View style={s.antwortZeile}>
          {notiert ? <Text style={s.antwortText}>{notiert}</Text> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={notiert ? `Antwort ändern: ${text}` : `Antwort notieren: ${text}`}
            onPress={() => {
              // T-68: Getipptes bei einer anderen Frage nicht verwerfen.
              if (antwort) frageAntworten(antwort.platz, antwort.text).catch(fehlgeschlagen);
              setAntwort({ platz, text: notiert ?? "" });
            }}
            style={({ pressed }) => [s.antwortLink, pressed && s.gedrueckt]}
          >
            <Text style={s.linkText}>{notiert ? "Antwort ändern" : "+ Antwort notieren"}</Text>
          </Pressable>
        </View>
      )}
      {/* Hinweis Gestaltung: offene Fragen nicht mit einem Vertipper verlieren. */}
      {loeschFrage === platz && (
        <View style={s.rueckfrage}>
          <Absatz>Diese Frage löschen?</Absatz>
          <Knopf
            titel="Ja, löschen"
            art="gefahr"
            onPress={() =>
              frageLoeschen(platz)
                .then(() => setLoeschFrage(null))
                .catch(fehlgeschlagen)
            }
          />
          <Knopf titel="Abbrechen" art="neben" onPress={() => setLoeschFrage(null)} />
        </View>
      )}
    </View>
  );

  return (
    <Seite>
      <Absatz>Schreib auf, was du beim nächsten Termin fragen möchtest. Im Termin kannst du abhaken, was geklärt ist, und kurz die Antwort notieren.</Absatz>
      <Absatz leise>Bleibt nur auf diesem Gerät.</Absatz>

      <TextInput
        value={neu}
        onChangeText={setNeu}
        maxLength={FRAGE_MAX}
        placeholder="z. B. Ist mein Eisenwert gut?"
        placeholderTextColor={farben.textLeise}
        accessibilityLabel="Neue Frage"
        returnKeyType="done"
        onSubmitEditing={hinzufuegen}
        style={s.feld}
        editable={!voll}
      />
      <Knopf titel="Frage hinzufügen" onPress={hinzufuegen} deaktiviert={!neu.trim() || voll} />
      {voll && <Absatz leise>Die Liste ist voll ({MAX_FRAGEN} Fragen). Lösch erledigte Fragen, um Platz zu machen.</Absatz>}

      {offen.length > 0 && (
        <View style={s.gruppe}>
          <Zwischentitel>Noch fragen</Zwischentitel>
          {offen.map(zeile)}
        </View>
      )}
      {erledigt.length > 0 && (
        <View style={s.gruppe}>
          <Zwischentitel>Schon gefragt</Zwischentitel>
          {erledigt.map(zeile)}
          <Knopf titel="Erledigte entfernen" art="neben" onPress={() => Promise.all(erledigt.map((f) => frageLoeschen(f.platz))).catch(fehlgeschlagen)} />
        </View>
      )}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  feld: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.m,
    borderCurve: "continuous",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: schrift.text,
    fontSize: 17,
    color: farben.text,
    backgroundColor: farben.flaeche,
  },
  gruppe: { gap: abstand.s },
  zeile: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.s,
    paddingRight: abstand.s,
  },
  haken: { flex: 1, flexDirection: "row", alignItems: "center", gap: abstand.m, minHeight: 52, padding: abstand.m },
  gedrueckt: { opacity: 0.65 },
  kaestchen: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: farben.textLeise, alignItems: "center", justifyContent: "center" },
  kaestchenAn: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  text: { ...text.normal, flex: 1 },
  textErledigt: { color: farben.textLeise, textDecorationLine: "line-through" },
  // Frage und Antwort gehören sichtbar zusammen: eine Karte je Frage.
  zeileMitFrage: { backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous" },
  feldMehrzeilig: { minHeight: 90, textAlignVertical: "top" },
  antwortFeld: { gap: abstand.s, padding: abstand.m, paddingTop: 0 },
  // Bündig mit dem Fragetext, rechts vom Kästchen.
  antwortZeile: { paddingLeft: abstand.m + 26 + abstand.m, paddingRight: abstand.m, marginTop: -abstand.s, gap: 2 },
  antwortText: { ...text.normal, color: farben.text, borderLeftWidth: 3, borderLeftColor: farben.akzentFlaeche, paddingLeft: abstand.s },
  antwortLink: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  linkText: { ...text.kleinBetont, color: farben.akzent },
  rueckfrage: { gap: abstand.s, padding: abstand.m, paddingTop: 0 },
  loeschen: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
}));
