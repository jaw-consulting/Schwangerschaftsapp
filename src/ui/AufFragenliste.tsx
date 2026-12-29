import { useRouter } from "expo-router";
import { Alert, Pressable, Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { frageBereinigen, MAX_FRAGEN } from "../logik/arztfragen";
import { stile } from "./thema";

/**
 * Testrunde 10, T-56: dort, wo "frag deine Ärztin" steht, die Frage gleich auf die Liste für den Arzttermin setzen.
 * Nie neben Warnzeichen: Dort soll man anrufen statt bis zum Termin warten.
 */
export function AufFragenliste({ frage }: { frage: string }) {
  const s = useStile();
  const router = useRouter();
  const { profil, fragen, frageHinzufuegen } = useProfil();
  if (!profil || profil.beendetAm) return null;
  const text = frageBereinigen(frage);
  const schonDa = fragen.some((f) => !f.erledigt && frageBereinigen(f.text).toLowerCase() === text.toLowerCase());
  const voll = fragen.length >= MAX_FRAGEN;

  const hinzufuegen = async () => {
    try {
      if (!(await frageHinzufuegen(text))) Alert.alert("Die Liste ist voll", `Es passen ${MAX_FRAGEN} Fragen darauf. Lösch erledigte Fragen, um Platz zu machen.`);
    } catch {
      Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={schonDa ? "Steht auf deiner Fragenliste. Liste öffnen" : `Auf meine Fragenliste: ${text}`}
      onPress={() => (schonDa || voll ? router.push("/fragen") : hinzufuegen())}
      style={({ pressed }) => [s.link, pressed && s.gedrueckt]}
    >
      <Text style={s.text}>{schonDa ? "✓ Steht auf deiner Liste" : voll ? "Fragenliste ist voll" : "+ Auf meine Fragenliste"}</Text>
    </Pressable>
  );
}

const useStile = stile(({ farben, text }) => ({
  link: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  gedrueckt: { opacity: 0.65 },
  text: { ...text.kleinBetont, color: farben.akzent },
}));
