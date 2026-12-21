import { useRouter } from "expo-router";
import { useState } from "react";
import { urkundeTeilen } from "../daten/urkundePdf";
import { urkundeHtml, urkundeText, urkundeTitel } from "../logik/urkunde";
import { Text, View } from "react-native";
import { stile } from "../ui/thema";
import { useProfil } from "../daten/ProfilKontext";
import { alsText } from "../logik/datum";
import { punkte } from "../logik/fortschritt";
import { istFruehgeburt } from "../logik/geburt";
import { geburtTexte } from "../logik/texte";
import { APP_NAME, KURS_NAME } from "../marke";
import { Absatz, Karte, Knopf, Seite } from "../ui/bausteine";
import { Sproessling } from "../ui/Bild";
import { abstand, radius } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

/**
 * F-08 / A-6: persönliche Urkunde mit Babyname und Geburtsdatum, auf diesem Gerät.
 * Die Fassung "für beide Eltern" folgt mit der Partner-Verknüpfung (F-07). PDF offen (dev-fragen F18.5).
 */
export default function Urkunde() {
  const s = useStile();
  const [fehler, setFehler] = useState(false);
  const { profil, fortschritt } = useProfil();
  const router = useRouter();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm || !profil.geburt) return <ZumStart />;
  const { am, name } = profil.geburt;
  const lektionen = Object.keys(fortschritt.lektionen).length;
  const t = geburtTexte(profil.mehrlinge);
  const daten = { name, am, mehrlinge: profil.mehrlinge, lektionen, punkte: punkte(fortschritt), kurs: KURS_NAME, app: APP_NAME };
  const teilen = async () => {
    setFehler(false);
    try {
      await urkundeTeilen(urkundeHtml(daten));
    } catch {
      setFehler(true);
    }
  };

  return (
    <Seite>
      <View style={s.urkunde} accessible accessibilityLabel={`Urkunde. ${name ?? ""} geboren am ${alsText(am)}.`}>
        <Text style={s.klein}>Urkunde</Text>
        <Sproessling stufe={3} laune="froh" groesse={110} />
        <Text style={s.name}>{urkundeTitel(daten)}</Text>
        <Text style={s.datum}>geboren am {alsText(am)}</Text>
        <View style={s.linie} />
        <Text style={s.text}>{urkundeText(daten)}</Text>
      </View>

      {istFruehgeburt(profil.termin, am) && (
        <Karte>
          <Absatz>{t.fruehchen}</Absatz>
        </Karte>
      )}

      <Knopf titel="Als PDF teilen oder drucken" art="neben" onPress={teilen} />
      {fehler && <Absatz>Das PDF hat nicht geklappt. Bitte versuch es noch einmal.</Absatz>}
      <Knopf titel="Zum Album" art="neben" onPress={() => router.push("/album")} />
      <Knopf titel="Fertig" onPress={() => router.replace("/")} />
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  urkunde: {
    alignItems: "center",
    gap: abstand.s,
    padding: abstand.xl,
    borderRadius: radius.l,
    borderWidth: 3,
    borderColor: farben.sonne,
    backgroundColor: farben.flaeche,
  },
  klein: { ...text.kleinBetont, letterSpacing: 2, textTransform: "uppercase", color: farben.textLeise },
  name: { ...text.titel, textAlign: "center" },
  datum: { ...text.betont, textAlign: "center" },
  linie: { alignSelf: "stretch", height: 1, backgroundColor: farben.rahmen, marginVertical: abstand.s },
  text: { ...text.normal, textAlign: "center" },
}));
