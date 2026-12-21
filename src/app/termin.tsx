import { useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Kalenderdatum } from "../logik/datum";
import { Absatz, Seite } from "../ui/bausteine";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { TerminEingabe } from "../ui/TerminEingabe";
import { useThema } from "../ui/thema";

export default function TerminAendern() {
  const { farben, text } = useThema();
  const { profil, terminAendern } = useProfil();
  const router = useRouter();
  const [fehler, setFehler] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const speichern = async (termin: Kalenderdatum) => {
    try {
      await terminAendern(termin);
      router.back();
    } catch {
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  return (
    <Seite>
      <Absatz>Hat deine Ärztin oder Hebamme den Termin korrigiert? Trag ihn hier neu ein. Deine Woche wird sofort neu berechnet.</Absatz>
      <TerminEingabe start={profil.termin} knopfTitel="Speichern" onFertig={speichern} />
      {fehler && <Text style={{ ...text.betont, color: farben.notfall }}>{fehler}</Text>}
    </Seite>
  );
}
