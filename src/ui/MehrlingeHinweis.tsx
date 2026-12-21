import { StyleSheet } from "react-native";
import { Absatz, Karte, Zwischentitel } from "./bausteine";
import { farben } from "./farben";
import { abstand } from "./stil";

/**
 * S-4: Die Inhalte gelten für Einlinge. Bei Mehrlingen ein klarer, ruhiger Hinweis auf der Wochenseite.
 * Text bitte fachlich prüfen lassen (Hebamme).
 */
export function MehrlingeHinweis() {
  return (
    <Karte style={s.karte}>
      <Zwischentitel>Bei Zwillingen und mehr</Zwischentitel>
      <Absatz>
        Unsere Inhalte beschreiben eine Schwangerschaft mit einem Kind. Bei Zwillingen oder mehr ist manches anders, zum Beispiel Grösse und Gewicht der Babys, die Vorsorge und oft der Zeitpunkt der Geburt.
      </Absatz>
      <Absatz>Lass dich eng von deiner Ärztin oder deinem Arzt und deiner Hebamme begleiten. Sie kennen eure Situation.</Absatz>
    </Karte>
  );
}

const s = StyleSheet.create({
  karte: { backgroundColor: farben.akzentFlaeche, gap: abstand.s },
});
