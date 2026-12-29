import { useRouter } from "expo-router";
import { useProfil } from "../daten/ProfilKontext";
import { kliniktasche } from "../inhalte";
import { tascheZeigen } from "../logik/kliniktasche";
import { Zeilenkarte } from "./bausteine";

/** Kliniktasche als schmale Zeile auf der Wochenseite, ab SSW 30 bis zur Geburt, nie nach einem Verlust. */
export function TaschenKarte({ woche }: { woche: number }) {
  const router = useRouter();
  const { profil, tasche } = useProfil();
  if (!profil || !tascheZeigen(woche, profil.rolle, profil.geburt !== null, profil.beendetAm !== null)) return null;
  const alle = kliniktasche(profil.land).gruppen.flatMap((g) => g.punkte);
  const gepackt = alle.filter((p) => tasche.includes(p.id)).length;
  return (
    <Zeilenkarte
      titel="Kliniktasche und Papiere"
      unter={gepackt === 0 ? "Liste zum Abhaken" : gepackt === alle.length ? "Alles bereit" : `${gepackt} von ${alle.length} erledigt`}
      onPress={() => router.push("/kliniktasche")}
    />
  );
}
