import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, Lektion, wochenpaket } from "../inhalte";
import { istAbgeschlossen } from "../logik/fortschritt";
import { LektionsTreffer } from "../logik/lektionssuche";
import { standAm } from "../logik/schwangerschaft";
import { Zeichen } from "./Bild";
import { abstand, radius } from "./stil";
import { stile, useThema } from "./thema";

/**
 * Lektionen, die die Suche zeigen darf: die eigene Rolle und das eigene Land, bis zur aktuellen Woche
 * (wie die Sperre der Lektionsseite), nach der Geburt alle (S-2). Kommende Wochen bleiben eine Überraschung.
 */
export function useSuchbareLektionen(): Lektion[] {
  const { profil, heuteDatum } = useProfil();
  if (!profil || profil.beendetAm) return [];
  const bis = profil.geburt ? LETZTE_WOCHE : standAm(profil.termin, heuteDatum).woche;
  const liste: Lektion[] = [];
  for (let w = ERSTE_WOCHE; w <= Math.min(bis, LETZTE_WOCHE); w++) liste.push(...wochenpaket(inhalte, w, profil.land, profil.rolle));
  return liste;
}

/** Wunsch Testkundschaft: Treffer aus den Lektionen, mit Woche, Titel und kurzem Ausschnitt. */
export function LektionsTrefferListe({ treffer }: { treffer: LektionsTreffer[] }) {
  const { farben } = useThema();
  const s = useStile();
  const router = useRouter();
  const { fortschritt } = useProfil();
  return (
    <View style={s.liste}>
      {treffer.map(({ lektion: l, ausschnitt }) => {
        const fertig = istAbgeschlossen(fortschritt, l.id);
        return (
          <Pressable
            key={l.id}
            accessibilityRole="button"
            accessibilityLabel={`Lektion ${l.titel}, SSW ${l.ssw}${fertig ? ", gemacht" : ""}`}
            onPress={() => router.push(`/lektion/${l.id}`)}
            style={({ pressed }) => [s.zeile, pressed && s.gedrueckt]}
          >
            <View style={s.text}>
              <Text style={s.woche}>
                SSW {l.ssw} · {l.thema}
                {fertig ? " · gemacht" : ""}
              </Text>
              <Text style={s.titel}>{l.titel}</Text>
              <Text style={s.ausschnitt} numberOfLines={3}>
                {ausschnitt}
              </Text>
            </View>
            <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  liste: { gap: 10 },
  zeile: { flexDirection: "row", alignItems: "center", gap: 10, padding: abstand.l, backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous" },
  gedrueckt: { opacity: 0.65 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  woche: text.kleinBetont,
  titel: text.betont,
  ausschnitt: text.klein,
}));
