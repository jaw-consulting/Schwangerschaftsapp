import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo } from "../inhalte";
import { Absatz, Karte, Knopf, Seite, Titel } from "./bausteine";
import { NEUTRAL_SICHERN } from "../logik/brief";
import { schrift } from "./stil";
import { verlustTexte } from "../logik/texte";
import { NotfallHinweis } from "./NotfallHinweis";
import { useDatenExport } from "./datenExport";
import { useBriefPdf } from "./briefPdf";
import { APP_NAME } from "../marke";
import { stile } from "./thema";

/**
 * S-1: Ruhige Seite nach dem Ende einer Schwangerschaft.
 * Keine Baby-Inhalte, keine Punkte oder Abzeichen, keine Erinnerungen, keine Angebote.
 */
export function Ruheseite() {
  const s = useStile();
  const { profil, datenLoeschen, endeZuruecknehmen, briefe, fruehere, neuBeginnenMitEintraegen, fragen } = useProfil();
  const [versehen, setVersehen] = useState(false);
  const [eintraegeOffen, setEintraegeOffen] = useState(false);
  const [neuMitBriefen, setNeuMitBriefen] = useState(false);
  const briefPdf = useBriefPdf();
  // F-13 / T-17: Wer löscht oder neu beginnt, erfährt vorher, dass auch die Briefe gehen.
  const briefHinweis =
    briefe.length || fruehere.length ? " Auch deine Einträge im Brief ans Baby werden gelöscht, auch frühere. Sichere sie vorher als PDF, wenn du sie behalten möchtest." : "";
  const router = useRouter();
  const exportieren = useDatenExport();
  if (!profil) return null;
  const land = landinfo(inhalte, profil.land);

  const neuBeginnen = async (behalten: boolean) => {
    try {
      // T-40: Ein Neubeginn lässt frühere Einträge immer stehen.
      await (behalten ? neuBeginnenMitEintraegen() : datenLoeschen({ archivBehalten: true }));
      if (router.canDismiss()) router.dismissAll();
      router.replace("/einstieg");
    } catch {
      Alert.alert("Das hat nicht geklappt", "Deine Einträge sind noch da. Bitte versuch es noch einmal.");
    }
  };
  const loeschenJetzt = async () => {
    try {
      await datenLoeschen();
      if (router.canDismiss()) router.dismissAll();
      router.replace("/einstieg");
    } catch {
      Alert.alert("Das hat nicht geklappt", "Bitte versuch es noch einmal.");
    }
  };
  const loeschen = (titel: string, text: string) =>
    Alert.alert(titel, text, [
      { text: "Abbrechen", style: "cancel" },
      { text: "Ja", onPress: loeschenJetzt },
    ]);

  return (
    <Seite kopf={<View />}>
      <Titel>Wir sind für dich da</Titel>
      <Absatz>
        {profil.geburt ? verlustTexte(profil.mehrlinge).ruhe : "Es tut uns sehr leid. Nimm dir alle Zeit, die du brauchst. Hier findest du Menschen, die dich jetzt begleiten können."}
      </Absatz>

      {land.hilfsangebote.map((h) => (
        <Karte key={h.name}>
          <Text style={s.name} accessibilityRole="header">
            {h.name}
          </Text>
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
        {neuMitBriefen ? (
          // Testkunden T-32 / F22.1: Die Einträge gehen nur mit eigener Wahl. Behalten legt sie unter "Frühere Einträge" ab.
          <View style={s.wahl}>
            <Absatz>
              Beim Neubeginn startet {APP_NAME} leer. Deine Einträge im Brief ans Baby kannst du behalten. Sie liegen dann nur zum Lesen in den Einstellungen unter „Frühere Einträge“.
            </Absatz>
            <Knopf titel="Einträge behalten und neu beginnen" onPress={() => neuBeginnen(true)} />
            {briefPdf && <Knopf titel="Einträge als PDF sichern" art="neben" onPress={briefPdf} />}
            <Knopf titel="Einträge löschen und neu beginnen" art="gefahr" onPress={() => neuBeginnen(false)} />
            <Text style={s.link} accessibilityRole="button" onPress={() => setNeuMitBriefen(false)}>
              Abbrechen
            </Text>
          </View>
        ) : (
          <Knopf
            titel="Neue Schwangerschaft beginnen"
            art="neben"
            onPress={() =>
              briefe.length
                ? setNeuMitBriefen(true)
                : Alert.alert("Neu beginnen?", `Die bisherigen Angaben und dein Lernfortschritt werden gelöscht, und ${APP_NAME} startet mit dem Einstieg.${fruehere.length ? " Frühere Einträge bleiben." : ""}`, [
                    { text: "Abbrechen", style: "cancel" },
                    { text: "Ja", onPress: () => neuBeginnen(false) },
                  ])
            }
          />
        )}
        {exportieren && <Knopf titel="Daten exportieren" art="neben" onPress={exportieren} />}
        <Knopf titel="Sicherung für den Handywechsel" art="neben" onPress={() => router.push("/sicherung")} />
        <Knopf
          titel="Alle Daten löschen"
          art="gefahr"
          onPress={() => loeschen("Alle Daten löschen?", `Alle Angaben und dein Lernfortschritt werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.${briefHinweis}`)}
        />
        <Link href="/datenschutz" style={s.link}>
          Datenschutz
        </Link>
      </View>

      {/* F-13 / F20.2: unten und unauffällig; "Ansehen" und "Als PDF sichern" erst nach dem Antippen. */}
      {briefe.length > 0 &&
        (eintraegeOffen ? (
          <View style={s.wahl}>
            <Text style={s.wahlTitel}>Deine Einträge sind noch da</Text>
            <Knopf titel="Ansehen" art="neben" onPress={() => router.push("/brief")} />
            {briefPdf && <Text style={s.leise}>{NEUTRAL_SICHERN}</Text>}
            {briefPdf && <Knopf titel="Als PDF sichern" art="neben" onPress={briefPdf} />}
          </View>
        ) : (
          <Text style={s.leise} accessibilityRole="button" onPress={() => setEintraegeOffen(true)}>
            Deine Einträge sind noch da
          </Text>
        ))}

      {/* F-16: Fragen bleiben für die Nachkontrolle leise erreichbar, ohne Aufforderung. */}
      {fragen.length > 0 && (
        <Text style={s.leise} accessibilityRole="link" onPress={() => router.push("/fragen")}>
          Fragen für den Arzttermin
        </Text>
      )}

      {/* Testkunden T-41: auch nach einem weiteren Verlust leise erreichbar, ohne Aufforderung. */}
      {fruehere.length > 0 && (
        <Text style={s.leise} accessibilityRole="link" onPress={() => router.push("/brief/frueher")}>
          Frühere Einträge
        </Text>
      )}

      {/* Testkunden T-16: leiser Weg zurück, wenn das Ende aus Versehen bestätigt wurde. Keine Aufforderung. Text: Entwurf. */}
      {versehen ? (
        <View style={s.wahl}>
          <Absatz leise>Dann nimmt {APP_NAME} diesen Eintrag zurück. Deine Angaben, dein Lernfortschritt und deine Erinnerungen sind wieder da wie vorher.</Absatz>
          <Knopf
            titel="Eintrag zurücknehmen"
            art="neben"
            onPress={async () => {
              try {
                await endeZuruecknehmen();
                router.replace("/");
              } catch {
                Alert.alert("Das hat nicht geklappt", "Bitte versuch es noch einmal.");
              }
            }}
          />
          <Text style={s.link} accessibilityRole="button" onPress={() => setVersehen(false)}>
            Abbrechen
          </Text>
        </View>
      ) : (
        <Text style={s.leise} accessibilityRole="button" onPress={() => setVersehen(true)}>
          Das war ein Versehen
        </Text>
      )}
    </Seite>
  );
}

const useStile = stile(({ farben, text: textstil }) => ({
  name: textstil.betont,
  link: { fontFamily: schrift.textFett, color: farben.akzent, fontSize: 16, lineHeight: 22, paddingVertical: 11 },
  wahl: { gap: 10, marginTop: 12 },
  wahlTitel: textstil.betont,
  leise: { ...textstil.klein, textDecorationLine: "underline", paddingVertical: 12, alignSelf: "flex-start" },
}));
