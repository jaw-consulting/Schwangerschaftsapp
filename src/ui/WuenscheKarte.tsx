import { useRouter } from "expo-router";
import { useProfil } from "../daten/ProfilKontext";
import { geburtswunschbogen } from "../inhalte";
import { hatWuensche, wuenscheZeigen } from "../logik/geburtswuensche";
import { standAm } from "../logik/schwangerschaft";
import { Zeilenkarte } from "./bausteine";

/** Meine Geburtswünsche als schmale Zeile auf der Wochenseite: schwanger, ab SSW 28, vor der Geburt, nie nach einem Verlust. */
export function WuenscheKarte() {
  const router = useRouter();
  const { profil, wuensche, heuteDatum } = useProfil();
  if (!profil || !wuenscheZeigen(standAm(profil.termin, heuteDatum).woche, profil.rolle, profil.geburt !== null, profil.beendetAm !== null)) return null;
  return (
    <Zeilenkarte
      titel="Meine Geburtswünsche"
      unter={hatWuensche(geburtswunschbogen(), wuensche) ? "Ansehen, ändern oder als PDF teilen" : "Kurz ausfüllen, als PDF mitgeben"}
      onPress={() => router.push("/geburtswuensche")}
    />
  );
}
