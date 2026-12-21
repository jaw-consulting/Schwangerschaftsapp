import { Link, Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Rolle } from "../daten/profil";
import { Land, inhalte } from "../inhalte";
import { Kalenderdatum } from "../logik/datum";
import { Absatz, Auswahl, KeinErsatzHinweis, Knopf, Seite, Titel } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { TerminEingabe } from "../ui/TerminEingabe";
import { APP_NAME } from "../marke";

type Schritt = "willkommen" | "einwilligung" | "land" | "rolle" | "termin";
const REIHENFOLGE: Schritt[] = ["willkommen", "einwilligung", "land", "rolle", "termin"];

export default function Einstieg() {
  const { profil, einrichten } = useProfil();
  const router = useRouter();
  const [schritt, setSchritt] = useState<Schritt>("willkommen");
  const [einwilligungAm, setEinwilligungAm] = useState<string | null>(null);
  const [nachgefragt, setNachgefragt] = useState(false);
  const [land, setLand] = useState<Land | null>(null);
  const [rolle, setRolle] = useState<Rolle | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  const nr = REIHENFOLGE.indexOf(schritt);
  if (profil) return <Redirect href="/" />;
  const weiter = () => setSchritt(REIHENFOLGE[nr + 1]);
  const zurueck = () => setSchritt(REIHENFOLGE[nr - 1]);

  const fertig = async (termin: Kalenderdatum) => {
    if (!land || !rolle || !einwilligungAm) return;
    try {
      await einrichten({ land, rolle, termin, einwilligungAm });
      router.replace("/");
    } catch {
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  return (
    <Seite>
      <View style={s.oben}>
        {nr > 0 ? (
          <Text style={s.zurueck} onPress={zurueck} accessibilityRole="button">
            Zurück
          </Text>
        ) : (
          <View />
        )}
        <Text style={s.fortschritt}>
          {nr + 1} von {REIHENFOLGE.length}
        </Text>
      </View>

      {schritt === "willkommen" && (
        <>
          <Titel>Willkommen bei {APP_NAME}</Titel>
          <Absatz>Kugelzeit begleitet dich Woche für Woche durch deine Schwangerschaft: jeden Tag ein paar Minuten geprüftes Wissen, passend zu deiner Woche. Für dich und, wenn du magst, für dein:e Partner:in.</Absatz>
          <Absatz leise>Du brauchst kein Konto. Deine Angaben bleiben auf diesem Gerät.</Absatz>
          <Knopf titel="Los geht's" onPress={weiter} />
        </>
      )}

      {schritt === "einwilligung" && (
        <>
          <Titel>Deine Daten</Titel>
          <Absatz>Damit {APP_NAME} dir die passende Woche zeigen kann, speichern wir dein Land, deine Rolle und den Geburtstermin. Wenn du lernst, kommt dein Lernfortschritt dazu, also welche Lektionen du gemacht hast. Und falls du uns mitteilst, dass deine Schwangerschaft geendet hat, auch das, mit Datum. Weil es um eine Schwangerschaft geht, gelten diese Angaben als Gesundheitsdaten. Dafür brauchen wir deine ausdrückliche Einwilligung.</Absatz>
          <Absatz>Alles bleibt verschlüsselt auf diesem Gerät und landet nicht in Backups. Es gibt keine Werbung und kein Tracking. Du kannst alles jederzeit in den Einstellungen löschen.</Absatz>
          <Link href="/datenschutz" style={s.link}>
            Mehr zum Datenschutz
          </Link>
          {nachgefragt && (
            <View style={s.info}>
              <Absatz>Kein Problem. Ohne diese Angaben kann {APP_NAME} dir leider keine Woche zeigen. Es wurde nichts gespeichert. Du kannst jederzeit zurückkommen und einwilligen.</Absatz>
            </View>
          )}
          <Knopf
            titel="Ich willige ein"
            onPress={() => {
              setEinwilligungAm(new Date().toISOString());
              weiter();
            }}
          />
          <Knopf titel="Nicht jetzt" art="neben" onPress={() => setNachgefragt(true)} />
        </>
      )}

      {schritt === "land" && (
        <>
          <Titel>Wo lebst du?</Titel>
          <Absatz leise>Vorsorge, Hebammenleistungen und Notrufnummern sind je nach Land verschieden.</Absatz>
          <Auswahl<Land> optionen={inhalte.laender().map((l) => ({ wert: l.code, titel: l.name }))} wert={land} onWahl={setLand} />
          <Knopf titel="Weiter" onPress={weiter} deaktiviert={!land} />
        </>
      )}

      {schritt === "rolle" && (
        <>
          <Titel>Wer nutzt {APP_NAME}?</Titel>
          <Auswahl<Rolle>
            optionen={[
              { wert: "schwanger", titel: "Ich bin schwanger" },
              { wert: "partner", titel: "Mein:e Partner:in ist schwanger" },
            ]}
            wert={rolle}
            onWahl={setRolle}
          />
          <Knopf titel="Weiter" onPress={weiter} deaktiviert={!rolle} />
        </>
      )}

      {schritt === "termin" && (
        <>
          <Titel>Wann ist es so weit?</Titel>
          <TerminEingabe knopfTitel="Meine Woche anzeigen" onFertig={fertig} />
          {fehler && <Text style={s.fehler}>{fehler}</Text>}
          <KeinErsatzHinweis />
        </>
      )}

      <Link href="/notfall" style={s.notfall}>
        Warnzeichen & Notfall
      </Link>
    </Seite>
  );
}

const s = StyleSheet.create({
  oben: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 40 },
  zurueck: { color: farben.akzent, fontSize: 16 },
  fortschritt: { color: farben.textLeise, fontSize: 14 },
  link: { color: farben.akzent, fontSize: 16, textDecorationLine: "underline" },
  info: { backgroundColor: farben.flaeche, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: farben.rahmen },
  fehler: { color: farben.notfall, fontSize: 15 },
  notfall: { color: farben.notfall, fontSize: 15, textAlign: "center", marginTop: 12 },
});
