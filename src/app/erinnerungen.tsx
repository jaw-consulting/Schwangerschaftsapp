import { Linking, View } from "react-native";
import { useEffect, useState } from "react";
import { benachrichtigungen } from "../daten/benachrichtigungen";
import { useProfil } from "../daten/ProfilKontext";
import { Erinnerung } from "../logik/erinnerung";
import { Absatz, Karte, Knopf, Seite } from "../ui/bausteine";
import { ErinnerungWahl } from "../ui/ErinnerungWahl";
import { abstand } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { stile } from "../ui/thema";

/** Erinnerungen jederzeit ändern oder ausschalten (A-5). Jede Änderung gilt sofort. */
export default function Erinnerungen() {
  const s = useStile();
  const { profil, erinnerung, erinnerungSetzen } = useProfil();
  const [gesperrt, setGesperrt] = useState(false);
  useEffect(() => {
    benachrichtigungen
      .erlaubt()
      .then((ja) => setGesperrt(!ja))
      .catch(() => {});
  }, []);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const aendern = async (e: Erinnerung) => {
    const erlaubt = await erinnerungSetzen(e).catch(() => false);
    setGesperrt(!erlaubt);
  };

  return (
    <Seite>
      <Absatz leise>Kurz, freundlich und ohne Druck. Pausen sind jederzeit in Ordnung.</Absatz>
      <ErinnerungWahl wert={erinnerung} onAenderung={aendern} />
      {gesperrt && (erinnerung.taeglich || erinnerung.neueWoche) && (
        <Karte style={s.hinweis}>
          <Absatz>Mitteilungen sind für diese App ausgeschaltet. Du kannst sie in den Einstellungen deines Handys erlauben.</Absatz>
          <View>
            <Knopf titel="Handy-Einstellungen öffnen" art="neben" onPress={() => Linking.openSettings()} />
          </View>
        </Karte>
      )}
    </Seite>
  );
}

const useStile = stile(({ farben }) => ({
  hinweis: { backgroundColor: farben.entwurfFlaeche, gap: abstand.m },
}));
