import { ReactNode, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Kalenderdatum, alsText, ausEingabe, eingabeFormatieren } from "../logik/datum";
import { pruefeTermin, standAlsText, standAm, terminAusPeriode } from "../logik/schwangerschaft";
import { Knopf } from "./bausteine";
import { radius, schrift } from "./stil";
import { stile, useThema } from "./thema";

type Art = "termin" | "periode";

/** Eingabe von Geburtstermin oder erstem Tag der letzten Periode, mit Plausibilitätsprüfung. */
export function TerminEingabe({
  start,
  knopfTitel,
  onFertig,
  zusatz,
}: {
  start?: Kalenderdatum;
  knopfTitel: string;
  onFertig: (termin: Kalenderdatum) => void;
  /** Weitere Angabe direkt über dem Knopf (z. B. Mehrlinge im Einstieg). */
  zusatz?: ReactNode;
}) {
  const { farben } = useThema();
  const { heuteDatum } = useProfil();
  const s = useStile();
  const [art, setArt] = useState<Art>("termin");
  const [text, setText] = useState(start ? alsText(start) : "");
  const [fehler, setFehler] = useState<string | null>(null);

  const datum = ausEingabe(text);
  const termin = datum && (art === "termin" ? datum : terminAusPeriode(datum));
  const pruefung = termin && pruefeTermin(termin, heuteDatum);

  const weiter = () => {
    if (!termin || !pruefung) setFehler("Bitte gib Tag, Monat und Jahr ein, zum Beispiel 14.06.2027. Die Punkte setzt die App für dich.");
    else if (!pruefung.ok) setFehler(pruefung.grund);
    else {
      setFehler(null);
      onFertig(termin);
    }
  };

  return (
    <View style={s.box}>
      <Text style={s.label}>{art === "termin" ? "Errechneter Geburtstermin" : "Erster Tag der letzten Periode"}</Text>
      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(eingabeFormatieren(t));
          setFehler(null);
        }}
        placeholder="TT.MM.JJJJ"
        placeholderTextColor={farben.textLeise}
        keyboardType="number-pad"
        autoCorrect={false}
        maxLength={10}
        accessibilityLabel={art === "termin" ? "Geburtstermin" : "Erster Tag der letzten Periode"}
        style={s.feld}
        onSubmitEditing={weiter}
      />
      {termin && pruefung?.ok && (
        <Text style={s.treffer} accessibilityLiveRegion="polite">
          {art === "periode" ? `Geburtstermin ${alsText(termin)}, heute ` : "Heute "}
          {standAlsText(standAm(termin, heuteDatum))}
        </Text>
      )}
      {fehler && (
        <Text style={s.fehler} accessibilityRole="alert">
          {fehler}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        hitSlop={6}
        onPress={() => {
          setArt(art === "termin" ? "periode" : "termin");
          setText("");
          setFehler(null);
        }}
      >
        <Text style={s.wechsel}>{art === "termin" ? "Ich kenne nur die letzte Periode" : "Ich kenne den Geburtstermin"}</Text>
      </Pressable>
      {zusatz}
      <Knopf titel={knopfTitel} onPress={weiter} deaktiviert={text.trim().length === 0} />
    </View>
  );
}

const useStile = stile(({ farben, text: textstil }) => ({
  box: { gap: 14 },
  label: textstil.betont,
  treffer: { ...textstil.betont, color: farben.akzent },
  wechsel: { ...textstil.betont, color: farben.akzent, textDecorationLine: "underline", paddingVertical: 10 },
  feld: { borderWidth: 2, borderColor: farben.rahmen, borderRadius: radius.m, borderCurve: "continuous", padding: 14, fontFamily: schrift.titel, fontSize: 24, backgroundColor: farben.flaeche, color: farben.text, outlineColor: farben.akzent },
  fehler: { fontFamily: schrift.textFett, color: farben.notfall, fontSize: 15, lineHeight: 21 },
}));
