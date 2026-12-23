import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { Zeichen } from "./Bild";
import { abstand, radius } from "./stil";
import { stile, useThema } from "./thema";

/** Kleiner Knopf für die obere Leiste: Warnzeichen und Notruf ohne Suchen und Scrollen (T-5, T-27). */
export function NotfallKnopf() {
  const { farben } = useThema();
  const s = useStile();
  const router = useRouter();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Warnzeichen und Notfall" onPress={() => router.push("/notfall")} hitSlop={{ top: 4, bottom: 4 }} style={({ pressed }) => [s.knopf, pressed && s.gedrueckt]}>
      <Zeichen name="telefon" farbe={farben.notfall} groesse={18} />
      {/* Die obere Leiste wächst mit der Systemschrift nur begrenzt mit, sonst ragt sie auf schmalen Handys aus dem Bild (Q-73). */}
      <Text style={s.text} maxFontSizeMultiplier={1.2}>
        Notfall
      </Text>
    </Pressable>
  );
}

const useStile = stile(({ farben, text }) => ({
  knopf: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 36, paddingHorizontal: abstand.m, marginLeft: "auto", marginRight: abstand.xs, borderRadius: radius.voll, backgroundColor: farben.flaeche },
  gedrueckt: { opacity: 0.65 },
  text: { ...text.kleinBetont, color: farben.notfall },
}));
