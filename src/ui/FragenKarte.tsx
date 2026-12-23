import { useRouter } from "expo-router";
import { useProfil } from "../daten/ProfilKontext";
import { fragenSortiert } from "../logik/arztfragen";
import { Zeilenkarte } from "./bausteine";

/** F-16: kurzer Einstieg auf der Wochenseite und nach der Geburt. Zeigt nur die Zahl, keine Texte (Blick über die Schulter). */
export function FragenKarte() {
  const router = useRouter();
  const { profil, fragen } = useProfil();
  if (!profil || profil.beendetAm) return null;
  const offen = fragenSortiert(fragen).offen.length;
  return (
    <Zeilenkarte
      titel="Fragen für den Arzttermin"
      unter={offen === 0 ? "Notier dir, was du fragen möchtest" : offen === 1 ? "1 offene Frage" : `${offen} offene Fragen`}
      onPress={() => router.push("/fragen")}
    />
  );
}
