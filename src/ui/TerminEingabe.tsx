import { ReactNode, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Kalenderdatum, alsText, ausEingabe, eingabeFormatieren, heute } from "../logik/datum";
import { pruefeTermin, terminAusPeriode } from "../logik/schwangerschaft";
import { Absatz, Auswahl, Knopf } from "./bausteine";
import { farben } from "./farben";
import { radius, schrift, text as textstil } from "./stil";
import { APP_NAME } from "../marke";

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
  const [art, setArt] = useState<Art>("termin");
  const [text, setText] = useState(start ? alsText(start) : "");
  const [fehler, setFehler] = useState<string | null>(null);

  const weiter = () => {
    const datum = ausEingabe(text);
    if (!datum) {
      setFehler("Bitte gib das Datum als Tag, Monat und Jahr ein, zum Beispiel 14062027 für den 14.06.2027.");
      return;
    }
    const termin = art === "termin" ? datum : terminAusPeriode(datum);
    const ergebnis = pruefeTermin(termin, heute());
    if (!ergebnis.ok) {
      setFehler(ergebnis.grund);
      return;
    }
    setFehler(null);
    onFertig(termin);
  };

  return (
    <View style={s.box}>
      <Auswahl<Art>
        optionen={[
          { wert: "termin", titel: "Ich kenne den Geburtstermin" },
          { wert: "periode", titel: "Ich kenne den ersten Tag der letzten Periode" },
        ]}
        wert={art}
        onWahl={(a) => {
          setArt(a);
          setFehler(null);
        }}
      />
      <Text style={s.label}>{art === "termin" ? "Errechneter Geburtstermin" : "Erster Tag der letzten Periode"}</Text>
      <TextInput
        value={text}
        onChangeText={(t) => setText(eingabeFormatieren(t))}
        placeholder="TT.MM.JJJJ"
        keyboardType="number-pad"
        autoCorrect={false}
        maxLength={10}
        accessibilityLabel={art === "termin" ? "Geburtstermin" : "Erster Tag der letzten Periode"}
        style={s.feld}
        onSubmitEditing={weiter}
      />
      {art === "periode" && <Absatz leise>{APP_NAME} rechnet daraus den Geburtstermin (plus 280 Tage). Du kannst ihn später jederzeit anpassen.</Absatz>}
      {fehler && (
        <Text style={s.fehler} accessibilityRole="alert">
          {fehler}
        </Text>
      )}
      {zusatz}
      <Knopf titel={knopfTitel} onPress={weiter} deaktiviert={text.trim().length === 0} />
    </View>
  );
}

const s = StyleSheet.create({
  box: { gap: 14 },
  label: { ...textstil.betont, marginTop: 6 },
  feld: { borderWidth: 2, borderColor: farben.rahmen, borderRadius: radius.m, borderCurve: "continuous", padding: 14, fontFamily: schrift.titel, fontSize: 24, backgroundColor: farben.flaeche, color: farben.text },
  fehler: { fontFamily: schrift.textFett, color: farben.notfall, fontSize: 15, lineHeight: 21 },
});
