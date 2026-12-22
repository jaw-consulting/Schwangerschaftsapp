import { Linking, Text } from "react-native";
import { fruehgeborenenStellen, inhalte, Land } from "../inhalte";
import { Absatz, Karte, Knopf } from "./bausteine";
import { stile } from "./thema";

/** S-2: Hinweis nach einer Frühgeburt, mit geprüften Anlaufstellen je Land (sobald vorhanden). */
export function FruehgeborenenHinweis({ land, text }: { land: Land; text: string }) {
  const s = useStile();
  const stellen = fruehgeborenenStellen(inhalte, land);
  return (
    <Karte>
      <Absatz>{text}</Absatz>
      {stellen.map((h) => (
        <Karte key={h.name}>
          <Text style={s.name}>{h.name}</Text>
          <Absatz leise>{h.beschreibung}</Absatz>
          {h.telefon && <Knopf titel={`${h.telefon} anrufen`} art="neben" onPress={() => Linking.openURL(`tel:${h.telefon!.replace(/\s/g, "")}`)} />}
          {h.url && (
            <Text style={s.link} onPress={() => Linking.openURL(h.url!)} accessibilityRole="link">
              {h.url.replace(/^https?:\/\//, "")}
            </Text>
          )}
        </Karte>
      ))}
    </Karte>
  );
}

const useStile = stile(({ farben, text }) => ({
  name: text.betont,
  link: { ...text.betont, color: farben.akzent, textDecorationLine: "underline" },
}));
