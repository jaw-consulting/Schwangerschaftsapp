import { Link, useRouter } from "expo-router";
import { Text, View } from "react-native";
import { FruehgeborenenHinweis } from "./Fruehgeborene";
import { Kopfleiste } from "./Kopfleiste";
import { stile } from "./thema";
import { useProfil } from "../daten/ProfilKontext";
import { datumLang } from "../logik/datum";
import { istFruehgeburt, WOCHENBETT_WARNZEICHEN } from "../logik/geburt";
import { geburtTexte, verlustTexte } from "../logik/texte";
import { Absatz, Karte, KeinErsatzHinweis, Knopf, Seite, Zeilengruppe } from "./bausteine";
import { Sproessling } from "./Bild";
import { BriefKarte } from "./BriefKarte";
import { FragenKarte } from "./FragenKarte";
import { TaschenKarte } from "./TaschenKarte";
import { abstand } from "./stil";

/**
 * A-6: Startseite nach der Geburt (dev-fragen F18.3). Keine Wocheninhalte, keine Erinnerungen,
 * Urkunde und Album, alle Lektionen bleiben freiwillig lesbar (S-2). Kein Verkaufsangebot, solange keins bestätigt ist.
 */
export function NachGeburt() {
  const s = useStile();
  const { profil } = useProfil();
  const router = useRouter();
  if (!profil?.geburt) return null;
  const { am, name } = profil.geburt;
  const t = geburtTexte(profil.mehrlinge);

  return (
    <Seite inTabs kopf={<Kopfleiste />}>
      <View style={s.kopf}>
        <View style={s.kreis}>
          <Sproessling stufe={3} laune="froh" groesse={110} />
        </View>
        <Text style={s.titel} accessibilityRole="header">
          {name ? `Willkommen, ${name}` : "Herzlichen Glückwunsch"}
        </Text>
        <Text style={s.datum}>geboren am {datumLang(am)}</Text>
      </View>

      {istFruehgeburt(profil.termin, am) && (
        <FruehgeborenenHinweis land={profil.land} text={t.fruehchen} />
      )}

      <Knopf titel="Urkunde ansehen" onPress={() => router.push("/urkunde")} />
      <Knopf titel="Warnzeichen nach der Geburt" art="gefahr" onPress={() => router.push(`/lektion/${WOCHENBETT_WARNZEICHEN[profil.rolle]}`)} />
      <Knopf titel="Album ansehen" art="neben" onPress={() => router.push("/album")} />
      <BriefKarte />
      <Zeilengruppe>
        <FragenKarte />
        <TaschenKarte />
      </Zeilengruppe>
      <Karte>
        <Absatz>Alle Lektionen bleiben für dich offen. Lies gern nach, wann immer du Zeit und Lust hast.</Absatz>
        <Knopf titel="Zum Lernpfad" art="neben" onPress={() => router.push("/pfad")} />
      </Karte>
      <KeinErsatzHinweis />
      <Link href="/beenden" style={s.leise}>
        {verlustTexte(profil.mehrlinge).eintrag}
      </Link>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  kopf: { alignItems: "center", gap: abstand.s },
  kreis: { width: 160, height: 160, borderRadius: 80, alignItems: "center", justifyContent: "center", backgroundColor: farben.felder.rosa },
  titel: { ...text.titel, textAlign: "center" },
  datum: { ...text.betont, textAlign: "center" },
  leise: { ...text.kleinBetont, color: farben.textLeise, textAlign: "center", paddingVertical: abstand.m },
}));
