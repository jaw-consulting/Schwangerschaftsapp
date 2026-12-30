import { Link, Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ReactNode, useState } from "react";
import { Linking, Pressable, Text, useWindowDimensions, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Rolle } from "../daten/profil";
import { Land, inhalte } from "../inhalte";
import { Kalenderdatum } from "../logik/datum";
import { landAusZeitzone } from "../logik/land";
import { ERINNERUNG_AUS, Erinnerung } from "../logik/erinnerung";
import { ErinnerungWahl } from "../ui/ErinnerungWahl";
import { Absatz, Auswahl, Fuss, Karte, KeinErsatzHinweis, Knopf, Schalter, Seite, SymbolKnopf, Titel } from "../ui/bausteine";
import { Sproessling, Symbolname, Zeichen } from "../ui/Bild";
import { abstand, radius } from "../ui/stil";
import { TerminEingabe } from "../ui/TerminEingabe";
import { APP_NAME } from "../marke";
import { stile, useThema } from "../ui/thema";

type Schritt = "willkommen" | "einwilligung" | "person" | "termin" | "erinnerung";
const REIHENFOLGE: Schritt[] = ["willkommen", "einwilligung", "person", "termin", "erinnerung"];
/** Vorschlag im Angebot beim Einstieg. Eingeschaltet wird erst auf Knopfdruck (A-5: Standard aus). */
const VORSCHLAG: Erinnerung = { taeglich: true, stunde: 19, minute: 0, neueWoche: true };

