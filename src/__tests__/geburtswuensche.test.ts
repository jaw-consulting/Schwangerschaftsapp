import { allesLoeschen, Speicher } from "../daten/profil";
import { geburtswunschbogen } from "../inhalte";
import { pruefeGeburtswuensche } from "../inhalte/quelle";
import {
  deserialisiereWuensche,
  hatWuensche,
  KEINE_WUENSCHE,
  serialisiereWuensche,
  textSetzen,
  wahlUmschalten,
  WUENSCHE_SCHLUESSEL,
  wuenscheHtml,
  wuenscheZeigen,
  WUNSCH_TEXT_MAX,
  wunschZeilen,
} from "../logik/geburtswuensche";

const am = "2026-12-30T01:00:00.000Z";
const bogen = geburtswunschbogen();

describe("Meine Geburtswünsche", () => {
  test("Bogen ist gültig und Entwurf", () => {
    expect(pruefeGeburtswuensche()).toEqual([]);
    expect(bogen.status).toBe("entwurf");
  });

  test("wählen, abwählen, Text, speichern und lesen", () => {
    let w = wahlUmschalten(KEINE_WUENSCHE, "wohlfuehlen", "licht", true, am);
    w = wahlUmschalten(w, "wohlfuehlen", "musik", true, am);
    w = wahlUmschalten(w, "wohlfuehlen", "licht", false, am);
    w = textSetzen(w, "begleitung", "  mein   Partner ", am);
    const z = deserialisiereWuensche(serialisiereWuensche(w));
    expect(z.wahl.wohlfuehlen).toEqual(["musik"]);
    expect(z.text.begleitung).toBe("mein Partner");
    expect(hatWuensche(bogen, z)).toBe(true);
    expect(hatWuensche(bogen, KEINE_WUENSCHE)).toBe(false);
  });

  test("alles ausgefüllt bleibt unter 2 KB", () => {
    let w = KEINE_WUENSCHE;
    for (const f of bogen.fragen) {
      for (const o of f.optionen) w = wahlUmschalten(w, f.id, o.id, true, am);
      if (f.freitext) w = textSetzen(w, f.id, "ä".repeat(500), am);
    }
    expect(new TextEncoder().encode(serialisiereWuensche(w)).length).toBeLessThan(2048);
    expect(w.text.sonst).toHaveLength(WUNSCH_TEXT_MAX);
  });

  test("Unsinn und unbekannte ids fallen weg, HTML ist sicher", () => {
    expect(deserialisiereWuensche("kaputt")).toEqual(KEINE_WUENSCHE);
    const w = deserialisiereWuensche(JSON.stringify({ version: 1, wahl: { wohlfuehlen: ["licht", "gibtsnicht"], "<x>": ["a"] }, text: { sonst: "<b>Angst</b>" }, am }));
    expect(wunschZeilen(bogen, w).map((z) => z.antworten).flat()).toEqual(["Gedämpftes Licht", "<b>Angst</b>"]);
    const html = wuenscheHtml(bogen, w, "30.12.2026");
    expect(html).toContain("&lt;b&gt;Angst&lt;/b&gt;");
    expect(html).toContain(bogen.fussnote);
  });

  test("nur schwanger, ab SSW 28, vor der Geburt, nie nach einem Verlust", () => {
    expect(wuenscheZeigen(27, "schwanger", false, false)).toBe(false);
    expect(wuenscheZeigen(28, "schwanger", false, false)).toBe(true);
    expect(wuenscheZeigen(30, "partner", false, false)).toBe(false);
    expect(wuenscheZeigen(30, "schwanger", true, false)).toBe(false);
    expect(wuenscheZeigen(30, "schwanger", false, true)).toBe(false);
  });

  test("Alle Daten löschen nimmt die Wünsche mit", async () => {
    const daten = new Map<string, string>([[WUENSCHE_SCHLUESSEL, serialisiereWuensche(textSetzen(KEINE_WUENSCHE, "sonst", "x", am))]]);
    const s: Speicher = { lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
    await allesLoeschen(s, s);
    expect(daten.has(WUENSCHE_SCHLUESSEL)).toBe(false);
  });

  test("T-73: Gegensätze schliessen sich aus", () => {
    const stillen = bogen.fragen.find((f) => f.id === "danach")!.optionen.find((o) => o.id === "stillen")!;
    const nicht = bogen.fragen.find((f) => f.id === "danach")!.optionen.find((o) => o.id === "nicht-stillen")!;
    expect(stillen.schliesstAus).toEqual(["nicht-stillen"]);
    let w = wahlUmschalten(KEINE_WUENSCHE, "danach", "stillen", true, am, stillen.schliesstAus);
    w = wahlUmschalten(w, "danach", "nicht-stillen", true, am, nicht.schliesstAus);
    expect(w.wahl.danach).toEqual(["nicht-stillen"]);
    const ohne = bogen.fragen.find((f) => f.id === "schmerz")!.optionen.find((o) => o.id === "ohne")!;
    expect(ohne.schliesstAus).toEqual(["pda"]);
  });
});
