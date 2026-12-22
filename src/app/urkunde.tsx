import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { urkundeTeilen } from "../daten/urkundePdf";
import { urkundeHtml, urkundeText, urkundeTitel } from "../logik/urkunde";
import { Text, View } from "react-native";
import { FruehgeborenenHinweis } from "../ui/Fruehgeborene";
import { stile } from "../ui/thema";
import { useProfil } from "../daten/ProfilKontext";
import { datumLang } from "../logik/datum";
import { punkte } from "../logik/fortschritt";
import { istFruehgeburt } from "../logik/geburt";
import { geburtTexte } from "../logik/texte";
import { APP_NAME, KURS_NAME } from "../marke";
import { Absatz, Knopf, Seite } from "../ui/bausteine";
import { Blaetterregen } from "../ui/Blaetterregen";
import { Fruchtbild, Sproessling } from "../ui/Bild";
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
  // Nur direkt nach dem Eintragen, nicht bei jedem Ansehen.
  const { neu } = useLocalSearchParams<{ neu?: string }>();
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

  const ueberschrift = urkundeTitel(daten);
  const lob = urkundeText(daten);
  // Die letzten gesammelten Wachstumskarten als kleine Erinnerung.
  const karten = [...fortschritt.karten].sort((a, b) => a - b).slice(-5);
  const zuFrueh = istFruehgeburt(profil.termin, am);

  return (
    <View style={s.voll}>
      <Seite>
        <View style={s.urkunde} accessible accessibilityLabel={`Urkunde. ${ueberschrift}, geboren am ${datumLang(am)}. ${lob}`}>
          <View style={s.innen}>
            <Text style={s.klein}>Urkunde</Text>
            <View style={s.buehne}>
              <Sproessling stufe={3} laune="froh" groesse={124} />
            </View>
            <Text style={s.name}>{ueberschrift}</Text>
            <Text style={s.datum}>geboren am {datumLang(am)}</Text>
            {karten.length > 0 && (
              <View style={s.fruechte}>
                {karten.map((w) => (
                  <Fruchtbild key={w} woche={w} groesse={36} />
                ))}
              </View>
            )}
            <Text style={s.text}>{lob}</Text>
          </View>
        </View>

        {zuFrueh && (
          <FruehgeborenenHinweis land={profil.land} text={t.fruehchen} />
        )}

        <Knopf titel="Als PDF teilen oder drucken" art="neben" onPress={teilen} />
        {fehler && <Absatz>Das PDF hat nicht geklappt. Bitte versuch es noch einmal.</Absatz>}
        <Knopf titel="Zum Album" art="neben" onPress={() => router.push("/album")} />
        <Knopf titel="Fertig" onPress={() => router.replace("/")} />
      </Seite>
      {/* S-2: Nach einer Frühgeburt bleibt es ruhig. */}
      {neu && !zuFrueh && <Blaetterregen />}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  voll: { flex: 1 },
  urkunde: { padding: 6, borderRadius: radius.l, borderCurve: "continuous", borderWidth: 3, borderColor: farben.sonne, backgroundColor: farben.flaeche },
  innen: { alignItems: "center", gap: abstand.s, padding: abstand.l, borderRadius: radius.m, borderCurve: "continuous", borderWidth: 1, borderColor: farben.sonne },
  klein: { ...text.kleinBetont, letterSpacing: 2, textTransform: "uppercase", color: farben.textLeise },
  buehne: { width: 160, height: 160, borderRadius: 80, backgroundColor: farben.felder.rosa, alignItems: "center", justifyContent: "center", marginVertical: abstand.s },
  name: { ...text.riesig, fontSize: 34, lineHeight: 40, textAlign: "center" },
  datum: { ...text.betont, textAlign: "center" },
  fruechte: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: abstand.xs, marginTop: abstand.s },
  text: { ...text.normal, fontSize: 15, lineHeight: 21, textAlign: "center", marginTop: abstand.xs },
}));