export default function Einstieg() {
  const { text } = useThema();
  const s = useStile();
  const { profil, einrichten, erinnerungSetzen, sicherungEinwilligen } = useProfil();
  const router = useRouter();
  const { height } = useWindowDimensions();
  // QA Q-77: "Ich habe eine Sicherung" führt zuerst durch die aktuelle Einwilligung.
  const { sicherung } = useLocalSearchParams<{ sicherung?: string }>();
  const [mitSicherung, setMitSicherung] = useState(sicherung === "1");
  const [schritt, setSchritt] = useState<Schritt>(sicherung === "1" ? "einwilligung" : "willkommen");
  const [einwilligungAm, setEinwilligungAm] = useState<string | null>(null);
  const [nachgefragt, setNachgefragt] = useState(false);
  // Vorschlag aus der Zeitzone, sichtbar und änderbar.
  const [land, setLand] = useState<Land | null>(() => landAusZeitzone(Intl.DateTimeFormat().resolvedOptions().timeZone));
  const [rolle, setRolle] = useState<Rolle | null>(null);
  const [mehrlinge, setMehrlinge] = useState(false);
  const [vaterFakten, setVaterFakten] = useState(false);
  const [termin, setTermin] = useState<Kalenderdatum | null>(null);
  const [erinnerung, setErinnerung] = useState<Erinnerung>(VORSCHLAG);
  const [fehler, setFehler] = useState<string | null>(null);
  // QA Q-21: Mitteilungen vom System abgelehnt. Die Wahl bleibt gespeichert, der Hinweis erklärt, wie man sie erlaubt.
  const [abgelehnt, setAbgelehnt] = useState(false);

  // Q-30: Auf kleinen Bildschirmen schrumpft das Bild, damit der Text über dem Knopf Platz hat.
  const buehne = height < 640 ? 88 : Math.min(240, Math.round(height * 0.28));
  const nr = REIHENFOLGE.indexOf(schritt);
  if (profil) return <Redirect href="/" />;
  const weiter = () => setSchritt(REIHENFOLGE[nr + 1]);
  const zurueck = () => {
    setMitSicherung(false);
    setSchritt(REIHENFOLGE[nr - 1]);
  };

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
      await einrichten({ land, rolle, termin, einwilligungAm, vaterFakten, mehrlinge });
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
          <View
            style={s.schritte}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Schritt ${nr + 1} von ${REIHENFOLGE.length}`}
            aria-valuemin={1}
            aria-valuemax={REIHENFOLGE.length}
            aria-valuenow={nr + 1}
          >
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
          {schritt === "person" && <Knopf titel="Weiter" onPress={weiter} deaktiviert={!land || !rolle} />}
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
          {schritt === "willkommen" && (
            <Text
              accessibilityRole="link"
              style={s.sicherung}
              onPress={() => {
                setMitSicherung(true);
                setSchritt("einwilligung");
              }}
            >
              Ich habe eine Sicherung
            </Text>
          )}
          <Link href="/notfall" style={s.notfall}>
            Warnzeichen & Notfall
          </Link>
        </Fuss>
      }
    >
      {schritt === "willkommen" && (
        <View style={s.willkommen}>
          <View style={[s.buehne, { width: buehne, height: buehne }]}>
            <Sproessling stufe={2} groesse={buehne * 0.75} />
          </View>
          <Text style={[text.titel, s.zentriert]} accessibilityRole="header">
            Willkommen bei {APP_NAME}
          </Text>
          <View style={s.angebot}>
            <Angebot zeichen="woche">So wächst das Baby, dazu jede Woche kurze Lektionen</Angebot>
            <Angebot zeichen="lupe">Darf ich …? Antworten auf einen Blick</Angebot>
            <Angebot zeichen="telefon">Warnzeichen und Notruf griffbereit</Angebot>
          </View>
          <Text style={[text.klein, s.zentriert]}>Du brauchst kein Konto. Deine Angaben bleiben auf diesem Gerät.</Text>
        </View>
      )}

      {schritt === "einwilligung" && (
        <>
          <Titel>Deine Daten</Titel>
          <Absatz>Damit {APP_NAME} dir die passende Woche zeigen kann, speichern wir:</Absatz>
          <Karte>
            <Punkt>Land, Rolle und Geburtstermin</Punkt>
            <Punkt>deine Auswahl: Fakten zum Vater, Zwillinge oder mehr, Uhrzeit deiner Erinnerungen</Punkt>
            <Punkt>welche Lektionen du gemacht hast</Punkt>
            <Punkt>falls du sie nutzt: deine Einträge im Brief ans Baby, deine Fragen für den Arzttermin mit Antworten, deine Geburtswünsche und deine Haken in der Kliniktasche</Punkt>
            <Punkt>falls du es uns mitteilst: dass deine Schwangerschaft geendet hat, mit Datum</Punkt>
            <Punkt>nach der Geburt, falls du es einträgst: Geburtsdatum und freiwillig den Namen des Babys, nur für die Urkunde</Punkt>
          </Karte>
          <Absatz>Das sind Gesundheitsdaten. Dafür brauchen wir deine ausdrückliche Einwilligung.</Absatz>
          <Absatz>Alles bleibt verschlüsselt auf diesem Gerät und kommt nicht in Backups. Keine Werbung, kein Tracking. Du kannst alles jederzeit in den Einstellungen löschen.</Absatz>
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
              const am = new Date().toISOString();
              if (mitSicherung) {
                sicherungEinwilligen();
                router.push("/sicherung");
                return;
              }
              setEinwilligungAm(am);
              weiter();
            }}
          />
          <Knopf titel="Nicht jetzt" art="neben" onPress={() => setNachgefragt(true)} />
        </>
      )}

      {schritt === "person" && (
        <>
          <Titel>Kurz zu dir</Titel>
          <Auswahl<Rolle>
            optionen={[
              { wert: "schwanger", titel: "Ich bin schwanger" },
              { wert: "partner", titel: "Mein:e Partner:in ist schwanger" },
            ]}
            wert={rolle}
            onWahl={setRolle}
            beschriftung="Deine Rolle"
          />
          <View style={s.gruppe}>
            <Text style={text.betont}>Wo lebst du?</Text>
            <View style={s.laender} accessibilityRole="radiogroup" accessibilityLabel="Wo lebst du?">
              {inhalte.laender().map((l) => (
                <Pressable
                  key={l.code}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: land === l.code }}
                  onPress={() => setLand(l.code)}
                  style={({ pressed }) => [s.land, land === l.code && s.landAktiv, pressed && s.gedrueckt]}
                >
                  <Text style={text.kleinBetont}>{l.name}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={text.klein}>Notrufnummer und Vorsorge sind je Land verschieden.</Text>
          </View>
          <Schalter titel="Wochenfakten auch zum Vater" beschreibung="Fakten zu Mutter und Kind siehst du immer." an={vaterFakten} onAenderung={setVaterFakten} />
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
            zusatz={<Schalter titel="Wir erwarten Zwillinge oder mehr" an={mehrlinge} onAenderung={setMehrlinge} />}
          />
          <KeinErsatzHinweis />
        </>
      )}

      {schritt === "erinnerung" && (
        <>
          <Titel>Magst du eine sanfte Erinnerung?</Titel>
          <Absatz leise>Zur Uhrzeit, die dir passt, und jederzeit ausschaltbar. Pausen sind immer in Ordnung.</Absatz>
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

/** Eine Zeile auf der Willkommensseite: was die App kann (Testkunden T-51). */
function Angebot({ zeichen, children }: { zeichen: Symbolname; children: string }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <View style={s.punkt}>
      <Zeichen name={zeichen} farbe={farben.akzent} />
      <Text style={s.punktText}>{children}</Text>
    </View>
  );
}

function Punkt({ children }: { children: ReactNode }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <View style={s.punkt}>
      <Zeichen name="haken" farbe={farben.akzent} groesse={22} stark />
      <Text style={s.punktText}>{children}</Text>
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  gruppe: { gap: abstand.m },
  laender: { flexDirection: "row", flexWrap: "wrap", gap: abstand.s },
  land: { flexGrow: 1, minHeight: 48, justifyContent: "center", alignItems: "center", paddingHorizontal: abstand.m, borderRadius: radius.m, borderCurve: "continuous", borderWidth: 2, borderColor: farben.rahmen, backgroundColor: farben.flaeche },
  landAktiv: { borderColor: farben.akzent, backgroundColor: farben.akzentFlaeche },
  gedrueckt: { opacity: 0.65 },
  kopf: { flexDirection: "row", alignItems: "center", paddingHorizontal: abstand.s, minHeight: 52 },
  platz: { width: 44, height: 44 },
  schritte: { flex: 1, flexDirection: "row", justifyContent: "center", gap: 6 },
  schritt: { width: 28, height: 8, borderRadius: 4, backgroundColor: farben.rahmen },
  schrittDa: { backgroundColor: farben.spross },
  willkommen: { flex: 1, alignItems: "center", justifyContent: "center", gap: abstand.l },
  buehne: { borderRadius: radius.voll, backgroundColor: farben.felder.himmel, alignItems: "center", justifyContent: "center" },
  angebot: { gap: abstand.s, alignSelf: "stretch", paddingHorizontal: abstand.s },
  zentriert: { textAlign: "center" },
  punkt: { flexDirection: "row", gap: abstand.m },
  punktText: { ...text.normal, flex: 1 },
  link: { ...text.betont, color: farben.akzent, textDecorationLine: "underline", paddingVertical: 10 },
  info: { backgroundColor: farben.akzentFlaeche },
  fehler: { ...text.betont, color: farben.notfall },
  notfall: { ...text.kleinBetont, color: farben.notfall, textAlign: "center", paddingVertical: 12 },
  sicherung: { ...text.kleinBetont, color: farben.akzent, textAlign: "center", paddingVertical: 12 },
}));
