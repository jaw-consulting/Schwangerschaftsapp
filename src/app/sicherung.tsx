import { getRandomBytes } from "expo-crypto";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { sicherungTeilen, sicherungWaehlen } from "../daten/sicherungsDatei";
import { entschluesseln, PASSWORT_MIN, SicherungsFehler, SicherungsInhalt, sicherungsDateiname, verschluesseln } from "../logik/sicherung";
import { alsText, heute } from "../logik/datum";
import { Absatz, Karte, Knopf, Seite, Zwischentitel } from "../ui/bausteine";
import { abstand, radius, schrift } from "../ui/stil";
import { stile, useThema } from "../ui/thema";

type Einspielen = { schritt: "aus" } | { schritt: "passwort"; datei: string } | { schritt: "ersetzen"; inhalt: SicherungsInhalt };

/**
 * Wunsch Testkundschaft: Sicherung für den Handywechsel, ohne Server. Erstellen braucht ein Passwort (mindestens 8 Zeichen);
 * die Datei geht über das Teilen-Menü dorthin, wo man sie wiederfindet. Einspielen ersetzt alle Daten, nach Rückfrage.
 */
export default function Sicherung() {
  const s = useStile();
  const { farben } = useThema();
  const router = useRouter();
  const { profil, sicherungSammeln, sicherungEinspielen } = useProfil();
  // QA Q-77: Ohne Profil kommt man nur über die Einwilligung im Einstieg hierher; sie wird mit eingespielt.
  const { einwilligung } = useLocalSearchParams<{ einwilligung?: string }>();
  const einwilligungOk = typeof einwilligung === "string" && !Number.isNaN(Date.parse(einwilligung)) ? einwilligung : undefined;
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwEin, setPwEin] = useState("");
  const [arbeitet, setArbeitet] = useState<null | string>(null);
  const [meldung, setMeldung] = useState<{ text: string; fehler?: boolean } | null>(null);
  const [ein, setEin] = useState<Einspielen>({ schritt: "aus" });
  const [zeigen, setZeigen] = useState(false);

  const erstellen = async () => {
    setMeldung(null);
    setArbeitet("Sicherung wird verschlüsselt …");
    try {
      const datei = await verschluesseln(await sicherungSammeln(), pw1, getRandomBytes);
      setArbeitet(null);
      await sicherungTeilen(datei, sicherungsDateiname(new Date()));
      setPw1("");
      setPw2("");
      setMeldung({ text: `Sicherung vom ${alsText(heute())} erstellt. Leg sie dort ab, wo du sie auf dem neuen Handy wiederfindest.` });
    } catch {
      setMeldung({ text: "Die Sicherung hat nicht geklappt. Bitte versuch es noch einmal.", fehler: true });
    } finally {
      setArbeitet(null);
    }
  };

  const waehlen = async () => {
    setMeldung(null);
    try {
      const datei = await sicherungWaehlen();
      if (datei) setEin({ schritt: "passwort", datei });
    } catch {
      setMeldung({ text: "Die Datei liess sich nicht öffnen.", fehler: true });
    }
  };

  const oeffnen = async () => {
    if (ein.schritt !== "passwort") return;
    setMeldung(null);
    setArbeitet("Sicherung wird geöffnet …");
    try {
      const inhalt = await entschluesseln(ein.datei, pwEin);
      setPwEin("");
      if (profil) setEin({ schritt: "ersetzen", inhalt });
      else await zurueck(inhalt);
    } catch (e) {
      const grund = e instanceof SicherungsFehler ? e.grund : "format";
      setMeldung({ text: grund === "passwort" ? "Das Passwort passt nicht zu dieser Sicherung." : "Das ist keine gültige Sicherung von Sprössling.", fehler: true });
    } finally {
      setArbeitet(null);
    }
  };

  const zurueck = async (inhalt: SicherungsInhalt) => {
    setArbeitet("Daten werden eingespielt …");
    try {
      const mitteilungenOk = await sicherungEinspielen(inhalt, profil ? undefined : einwilligungOk);
      router.replace("/");
      if (!mitteilungenOk)
        Alert.alert("Erinnerungen", "Deine Erinnerungen sind eingestellt, aber Sprössling darf auf diesem Handy noch keine Mitteilungen senden. Du kannst das in den Einstellungen des Handys erlauben.");
    } catch {
      setMeldung({ text: "Das Einspielen hat nicht geklappt. Bitte versuch es noch einmal.", fehler: true });
      setEin({ schritt: "aus" });
    } finally {
      setArbeitet(null);
    }
  };

  const feld = (wert: string, setzen: (t: string) => void, label: string, platzhalter: string) => (
    <TextInput
      value={wert}
      onChangeText={setzen}
      secureTextEntry={!zeigen}
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="password"
      placeholder={platzhalter}
      placeholderTextColor={farben.textLeise}
      accessibilityLabel={label}
      style={s.feld}
    />
  );

  // Testkunden T-70: Passwort anzeigen, damit man sich nicht vertippt.
  const anzeigen = (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: zeigen }} onPress={() => setZeigen(!zeigen)} style={s.anzeigen}>
      <Text style={s.anzeigenText}>{zeigen ? "Passwort verbergen" : "Passwort anzeigen"}</Text>
    </Pressable>
  );

  const pwOk = pw1.length >= PASSWORT_MIN && pw1 === pw2;

  if (!profil && !einwilligungOk && ein.schritt === "aus" && !arbeitet) return <Redirect href={{ pathname: "/einstieg", params: { sicherung: "1" } }} />;
  return (
    <Seite>
      <Absatz>Mit einer Sicherung nimmst du deine Daten auf ein neues Handy mit. Es gibt keinen Server: Die Datei liegt nur dort, wo du sie ablegst.</Absatz>

      {meldung && (
        <View style={[s.meldung, meldung.fehler && s.meldungFehler]} accessibilityLiveRegion="polite">
          <Text style={s.meldungText}>{meldung.text}</Text>
        </View>
      )}
      {arbeitet && (
        <View style={s.arbeitet} accessibilityLiveRegion="polite">
          <ActivityIndicator color={farben.akzent} />
          <Text style={s.leise}>{arbeitet}</Text>
        </View>
      )}

      {profil && (
        <View style={s.gruppe}>
          <Zwischentitel>Sicherung erstellen</Zwischentitel>
          <Karte style={s.warnung}>
            <Text style={s.warnText}>Merk dir das Passwort gut. Ohne Passwort lässt sich die Sicherung nicht öffnen, und niemand kann es zurücksetzen, auch wir nicht.</Text>
          </Karte>
          {feld(pw1, setPw1, "Passwort für die Sicherung", `Passwort, mindestens ${PASSWORT_MIN} Zeichen`)}
          {feld(pw2, setPw2, "Passwort wiederholen", "Passwort wiederholen")}
          {anzeigen}
          {pw2.length > 0 && pw1 !== pw2 && <Text style={s.leise}>Die Passwörter sind noch nicht gleich.</Text>}
          <Knopf titel="Sicherung erstellen" onPress={erstellen} deaktiviert={!pwOk || !!arbeitet} />
        </View>
      )}

      <View style={s.gruppe}>
        <Zwischentitel>Sicherung einspielen</Zwischentitel>
        {ein.schritt === "aus" && (
          <>
            <Absatz leise>{profil ? "Ersetzt alle Daten auf diesem Handy durch die Sicherung." : "Hast du Sprössling vorher auf einem anderen Handy genutzt? Hol deine Daten hierher."}</Absatz>
            <Knopf titel="Sicherungsdatei wählen" art="neben" onPress={waehlen} deaktiviert={!!arbeitet} />
          </>
        )}
        {ein.schritt === "passwort" && (
          <>
            {feld(pwEin, setPwEin, "Passwort der Sicherung", "Passwort der Sicherung")}
            {anzeigen}
            <Knopf titel="Sicherung öffnen" onPress={oeffnen} deaktiviert={!pwEin || !!arbeitet} />
            <Knopf titel="Abbrechen" art="neben" onPress={() => setEin({ schritt: "aus" })} />
          </>
        )}
        {ein.schritt === "ersetzen" && (
          <>
            <Absatz>
              Sicherung vom {alsText(heute(new Date(ein.inhalt.erstelltAm)))}. Beim Einspielen werden alle Daten auf diesem Handy ersetzt, auch dein Lernfortschritt und deine Einträge. Das lässt
              sich nicht rückgängig machen.
            </Absatz>
            <Knopf titel="Ja, Daten ersetzen" art="gefahr" onPress={() => zurueck(ein.inhalt)} deaktiviert={!!arbeitet} />
            <Knopf titel="Abbrechen" art="neben" onPress={() => setEin({ schritt: "aus" })} />
          </>
        )}
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  gruppe: { gap: abstand.s },
  feld: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.m,
    borderCurve: "continuous",
    paddingHorizontal: 14,
    fontFamily: schrift.text,
    fontSize: 17,
    color: farben.text,
    backgroundColor: farben.flaeche,
  },
  warnung: { backgroundColor: farben.entwurfFlaeche },
  warnText: { ...text.betont, color: farben.text },
  meldung: { padding: abstand.m, borderRadius: radius.m, backgroundColor: farben.gutFlaeche },
  meldungFehler: { backgroundColor: farben.notfallFlaeche },
  meldungText: text.betont,
  arbeitet: { flexDirection: "row", alignItems: "center", gap: abstand.s },
  leise: text.klein,
  anzeigen: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  anzeigenText: { ...text.kleinBetont, color: farben.akzent },
}));
