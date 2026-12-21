import { Link, Redirect, useRouter } from "expo-router";
import { ReactNode, useState } from "react";
import { Linking, StyleSheet, Switch, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Rolle } from "../daten/profil";
import { Land, inhalte } from "../inhalte";
import { Kalenderdatum } from "../logik/datum";
import { ERINNERUNG_AUS, Erinnerung } from "../logik/erinnerung";
import { ErinnerungWahl } from "../ui/ErinnerungWahl";
import { Absatz, Auswahl, Fuss, Karte, KeinErsatzHinweis, Knopf, Seite, SymbolKnopf, Titel } from "../ui/bausteine";
import { Sproessling, Zeichen } from "../ui/Bild";
import { farben } from "../ui/farben";
import { abstand, text } from "../ui/stil";
import { TerminEingabe } from "../ui/TerminEingabe";
import { APP_NAME } from "../marke";

type Schritt = "willkommen" | "einwilligung" | "land" | "rolle" | "vaterfakt" | "termin" | "erinnerung";
const REIHENFOLGE: Schritt[] = ["willkommen", "einwilligung", "land", "rolle", "vaterfakt", "termin", "erinnerung"];
/** Vorschlag im Angebot beim Einstieg. Eingeschaltet wird erst auf Knopfdruck (A-5: Standard aus). */
const VORSCHLAG: Erinnerung = { taeglich: true, stunde: 19, minute: 0, neueWoche: true };

