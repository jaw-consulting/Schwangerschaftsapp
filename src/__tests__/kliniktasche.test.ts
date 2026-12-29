import { allesLoeschen, Speicher } from "../daten/profil";
import { kliniktasche } from "../inhalte";
import { pruefeKliniktasche } from "../inhalte/quelle";
import { abhaken, deserialisiereTasche, serialisiereTasche, TASCHE_SCHLUESSEL, tascheZeigen } from "../logik/kliniktasche";

describe("Kliniktasche", () => {
  test("Inhalt ist gültig und als Entwurf markiert", () => {
    expect(pruefeKliniktasche()).toEqual([]);
    expect(kliniktasche("CH").status).toBe("entwurf");
  });

  test("Papiere je Land, ohne die der anderen Länder", () => {
    const ids = (l: "CH" | "DE" | "AT") => kliniktasche(l).gruppen.flatMap((g) => g.punkte.map((p) => p.id));
    expect(ids("DE")).toContain("de-mutterpass");
    expect(ids("CH")).not.toContain("de-mutterpass");
    expect(ids("AT")).toContain("at-ecard");
    expect(ids("AT").some((i) => i.startsWith("ch-"))).toBe(false);
    for (const l of ["CH", "DE", "AT"] as const) expect(ids(l)).toContain("handy");
  });

  test("Haken speichern und lesen, Unsinn verwerfen", () => {
    const g = abhaken(abhaken([], "handy", true), "socken", true);
    expect(deserialisiereTasche(serialisiereTasche(g))).toEqual(["handy", "socken"]);
    expect(abhaken(g, "handy", false)).toEqual(["socken"]);
    expect(deserialisiereTasche("kaputt")).toEqual([]);
    expect(deserialisiereTasche(JSON.stringify({ version: 1, gepackt: ["ok", 5, "<script>"] }))).toEqual(["ok"]);
    expect(serialisiereTasche(kliniktasche("DE").gruppen.flatMap((x) => x.punkte.map((p) => p.id))).length).toBeLessThan(2048);
  });

  test("nur schwanger, ab SSW 30, vor der Geburt, nie nach einem Verlust", () => {
    expect(tascheZeigen(29, "schwanger", false, false)).toBe(false);
    expect(tascheZeigen(30, "schwanger", false, false)).toBe(true);
    expect(tascheZeigen(35, "partner", false, false)).toBe(false);
    expect(tascheZeigen(35, "schwanger", true, false)).toBe(false);
    expect(tascheZeigen(35, "schwanger", false, true)).toBe(false);
  });

  test("Alle Daten löschen nimmt die Haken mit", async () => {
    const daten = new Map<string, string>([[TASCHE_SCHLUESSEL, serialisiereTasche(["handy"])]]);
    const s: Speicher = { lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
    await allesLoeschen(s, s);
    expect(daten.has(TASCHE_SCHLUESSEL)).toBe(false);
  });
});
