import { beiNeuinstallationAufraeumen, InstallationsMarker } from "../daten/neuinstallation";
import { FORTSCHRITT_SCHLUESSEL, PROFIL_SCHLUESSEL, Speicher } from "../daten/profil";

function speicher(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return { daten, lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
}
function marker(da: boolean): InstallationsMarker & { da: boolean } {
  const m = { da, vorhanden: async () => m.da, setzen: async () => void (m.da = true) };
  return m;
}

describe("Q-13: Neuinstallation", () => {
  test("ohne Marker werden Reste im Schlüsselbund gelöscht und der Marker gesetzt", async () => {
    const p = speicher();
    const f = speicher();
    p.daten.set(PROFIL_SCHLUESSEL, "{alt}");
    f.daten.set(FORTSCHRITT_SCHLUESSEL, "{alt}");
    const m = marker(false);
    expect(await beiNeuinstallationAufraeumen(m, p, f)).toBe(true);
    expect(p.daten.size).toBe(0);
    expect(f.daten.size).toBe(0);
    expect(m.da).toBe(true);
  });
  test("mit Marker bleibt alles erhalten", async () => {
    const p = speicher();
    p.daten.set(PROFIL_SCHLUESSEL, "{aktuell}");
    expect(await beiNeuinstallationAufraeumen(marker(true), p, speicher())).toBe(false);
    expect(p.daten.get(PROFIL_SCHLUESSEL)).toBe("{aktuell}");
  });
});