export default function Einstieg() {
  const { profil, einrichten, erinnerungSetzen } = useProfil();
  const router = useRouter();
  const [schritt, setSchritt] = useState<Schritt>("willkommen");
  const [einwilligungAm, setEinwilligungAm] = useState<string | null>(null);
  const [nachgefragt, setNachgefragt] = useState(false);
  const [land, setLand] = useState<Land | null>(null);
  const [rolle, setRolle] = useState<Rolle | null>(null);
  /** null = übersprungen, dann erscheinen keine Fakten zum Vater. */
  const [mehrlinge, setMehrlinge] = useState(false);
  const [vaterFakten, setVaterFakten] = useState<"ja" | "nein" | null>(null);
  const [termin, setTermin] = useState<Kalenderdatum | null>(null);
  const [erinnerung, setErinnerung] = useState<Erinnerung>(VORSCHLAG);
  const [fehler, setFehler] = useState<string | null>(null);
  // QA Q-21: Mitteilungen vom System abgelehnt. Die Wahl bleibt gespeichert, der Hinweis erklärt, wie man sie erlaubt.
  const [abgelehnt, setAbgelehnt] = useState(false);

  const nr = REIHENFOLGE.indexOf(schritt);
  if (profil) return <Redirect href="/" />;
  const weiter = () => setSchritt(REIHENFOLGE[nr + 1]);
  const zurueck = () => setSchritt(REIHENFOLGE[nr - 1]);

  const fertig = async (wahl: Erinnerung) => {
    if (!land || !rolle || !einwilligungAm || !termin) return;
    try {
      if (!abgelehnt) {
        const erlaubt = await erinnerungSetzen(wahl);
        if (!erlaubt) {
          setAbgelehnt(true);
          return;
        }
      }
      await einrichten({ land, rolle, termin, einwilligungAm, vaterFakten: vaterFakten === "ja", mehrlinge });
      router.replace("/");
    } catch {
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  return (
    <Seite
      kopf={
        <View style={s.kopf}>
          {nr > 0 ? <SymbolKnopf name="zurueck" titel="Zurück" onPress={zurueck} /> : <View style={s.platz} />}
          <View style={s.schritte} accessible accessibilityLabel={`Schritt ${nr + 1} von ${REIHENFOLGE.length}`}>
            {REIHENFOLGE.map((r, i) => (
              <View key={r} style={[s.schritt, i <= nr && s.schrittDa]} />
            ))}
          </View>
          <View style={s.platz} />
        </View>
      }
      fuss={
        <Fuss>
          {schritt === "willkommen" && <Knopf titel="Los geht's" onPress={weiter} />}
          {schritt === "land" && <Knopf titel="Weiter" onPress={weiter} deaktiviert={!land} />}
          {schritt === "rolle" && <Knopf titel="Weiter" onPress={weiter} deaktiviert={!rolle} />}
          {schritt === "vaterfakt" && <Knopf titel={vaterFakten ? "Weiter" : "Überspringen"} art={vaterFakten ? "haupt" : "neben"} onPress={weiter} />}
          {schritt === "erinnerung" && (
            <>
              {abgelehnt ? (
                <>
                  <Knopf titel="Weiter" onPress={() => fertig(erinnerung)} />
                  <Knopf titel="Handy-Einstellungen öffnen" art="neben" onPress={() => Linking.openSettings()} />
                </>
              ) : (
                <>
                  <Knopf titel={erinnerung.taeglich || erinnerung.neueWoche ? "Erinnerung einschalten" : "Weiter"} onPress={() => fertig(erinnerung)} />
                  <Knopf titel="Nicht jetzt" art="neben" onPress={() => fertig(ERINNERUNG_AUS)} />
                </>
              )}
            </>
          )}
          <Link href="/notfall" style={s.notfall}>
            Warnzeichen & Notfall
          </Link>
        </Fuss>
      }
    >
      {schritt === "willkommen" && (
        <View style={s.willkommen}>
          <View style={s.buehne}>
            <Sproessling stufe={2} groesse={210} />
          </View>
          <Titel>Willkommen bei {APP_NAME}</Titel>
          <Text style={s.mittig}>Kugelzeit begleitet dich Woche für Woche durch deine Schwangerschaft: jeden Tag ein paar Minuten geprüftes Wissen, passend zu deiner Woche. Für dich und, wenn du magst, für dein:e Partner:in.</Text>
          <Text style={[text.klein, s.zentriert]}>Du brauchst kein Konto. Deine Angaben bleiben auf diesem Gerät.</Text>
        </View>
      )}

      {schritt === "einwilligung" && (
        <>
          <Titel>Deine Daten</Titel>
          <Absatz>Damit {APP_NAME} dir die passende Woche zeigen kann, speichern wir:</Absatz>
          <Karte>
            <Punkt>dein Land, deine Rolle und den Geburtstermin</Punkt>
            <Punkt>ob du auch Fakten zum Vater sehen möchtest</Punkt>
            <Punkt>falls du es angibst: dass ihr Zwillinge oder mehr erwartet</Punkt>
            <Punkt>wenn du lernst: deinen Lernfortschritt, also welche Lektionen du gemacht hast</Punkt>
            <Punkt>falls du es uns mitteilst: dass deine Schwangerschaft geendet hat, mit Datum</Punkt>
            <Punkt>falls du sie einschaltest: die Uhrzeit deiner Erinnerungen</Punkt>
          </Karte>
          <Absatz>Weil es um eine Schwangerschaft geht, gelten diese Angaben als Gesundheitsdaten. Dafür brauchen wir deine ausdrückliche Einwilligung.</Absatz>
          <Absatz>Alles bleibt verschlüsselt auf diesem Gerät und landet nicht in Backups. Es gibt keine Werbung und kein Tracking. Du kannst alles jederzeit in den Einstellungen löschen.</Absatz>
          <Link href="/datenschutz" style={s.link}>
            Mehr zum Datenschutz
          </Link>
          {nachgefragt && (
            <Karte style={s.info}>
              <Absatz>Kein Problem. Ohne diese Angaben kann {APP_NAME} dir leider keine Woche zeigen. Es wurde nichts gespeichert. Du kannst jederzeit zurückkommen und einwilligen.</Absatz>
            </Karte>
          )}
          {/* Knöpfe am Textende statt im Fuss: Man sieht alles, bevor man einwilligt (QA Q-17). */}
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
        </>
      )}

      {schritt === "vaterfakt" && (
        <>
          <Titel>Welche Wochenfakten magst du?</Titel>
          <Absatz leise>Jede Woche gibt es kleine Fakten zum Körper. Du kannst das jederzeit in den Einstellungen ändern.</Absatz>
          <Auswahl
            optionen={[
              { wert: "nein", titel: "Zu Mutter und Kind" },
              { wert: "ja", titel: "Zu Mutter, Vater und Kind" },
            ]}
            wert={vaterFakten}
            onWahl={setVaterFakten}
          />
        </>
      )}

      {schritt === "termin" && (
        <>
          <Titel>Wann ist es so weit?</Titel>
          <TerminEingabe
            knopfTitel="Weiter"
            onFertig={(t) => {
              setTermin(t);
              weiter();
            }}
            zusatz={
              <View style={s.mehrlinge}>
                <Text style={[text.normal, s.voll]}>Wir erwarten Zwillinge oder mehr</Text>
                <Switch accessibilityLabel="Wir erwarten Zwillinge oder mehr" value={mehrlinge} onValueChange={setMehrlinge} trackColor={{ true: farben.akzent }} />
              </View>
            }
          />
          <KeinErsatzHinweis />
        </>
      )}

      {schritt === "erinnerung" && (
        <>
          <Titel>Magst du eine sanfte Erinnerung?</Titel>
          <Absatz leise>Ein kurzer Gruss zur Uhrzeit, die dir passt. Ohne Druck: Pausen sind jederzeit in Ordnung. Du kannst das in den Einstellungen jederzeit ändern oder ausschalten.</Absatz>
          {abgelehnt ? (
            <Karte style={s.info}>
              <Absatz>Mitteilungen sind für {APP_NAME} gerade ausgeschaltet. Deine Wahl ist gespeichert. Sobald du Mitteilungen in den Einstellungen deines Handys erlaubst, kommen die Erinnerungen.</Absatz>
            </Karte>
          ) : (
            <ErinnerungWahl wert={erinnerung} onAenderung={setErinnerung} />
          )}
          {fehler && <Text style={s.fehler}>{fehler}</Text>}
        </>
      )}
    </Seite>
  );
}

function Punkt({ children }: { children: ReactNode }) {
  return (
    <View style={s.punkt}>
      <Zeichen name="haken" farbe={farben.akzent} groesse={22} stark />
      <Text style={s.punktText}>{children}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  mehrlinge: { flexDirection: "row", alignItems: "center", gap: abstand.m },
  voll: { flex: 1 },
  kopf: { flexDirection: "row", alignItems: "center", paddingHorizontal: abstand.s, minHeight: 52 },
  platz: { width: 44, height: 44 },
  schritte: { flex: 1, flexDirection: "row", justifyContent: "center", gap: 6 },
  schritt: { width: 28, height: 8, borderRadius: 4, backgroundColor: farben.rahmen },
  schrittDa: { backgroundColor: farben.spross },
  willkommen: { flex: 1, alignItems: "center", justifyContent: "center", gap: abstand.l },
  buehne: { width: 280, height: 280, borderRadius: 140, backgroundColor: "#CBE6F5", alignItems: "center", justifyContent: "center" },
  mittig: { ...text.normal, textAlign: "center" },
  zentriert: { textAlign: "center" },
  punkt: { flexDirection: "row", gap: abstand.m },
  punktText: { ...text.normal, flex: 1 },
  link: { ...text.betont, color: farben.akzent, textDecorationLine: "underline" },
  info: { backgroundColor: farben.akzentFlaeche },
  fehler: { ...text.betont, color: farben.notfall },
  notfall: { ...text.kleinBetont, color: farben.notfall, textAlign: "center", paddingVertical: abstand.xs },
});
