import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { briefFrage, briefFrageText, inhalte } from "../inhalte";
import { heute } from "../logik/datum";
import { standAm } from "../logik/schwangerschaft";
import { Zeichen } from "./Bild";
import { abstand, radius } from "./stil";
import { stile, useThema } from "./thema";

/**
 * F-13: Wochenfrage für die Wochenseite. Nicht nach einem Verlust (S-1) und nicht nach der Geburt.
 * Antworten ist freiwillig; die Karte drängt nicht und zählt keine Punkte.
 */
export function BriefKarte() {
  const s = useStile();
  const { farben } = useThema();
  const router = useRouter();
  const { profil, briefe } = useProfil();
  if (!profil || profil.beendetAm || profil.geburt) return null;
  const woche = standAm(profil.termin, heute()).woche;
  const vorlage = briefFrage(inhalte, woche);
  if (!vorlage) return null;
  const eintrag = briefe.find((b) => b.woche === woche);
  const frage = eintrag?.frage ?? briefFrageText(vorlage, profil.rolle, profil.mehrlinge);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Brief ans Baby: ${frage}`}
      onPress={() => router.push({ pathname: "/brief/[woche]", params: { woche: String(woche) } })}
      style={({ pressed }) => [s.karte, pressed && s.gedrueckt]}
    >
      <View style={s.text}>
        <Text style={s.titel}>Brief ans Baby</Text>
        <Text style={s.frage}>{frage}</Text>
        <Text style={s.link}>{eintrag ? "Ansehen" : "Schreiben"}</Text>
      </View>
      <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
    </Pressable>
  );
}

const useStile = stile(({ farben, text }) => ({
  karte: { flexDirection: "row", alignItems: "center", gap: abstand.m, backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous", padding: abstand.l },
  gedrueckt: { opacity: 0.65 },
  text: { flex: 1, minWidth: 0, gap: 4 },
  titel: text.kleinBetont,
  frage: text.betont,
  link: { ...text.kleinBetont, color: farben.akzent },
}));
