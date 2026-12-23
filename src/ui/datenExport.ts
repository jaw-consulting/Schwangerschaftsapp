import { Alert, Share } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo, lektion } from "../inhalte";
import { datenExport } from "../logik/export";
import { APP_NAME } from "../marke";

/** D-5: Daten über das Teilen-Menü des Handys weitergeben (z. B. in Notizen oder als Mail an sich selbst). Kein Server. */
export function useDatenExport(): (() => void) | null {
  const { profil, fortschritt, erinnerung, briefe, fruehere, fragen } = useProfil();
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
    );
    Share.share({ title: `${APP_NAME}: meine Daten`, message: text }).catch(() =>
      Alert.alert("Das Exportieren hat nicht geklappt", "Bitte versuch es noch einmal."),
    );
  };
}
