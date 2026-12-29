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
 * Lektionen der eigenen Rolle und des eigenen Lands. `offen`: bis zur aktuellen Woche (wie die Sperre der Lektionsseite),
 * nach der Geburt alle (S-2). `kommend`: spätere Wochen, ohne Warnzeichen-Lektionen (T-61), nur als gesperrter Hinweis.
 */
export function useSuchbareLektionen(): { offen: Lektion[]; kommend: Lektion[] } {
  const { profil, heuteDatum } = useProfil();
  if (!profil || profil.beendetAm) return { offen: [], kommend: [] };
  const bis = profil.geburt ? LETZTE_WOCHE : standAm(profil.termin, heuteDatum).woche;
  const offen: Lektion[] = [];
  const kommend: Lektion[] = [];
  for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
    const paket = wochenpaket(inhalte, w, profil.land, profil.rolle);
    if (w <= bis) offen.push(...paket);
    else kommend.push(...paket.filter((l) => !l.warnzeichen));
  }
  return { offen, kommend };
}

/** T-61: Themen aus kommenden Wochen, ohne Inhalt, nicht antippbar. */
export function KommendeLektionen({ treffer }: { treffer: LektionsTreffer[] }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <View style={s.liste}>
      {treffer.map(({ lektion: l }) => (
        <View key={l.id} style={[s.zeile, s.gesperrt]} accessible accessibilityLabel={`Kommt in SSW ${l.ssw}: ${l.titel}`}>
          <View style={s.text}>
            <Text style={s.woche}>Kommt in SSW {l.ssw}</Text>
            <Text style={s.titel}>{l.titel}</Text>
          </View>
          <Zeichen name="schloss" farbe={farben.textLeise} groesse={18} />
        </View>
      ))}
    </View>
  );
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
  gesperrt: { backgroundColor: "transparent", borderWidth: 2, borderColor: farben.flaeche },
  text: { flex: 1, minWidth: 0, gap: 2 },
  woche: text.kleinBetont,
  titel: text.betont,
  ausschnitt: text.klein,
}));
