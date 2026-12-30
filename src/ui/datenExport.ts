import { Alert, Share } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { geburtswunschbogen, inhalte, kliniktasche, landinfo, lektion } from "../inhalte";
import { wunschZeilen } from "../logik/geburtswuensche";
import { datenExport } from "../logik/export";
import { APP_NAME } from "../marke";

/** D-5: Daten über das Teilen-Menü des Handys weitergeben (z. B. in Notizen oder als Mail an sich selbst). Kein Server. */
export function useDatenExport(): (() => void) | null {
  const { profil, fortschritt, erinnerung, briefe, fruehere, fragen, tasche, wuensche } = useProfil();
  if (!profil) return null;
  return () => {
    const text = datenExport(
      profil,
      fortschritt,
      erinnerung,
      { app: APP_NAME, land: landinfo(inhalte, profil.land).name, lektion: (id) => lektion(inhalte, id)?.titel },
      new Date(),
      briefe,
      fruehere,
      fragen,
      tasche.map((id) => kliniktasche(profil.land).gruppen.flatMap((g) => g.punkte).find((p) => p.id === id)?.text ?? id),
      wunschZeilen(geburtswunschbogen(), wuensche),
    );
    Share.share({ title: `${APP_NAME}: meine Daten`, message: text }).catch(() =>
      Alert.alert("Das Exportieren hat nicht geklappt", "Bitte versuch es noch einmal."),
    );
  };
}
