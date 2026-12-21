import { Link, useRouter } from "expo-router";
import { Alert, Linking, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo } from "../inhalte";
import { Absatz, Karte, Knopf, Seite, Titel } from "./bausteine";
import { schrift } from "./stil";
import { verlustTexte } from "../logik/texte";
import { NotfallHinweis } from "./NotfallHinweis";
import { useDatenExport } from "./datenExport";
import { APP_NAME } from "../marke";
import { stile } from "./thema";

/**
 * S-1: Ruhige Seite nach dem Ende einer Schwangerschaft.
 * Keine Baby-Inhalte, keine Punkte oder Abzeichen, keine Erinnerungen, keine Angebote.
 */
export function Ruheseite() {
  const s = useStile();
  const { profil, datenLoeschen } = useProfil();
  const router = useRouter();
  const exportieren = useDatenExport();
  if (!profil) return null;
  const land = landinfo(inhalte, profil.land);

  const loeschen = (titel: string, text: string) =>
    Alert.alert(titel, text, [
      { text: "Abbrechen", style: "cancel" },
      {
        text: "Ja",
        onPress: async () => {
          try {
            await datenLoeschen();
            if (router.canDismiss()) router.dismissAll();
            router.replace("/einstieg");
          } catch {
            Alert.alert("Das hat nicht geklappt", "Bitte versuch es noch einmal.");
          }
        },
      },
    ]);

  return (
    <Seite kopf={<View />}>
      <Titel>Wir sind für dich da</Titel>
      <Absatz>
        {profil.geburt ? verlustTexte(profil.mehrlinge).ruhe : "Es tut uns sehr leid. Nimm dir alle Zeit, die du brauchst. Hier findest du Menschen, die dich jetzt begleiten können."}
      </Absatz>

      {land.hilfsangebote.map((h) => (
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

      <NotfallHinweis land={profil.land} nachEnde />

      <View style={s.wahl}>
        <Text style={s.wahlTitel}>Deine Daten</Text>
        <Absatz leise>Deine Daten bleiben auf diesem Gerät, solange du nichts anderes wählst. Du kannst jederzeit hierher zurückkommen und entscheiden.</Absatz>
        <Knopf
          titel="Neue Schwangerschaft beginnen"
          art="neben"
          onPress={() => loeschen("Neu beginnen?", `Die bisherigen Angaben und dein Lernfortschritt werden gelöscht, und ${APP_NAME} startet mit dem Einstieg.`)}
        />
        {exportieren && <Knopf titel="Daten exportieren" art="neben" onPress={exportieren} />}
        <Knopf
          titel="Alle Daten löschen"
          art="gefahr"
          onPress={() => loeschen("Alle Daten löschen?", "Alle Angaben und dein Lernfortschritt werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.")}
        />
        <Link href="/datenschutz" style={s.link}>
          Datenschutz
        </Link>
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben, text: textstil }) => ({
  name: textstil.betont,
  link: { fontFamily: schrift.textFett, color: farben.akzent, fontSize: 16, lineHeight: 22, paddingVertical: 6 },
  wahl: { gap: 10, marginTop: 12 },
  wahlTitel: textstil.betont,
}));
