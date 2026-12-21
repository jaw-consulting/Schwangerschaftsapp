import { useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { endeTitel, verlustTexte } from "../logik/texte";
import { Absatz, Knopf, Seite, Titel } from "../ui/bausteine";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { APP_NAME } from "../marke";
import { useThema } from "../ui/thema";

/** S-1: Bestätigung ohne Begründungspflicht. */
export default function Beenden() {
  const { farben, text } = useThema();
  const { profil, schwangerschaftBeenden } = useProfil();
  const router = useRouter();
  const [fehler, setFehler] = useState(false);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const bestaetigen = async () => {
    try {
      await schwangerschaftBeenden();
      if (router.canDismiss()) router.dismissAll();
      router.replace("/");
    } catch {
      setFehler(true);
    }
  };

  return (
    <Seite>
      {profil.geburt ? (
        <>
          <Titel>{verlustTexte(profil.mehrlinge).titel}</Titel>
          <Absatz>Wenn du das bestätigst, zeigt {APP_NAME} keine Glückwünsche, keine Urkunde und keine Baby-Inhalte mehr und schickt dir nichts mehr. Du musst nichts erklären.</Absatz>
        </>
      ) : (
        <>
          <Titel>{endeTitel(profil.rolle)}</Titel>
          <Absatz>Wenn du das bestätigst, zeigt {APP_NAME} keine Wochen- und Baby-Inhalte mehr und schickt dir nichts mehr. Du musst nichts erklären.</Absatz>
        </>
      )}
      <Absatz leise>Deine Daten werden dabei nicht gelöscht. Was mit ihnen passiert, entscheidest du danach in Ruhe.</Absatz>
      <Knopf titel="Ja, bestätigen" onPress={bestaetigen} />
      <Knopf titel="Abbrechen" art="neben" onPress={() => router.back()} />
      {fehler && <Text style={{ ...text.betont, color: farben.notfall }}>Das hat nicht geklappt. Bitte versuch es noch einmal.</Text>}
    </Seite>
  );
}
