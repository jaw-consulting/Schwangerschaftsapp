import { allesLoeschen, Speicher } from "../daten/profil";
import { kliniktasche } from "../inhalte";
import { pruefeKliniktasche } from "../inhalte/quelle";
import { abhaken, deserialisiereTasche, serialisiereTasche, TASCHE_SCHLUESSEL, taschenUmfang } from "../logik/kliniktasche";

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

  test("ab SSW 30 alles, nach der Geburt 6 Wochen nur Papiere, nie nach einem Verlust", () => {
    expect(taschenUmfang(29, null, false)).toBeNull();
    expect(taschenUmfang(30, null, false)).toBe("alles");
    expect(taschenUmfang(35, null, true)).toBeNull();
    expect(taschenUmfang(41, 3, false)).toBe("papiere");
    expect(taschenUmfang(41, 42, false)).toBeNull();
    expect(taschenUmfang(41, 3, true)).toBeNull();
  });

  test("Partner:innen: eigene Überschriften; nach der Geburt nur Papiere", () => {
    const titel = kliniktasche("CH", "partner").gruppen.map((g) => g.titel);
    expect(titel).toContain("Für deine Partnerin");
    expect(titel).toContain("Für dich");
    expect(kliniktasche("CH", "schwanger").gruppen.map((g) => g.titel)).toContain("Für deine Begleitung");
    expect(kliniktasche("DE", "schwanger", true).gruppen.map((g) => g.id)).toEqual(["papiere"]);
    // T-66
    expect(kliniktasche("CH", "partner").gruppen[0].unter).toMatch(/^Fragt dort nach/);
    const nach = kliniktasche("CH", "schwanger", true).gruppen[0];
    expect(nach.unter).toMatch(/Amt/);
    expect(nach.punkte.map((p) => p.id)).not.toContain("medikamente-liste");
    expect(kliniktasche("CH").gruppen[0].punkte.map((p) => p.id)).toContain("medikamente-liste");
  });

  test("Alle Daten löschen nimmt die Haken mit", async () => {
    const daten = new Map<string, string>([[TASCHE_SCHLUESSEL, serialisiereTasche(["handy"])]]);
    const s: Speicher = { lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
    await allesLoeschen(s, s);
    expect(daten.has(TASCHE_SCHLUESSEL)).toBe(false);
  });
});
