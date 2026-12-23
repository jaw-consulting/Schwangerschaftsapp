import { useRouter } from "expo-router";
import { Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { fragenSortiert } from "../logik/arztfragen";
import { Karte, Knopf, Zwischentitel } from "./bausteine";
import { useThema } from "./thema";

/** F-16: kurzer Einstieg auf der Wochenseite und nach der Geburt. Zeigt nur die Zahl, keine Texte (Blick über die Schulter). */
export function FragenKarte() {
  const { text } = useThema();
  const router = useRouter();
  const { profil, fragen } = useProfil();
  if (!profil || profil.beendetAm) return null;
  const offen = fragenSortiert(fragen).offen.length;
  return (
    <Karte>
      <Zwischentitel>Fragen für den Arzttermin</Zwischentitel>
      <Text style={text.klein}>{offen === 0 ? "Notier dir, was du beim nächsten Termin fragen möchtest." : offen === 1 ? "1 offene Frage" : `${offen} offene Fragen`}</Text>
      <Knopf titel={fragen.length ? "Fragen ansehen" : "Frage notieren"} art="neben" onPress={() => router.push("/fragen")} />
    </Karte>
  );
}
