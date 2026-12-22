import { Stack } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { BriefArchiv } from "../../daten/briefe";
import { pdfTeilen } from "../../daten/urkundePdf";
import { useProfil } from "../../daten/ProfilKontext";
import { briefHtml } from "../../logik/brief";
import { alsText, heute } from "../../logik/datum";
import { Absatz, Knopf, Seite } from "../../ui/bausteine";
import { abstand, radius } from "../../ui/stil";
import { stile } from "../../ui/thema";

const datum = (iso: string) => alsText(heute(new Date(iso)));

/**
 * F22.1: Frühere Einträge aus einer vorigen Schwangerschaft. Nur lesen, als PDF sichern oder bewusst löschen.
 * Erscheint nie von selbst, nur über die Einstellungen. Keine Bilder, keine Zahlen, keine Aufforderungen (S-1).
 */
export default function FruehereEintraege() {
  const { fruehere, fruehereLoeschen } = useProfil();
  return (
    <Seite>
      <Stack.Screen options={{ title: "Frühere Einträge" }} />
      <Absatz leise>Diese Einträge hast du beim Neubeginn behalten. Sie liegen nur auf diesem Gerät.</Absatz>
      {fruehere.length === 0 && <Absatz>Hier liegen keine Einträge mehr.</Absatz>}
      {fruehere.map((a) => (
        <Ablage key={a.nr} archiv={a} loeschen={() => fruehereLoeschen(a.nr)} />
      ))}
    </Seite>
  );
}

function Ablage({ archiv, loeschen }: { archiv: BriefArchiv; loeschen: () => Promise<void> }) {
  const s = useStile();
  const [fragen, setFragen] = useState(false);
  const reihe = [...archiv.eintraege].sort((x, y) => x.woche - y.woche);
  return (
    <View style={s.ablage}>
      <Text style={s.kopf}>Abgelegt am {datum(archiv.abgelegtAm)}</Text>
      {reihe.map((e) => (
        <View key={e.woche} style={s.karte}>
          <Text style={s.woche}>SSW {e.woche}</Text>
          <Text style={s.frage}>{e.frage}</Text>
          <Text style={s.text}>{e.text}</Text>
        </View>
      ))}
      <Knopf
        titel="Als PDF sichern"
        art="neben"
        onPress={() =>
          pdfTeilen(briefHtml(reihe, "Brief ans Baby", datum), "Brief ans Baby").catch(() =>
            Alert.alert("Das PDF hat nicht geklappt", "Bitte versuch es noch einmal."),
          )
        }
      />
      {fragen ? (
        <View style={s.ablage}>
          <Absatz>Diese Einträge löschen? Das lässt sich nicht rückgängig machen.</Absatz>
          <Knopf
            titel="Ja, löschen"
            art="gefahr"
            onPress={() => loeschen().catch(() => Alert.alert("Das hat nicht geklappt", "Bitte versuch es noch einmal."))}
          />
          <Knopf titel="Abbrechen" art="neben" onPress={() => setFragen(false)} />
        </View>
      ) : (
        <Text style={s.leise} accessibilityRole="button" onPress={() => setFragen(true)}>
          Diese Einträge löschen
        </Text>
      )}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  ablage: { gap: abstand.m },
  kopf: text.betont,
  karte: { gap: 4, backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous", padding: abstand.l },
  woche: text.kleinBetont,
  frage: { ...text.normal, fontStyle: "italic" },
  text: text.normal,
  leise: { ...text.klein, textDecorationLine: "underline", paddingVertical: abstand.s },
}));
