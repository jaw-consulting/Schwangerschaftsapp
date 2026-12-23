import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { FRAGE_MAX, fragenSortiert, MAX_FRAGEN } from "../logik/arztfragen";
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
  const { profil, fragen, frageHinzufuegen, frageAbhaken, frageLoeschen } = useProfil();
  const [neu, setNeu] = useState("");
  const [loeschFrage, setLoeschFrage] = useState<number | null>(null);

  // Hinweis Gestaltung: Wer tippt und zurückgeht, verliert nichts. Der Text wird beim Verlassen still als Frage gesichert.
  const stand = useRef({ neu, frageHinzufuegen });
  useEffect(() => {
    stand.current = { neu, frageHinzufuegen };
  });
  useEffect(
    () => () => {
      const z = stand.current;
      if (z.neu.trim()) z.frageHinzufuegen(z.neu).catch(() => {});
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

  const zeile = (platz: number, text: string, fertig: boolean) => (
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
      <Absatz>Schreib auf, was du beim nächsten Termin fragen möchtest. Im Termin kannst du abhaken, was geklärt ist.</Absatz>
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
          {offen.map((f) => zeile(f.platz, f.text, false))}
        </View>
      )}
      {erledigt.length > 0 && (
        <View style={s.gruppe}>
          <Zwischentitel>Schon gefragt</Zwischentitel>
          {erledigt.map((f) => zeile(f.platz, f.text, true))}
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
    backgroundColor: farben.flaeche,
    borderRadius: radius.m,
    borderCurve: "continuous",
    paddingRight: abstand.s,
  },
  haken: { flex: 1, flexDirection: "row", alignItems: "center", gap: abstand.m, minHeight: 52, padding: abstand.m },
  gedrueckt: { opacity: 0.65 },
  kaestchen: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: farben.textLeise, alignItems: "center", justifyContent: "center" },
  kaestchenAn: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  text: { ...text.normal, flex: 1 },
  textErledigt: { color: farben.textLeise, textDecorationLine: "line-through" },
  zeileMitFrage: { gap: abstand.s },
  rueckfrage: { gap: abstand.s, paddingHorizontal: abstand.s },
  loeschen: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
}));
