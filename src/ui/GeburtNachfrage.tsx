import { useRouter } from "expo-router";
import { Alert, StyleSheet } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { datumLang } from "../logik/datum";
import { endeEintrag, geburtTexte } from "../logik/texte";
import { Absatz, Karte, KeinErsatzHinweis, Knopf, Seite, Zwischentitel } from "./bausteine";
import { Kopfleiste } from "./Kopfleiste";
import { abstand } from "./stil";

/**
 * A-6: sanfte Nachfrage nach dem Termin. Neutral, ohne Glückwunsch, alle Antworten gleich gut erreichbar
 * (auch S-1). Ab 42+0 statt "Wir warten noch" die Terminkorrektur (dev-fragen F18.2).
 */
export function GeburtNachfrage({ ueberfaellig }: { ueberfaellig: boolean }) {
  const { profil, nochSchwanger } = useProfil();
  const router = useRouter();
  if (!profil) return null;
  const t = geburtTexte(profil.mehrlinge);

  return (
    <Karte style={s.karte}>
      <Zwischentitel>Wie ist es bei dir gerade?</Zwischentitel>
      <Absatz>
        Der errechnete Termin war am {datumLang(profil.termin)}. Wenn sich etwas verändert hat, kannst du es hier eintragen. Nur wenn du magst.
      </Absatz>
      {ueberfaellig && <Absatz>Bei Fragen oder Sorgen kannst du dich jederzeit an deine Hebamme oder ans Spital wenden.</Absatz>}
      <Knopf titel={t.eintrag} art="neben" onPress={() => router.push("/geburt")} />
      {ueberfaellig ? (
        <Knopf titel="Termin korrigieren" art="neben" onPress={() => router.push("/termin")} />
      ) : (
        <Knopf
          titel="Noch schwanger"
          art="neben"
          onPress={() => nochSchwanger().catch(() => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal."))}
        />
      )}
      <Knopf titel={endeEintrag(profil.rolle)} art="neben" onPress={() => router.push("/beenden")} />
    </Karte>
  );
}

/** Ab 42+0 ohne Meldung: keine Wocheninhalte, keine Baby-Grösse, nur die Nachfrage (dev-fragen F18.2). */
export function NachfrageSeite() {
  const router = useRouter();
  return (
    <Seite inTabs kopf={<Kopfleiste />}>
      <GeburtNachfrage ueberfaellig />
      <Knopf titel="Warnzeichen & Notfall" art="gefahr" symbol="telefon" onPress={() => router.push("/notfall")} />
      <KeinErsatzHinweis />
    </Seite>
  );
}

const s = StyleSheet.create({
  karte: { gap: abstand.m },
});
