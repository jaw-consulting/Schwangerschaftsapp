import { View } from "react-native";
import { trimesterAnteile } from "../logik/schwangerschaft";
import { abstand, radius } from "./stil";
import { stile } from "./thema";

/** Drei Abschnitte für die drei Trimester, gefüllt bis heute. Nur Bild: Woche und Resttage stehen als Text darüber. */
export function Schwangerschaftsweg({ tageBisTermin }: { tageBisTermin: number }) {
  const s = useStile();
  return (
    <View style={s.weg} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {trimesterAnteile(tageBisTermin).map((a, i) => (
        <View key={i} style={[s.abschnitt, { flex: a.tage }]}>
          <View style={[s.voll, { width: `${a.anteil * 100}%` }]} />
        </View>
      ))}
    </View>
  );
}

const useStile = stile(({ farben }) => ({
  weg: { flexDirection: "row", gap: 4, width: "100%", maxWidth: 280, marginTop: abstand.m },
  abschnitt: { height: 8, borderRadius: radius.voll, backgroundColor: farben.flaeche, overflow: "hidden" },
  voll: { height: 8, borderRadius: radius.voll, backgroundColor: farben.akzent },
}));
