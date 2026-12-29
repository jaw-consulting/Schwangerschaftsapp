import { Alert, Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { kliniktasche } from "../inhalte";
import { Absatz, EntwurfHinweis, Seite, Zwischentitel } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { abstand, radius } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const fehlgeschlagen = () => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");

/**
 * Wunsch Testkundschaft (Sandra): Kliniktasche und Papiere abhaken. Gespeichert sind nur die Haken, nur auf diesem Gerät.
 * Die Punkte je Land sind ein Entwurf für Autorin und Hebamme. Nach einem Verlust nie zu sehen.
 */
export default function KliniktascheSeite() {
  const s = useStile();
  const { farben } = useThema();
  const { profil, tasche, tascheAbhaken } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const liste = kliniktasche(profil.land);
  const alle = liste.gruppen.flatMap((g) => g.punkte);
  const gepackt = alle.filter((p) => tasche.includes(p.id)).length;

  return (
    <Seite>
      <Absatz>Pack die Tasche in Ruhe, etwa ab der 34. Woche. Hak ab, was schon drin ist.</Absatz>
      <Absatz leise>
        {gepackt} von {alle.length} erledigt · bleibt nur auf diesem Gerät
      </Absatz>
      {liste.status === "entwurf" && <EntwurfHinweis />}
      {liste.gruppen.map((g) => (
        <View key={g.id} style={s.gruppe}>
          <Zwischentitel>{g.titel}</Zwischentitel>
          {g.unter && <Absatz leise>{g.unter}</Absatz>}
          {g.punkte.map((p) => {
            const an = tasche.includes(p.id);
            return (
              <Pressable
                key={p.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: an }}
                accessibilityLabel={p.text}
                onPress={() => tascheAbhaken(p.id, !an).catch(fehlgeschlagen)}
                style={({ pressed }) => [s.zeile, pressed && s.gedrueckt]}
              >
                <View style={[s.kaestchen, an && s.kaestchenAn]}>{an && <Zeichen name="haken" farbe={farben.akzentText} groesse={16} stark />}</View>
                <Text style={[s.text, an && s.textErledigt]}>{p.text}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  gruppe: { gap: abstand.s },
  zeile: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.m,
    minHeight: 52,
    padding: abstand.m,
    backgroundColor: farben.flaeche,
    borderRadius: radius.m,
    borderCurve: "continuous",
  },
  gedrueckt: { opacity: 0.65 },
  kaestchen: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: farben.textLeise, alignItems: "center", justifyContent: "center" },
  kaestchenAn: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  text: { ...text.normal, flex: 1 },
  textErledigt: { color: farben.textLeise, textDecorationLine: "line-through" },
}));
