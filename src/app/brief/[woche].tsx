import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, AppState, Text, TextInput, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { briefFrage, briefFrageText, inhalte } from "../../inhalte";
import { BRIEF_MAX, briefBisWoche } from "../../logik/brief";
import { alsText, heute } from "../../logik/datum";
import { standAm } from "../../logik/schwangerschaft";
import { Absatz, Knopf, Seite, Titel } from "../../ui/bausteine";
import { radius, schrift } from "../../ui/stil";
import { stile, useThema } from "../../ui/thema";
import { ZumEinstieg } from "../../ui/umleitung";

/** F-13: eine Wochenfrage beantworten oder den Eintrag lesen. Nach einem Verlust nur lesen. */
export default function BriefWoche() {
  const s = useStile();
  const { farben } = useThema();
  const router = useRouter();
  const { woche } = useLocalSearchParams<{ woche: string }>();
  const { profil, briefe, briefSchreiben, heuteDatum } = useProfil();
  const w = Number(woche);
  const eintrag = briefe.find((b) => b.woche === w);
  const [text, setText] = useState(eintrag?.text ?? "");
  const [loeschenFragen, setLoeschenFragen] = useState(false);
  const erledigt = useRef(false);
  const vorlage = briefFrage(inhalte, w);
  // QA Q-71, Testkunden T-39: ohne Eintrag nur bis heute (nach der Geburt bis zur Geburtswoche) und nie nach einem Verlust.
  const offeneWoche = !!profil && !profil.beendetAm && w <= briefBisWoche(profil, standAm(profil.termin, heuteDatum).woche);
  const frage = eintrag?.frage ?? (vorlage && profil && offeneWoche ? briefFrageText(vorlage, profil.rolle, profil.mehrlinge) : null);
  const offen = !!profil && !profil.beendetAm && !!frage && text.trim() !== "" && text !== (eintrag?.text ?? "");

  // Wer mit dem Pfeil oder der Zurück-Geste geht, verliert nichts: Ungespeichertes wird beim Verlassen still gesichert.
  const stand = useRef({ offen, frage, text, briefSchreiben });
  useEffect(() => {
    stand.current = { offen, frage, text, briefSchreiben };
  });
  // Testkunden Runde 5: auch sichern, wenn die App in den Hintergrund geht (Anruf, App-Wechsel).
  useEffect(() => {
    const abo = AppState.addEventListener("change", (zustand) => {
      const z = stand.current;
      if (zustand !== "active" && z.offen && z.frage && !erledigt.current) z.briefSchreiben(w, z.frage, z.text).catch(() => {});
    });
    return () => abo.remove();
  }, [w]);
  useEffect(
    () => () => {
      const z = stand.current;
      if (z.offen && z.frage && !erledigt.current) z.briefSchreiben(w, z.frage, z.text).catch(() => {});
    },
    [w],
  );

  if (!profil) return <ZumEinstieg />;
  const zurueck = () => (router.canGoBack() ? router.back() : router.replace("/brief"));
  if (!frage) return <Seite><Absatz>{profil.beendetAm ? "Zu dieser Woche gibt es keinen Eintrag." : "Für diese Woche gibt es noch keine Frage."}</Absatz></Seite>;

  const speichern = async (neu: string) => {
    try {
      await briefSchreiben(w, frage, neu);
      erledigt.current = true;
      zurueck();
    } catch {
      Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");
    }
  };

  // S-1 / F20.2: nach einem Verlust nur lesen.
  if (profil.beendetAm) {
    return (
      <Seite>
        <Text style={s.woche}>SSW {w}</Text>
        <Titel>{frage}</Titel>
        {eintrag && <Absatz>{eintrag.text}</Absatz>}
      </Seite>
    );
  }

  return (
    <Seite>
      <Text style={s.woche}>SSW {w}</Text>
      <Titel>{frage}</Titel>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        maxLength={BRIEF_MAX}
        placeholder="Schreib, was dir einfällt."
        placeholderTextColor={farben.textLeise}
        accessibilityLabel={`Antwort auf: ${frage}`}
        style={s.feld}
        textAlignVertical="top"
      />
      <Text style={s.leise}>
        {text.length} von {BRIEF_MAX} Zeichen · nur auf diesem Gerät
        {eintrag ? ` · zuletzt am ${alsText(heute(new Date(eintrag.am)))}` : ""}
      </Text>
      <Knopf titel="Speichern" onPress={() => speichern(text)} deaktiviert={!text.trim() && !eintrag} />
      {eintrag &&
        (loeschenFragen ? (
          <View style={s.frageBox}>
            <Absatz>Diesen Eintrag löschen? Das lässt sich nicht rückgängig machen.</Absatz>
            <Knopf titel="Ja, löschen" art="gefahr" onPress={() => speichern("")} />
            <Knopf titel="Abbrechen" art="neben" onPress={() => setLoeschenFragen(false)} />
          </View>
        ) : (
          <Knopf titel="Eintrag löschen" art="neben" onPress={() => setLoeschenFragen(true)} />
        ))}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  woche: text.kleinBetont,
  feld: {
    minHeight: 180,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.m,
    borderCurve: "continuous",
    padding: 14,
    fontFamily: schrift.text,
    fontSize: 17,
    lineHeight: 25,
    color: farben.text,
    backgroundColor: farben.flaeche,
  },
  leise: text.klein,
  frageBox: { gap: 10 },
}));
