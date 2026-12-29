import { Stack } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Absatz, EntwurfHinweis, Seite, Zwischentitel } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { abstand, radius } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { useTasche } from "../ui/TaschenKarte";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const fehlgeschlagen = () => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");

/**
 * Wunsch Testkundschaft (Sandra): Kliniktasche und Papiere abhaken. Gespeichert sind nur die Haken, nur auf diesem Gerät.
 * Die Punkte je Land sind ein Entwurf für Autorin und Hebamme. Nach einem Verlust nie zu sehen, nach der Geburt eine Weile nur die Papiere.
 */
export default function KliniktascheSeite() {
  const s = useStile();
  const { farben } = useThema();
  const { profil, tasche, tascheAbhaken } = useProfil();
  const t = useTasche();
  if (!profil) return <ZumEinstieg />;
  if (!t) return <ZumStart />;
  const { liste, gepackt, alle, nurPapiere } = t;
  const einleitung = nurPapiere
    ? "Diese Papiere braucht ihr für die Geburtsurkunde und die Anmeldung des Babys."
    : profil.rolle === "partner"
      ? "Packt die Tasche in Ruhe, etwa ab der 33. Woche. Hakt ab, was schon drin ist."
      : "Pack die Tasche in Ruhe, etwa ab der 33. Woche. Hak ab, was schon drin ist.";

  return (
    <Seite>
      {/* T-66: nach der Geburt heisst die Seite wie die Zeile auf der Wochenseite. */}
      {nurPapiere && <Stack.Screen options={{ title: "Papiere nach der Geburt" }} />}
      <Absatz>{einleitung}</Absatz>
      <Absatz leise>
        {gepackt} von {alle} erledigt · bleibt nur auf diesem Gerät
      </Absatz>
      {liste.status === "entwurf" && <EntwurfHinweis />}
      {liste.gruppen.map((g) => (
        <View key={g.id} style={s.gruppe}>
          <Zwischentitel>{g.titel}</Zwischentitel>
          {g.unter && <Absatz leise>{g.unter}</Absatz>}
          <View style={s.karte}>
            {g.punkte.map((p, i) => {
              const an = tasche.includes(p.id);
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: an }}
                  accessibilityLabel={p.text}
                  onPress={() => tascheAbhaken(p.id, !an).catch(fehlgeschlagen)}
                  style={({ pressed }) => [s.zeile, i > 0 && s.linie, pressed && s.gedrueckt]}
                >
                  <View style={[s.kaestchen, an && s.kaestchenAn]}>{an && <Zeichen name="haken" farbe={farben.akzentText} groesse={16} stark />}</View>
                  <Text style={[s.text, an && s.textErledigt]}>{p.text}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  gruppe: { gap: abstand.s },
  karte: { backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", paddingHorizontal: abstand.l, paddingVertical: abstand.xs },
  zeile: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.m,
    minHeight: 52,
    paddingVertical: abstand.s,
  },
  linie: { borderTopWidth: 1, borderTopColor: farben.rahmen },
  gedrueckt: { opacity: 0.65 },
  kaestchen: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: farben.textLeise, alignItems: "center", justifyContent: "center" },
  kaestchenAn: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  text: { ...text.normal, flex: 1 },
  textErledigt: { color: farben.textLeise, textDecorationLine: "line-through" },
}));
