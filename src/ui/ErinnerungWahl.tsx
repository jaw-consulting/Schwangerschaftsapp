import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Erinnerung, uhrzeitText, uhrzeitVerschieben } from "../logik/erinnerung";
import { Karte } from "./bausteine";
import { farben } from "./farben";
import { abstand, radius, text } from "./stil";

/** Auswahl für sanfte Erinnerungen (F-09): täglich mit Uhrzeit, Hinweis bei neuer Woche. */
export function ErinnerungWahl({ wert, onAenderung }: { wert: Erinnerung; onAenderung: (e: Erinnerung) => void }) {
  const zeitAendern = (minuten: number) => onAenderung({ ...wert, ...uhrzeitVerschieben(wert.stunde, wert.minute, minuten) });
  const zeit = uhrzeitText(wert.stunde, wert.minute);

  return (
    <Karte style={s.karte}>
      <Schalter titel="Tägliche Erinnerung" text="Ein kurzer Gruss, wenn du Zeit für eine Lektion hast." an={wert.taeglich} onAenderung={(an) => onAenderung({ ...wert, taeglich: an })} />
      <View style={s.linie} />
      <Schalter titel="Neue Woche" text="Ein Hinweis, wenn deine nächste Schwangerschaftswoche beginnt." an={wert.neueWoche} onAenderung={(an) => onAenderung({ ...wert, neueWoche: an })} />
      {(wert.taeglich || wert.neueWoche) && (
        <>
          <View style={s.linie} />
          <View style={s.zeile}>
            <Text style={[text.normal, s.dehnen]}>Uhrzeit</Text>
            <Stufe zeichen="−" titel="15 Minuten früher" onPress={() => zeitAendern(-15)} />
            <Text style={s.zeit} accessibilityLabel={`Uhrzeit ${zeit}`} accessibilityLiveRegion="polite">
              {zeit}
            </Text>
            <Stufe zeichen="+" titel="15 Minuten später" onPress={() => zeitAendern(15)} />
          </View>
        </>
      )}
    </Karte>
  );
}

function Schalter({ titel, text: beschreibung, an, onAenderung }: { titel: string; text: string; an: boolean; onAenderung: (an: boolean) => void }) {
  return (
    <View style={s.zeile}>
      <View style={s.dehnen}>
        <Text style={text.betont}>{titel}</Text>
        <Text style={text.klein}>{beschreibung}</Text>
      </View>
      <Switch
        accessibilityLabel={titel}
        value={an}
        onValueChange={onAenderung}
        trackColor={{ false: farben.rahmen, true: farben.spross }}
        thumbColor={farben.flaeche}
        ios_backgroundColor={farben.rahmen}
      />
    </View>
  );
}

function Stufe({ zeichen, titel, onPress }: { zeichen: string; titel: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titel} onPress={onPress} hitSlop={4} style={({ pressed }) => [s.stufe, pressed && s.gedrueckt]}>
      <Text style={s.stufeText}>{zeichen}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  karte: { gap: 0, paddingVertical: abstand.xs },
  zeile: { flexDirection: "row", alignItems: "center", gap: abstand.m, paddingVertical: abstand.m },
  dehnen: { flex: 1, gap: 2 },
  linie: { height: 1, backgroundColor: farben.rahmen },
  zeit: { ...text.abschnitt, minWidth: 64, textAlign: "center", fontVariant: ["tabular-nums"] },
  stufe: { width: 44, height: 44, borderRadius: radius.voll, backgroundColor: farben.akzentFlaeche, alignItems: "center", justifyContent: "center" },
  stufeText: { ...text.abschnitt, color: farben.akzent },
  gedrueckt: { opacity: 0.7 },
});
