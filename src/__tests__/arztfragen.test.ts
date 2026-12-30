import { alleFragenLoeschen, fragenLaden, frageSpeichern } from "../daten/arztfragen";
import { allesLoeschen, Speicher } from "../daten/profil";
import { antwortBereinigen, ANTWORT_MAX, Arztfrage, deserialisiereFrage, FRAGE_MAX, frageBereinigen, fragenExportZeilen, fragenSortiert, freierPlatz, MAX_FRAGEN, serialisiereFrage } from "../logik/arztfragen";

const speicher = (): Speicher & { daten: Map<string, string> } => {
  const daten = new Map<string, string>();
  return { daten, lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
};
const frage = (platz: number, text = `Frage ${platz}`, erledigt = false, am = `2026-12-2${platz % 10}T08:00:00.000Z`): Arztfrage => ({ platz, text, erledigt, am });

describe("F-16 Fragen für den Arzttermin", () => {
  test("speichern, laden, kaputte und verschobene Einträge ignorieren", async () => {
    const sp = speicher();
    await frageSpeichern(sp, frage(0));
    await frageSpeichern(sp, frage(3, "Eisenwert?", true));
    sp.daten.set("app.frage.5", "{kaputt");
    sp.daten.set("app.frage.6", serialisiereFrage(frage(7)));
    expect((await fragenLaden(sp)).map((f) => f.platz)).toEqual([0, 3]);
    expect(deserialisiereFrage(serialisiereFrage(frage(2)))).toEqual(frage(2));
  });
  test("Text wird bereinigt und gekürzt, jeder Eintrag bleibt unter 2 KB", () => {
    expect(frageBereinigen("  Ist   das\n normal?  ")).toBe("Ist das normal?");
    const lang = frageBereinigen("Ü".repeat(1000));
    expect(lang).toHaveLength(FRAGE_MAX);
    expect(new TextEncoder().encode(serialisiereFrage(frage(29, lang))).length).toBeLessThan(2048);
    expect(deserialisiereFrage(JSON.stringify({ version: 1, platz: 1, text: "   ", am: "x" }))).toBeNull();
  });
  test("freier Platz und volle Liste", () => {
    expect(freierPlatz([frage(0), frage(2)])).toBe(1);
    expect(freierPlatz(Array.from({ length: MAX_FRAGEN }, (_, i) => frage(i)))).toBeNull();
  });
  test("offene zuerst nach Zeit, erledigte danach; Export", () => {
    const l = [frage(2, "b", false, "2026-12-23T00:00:00Z"), frage(1, "a", false, "2026-12-22T00:00:00Z"), frage(0, "c", true)];
    const { offen, erledigt } = fragenSortiert(l);
    expect(offen.map((f) => f.text)).toEqual(["a", "b"]);
    expect(erledigt.map((f) => f.text)).toEqual(["c"]);
    expect(fragenExportZeilen(l, () => "23.12.2026").join("\n")).toContain("[erledigt] c");
    expect(fragenExportZeilen([], () => "")).toEqual([]);
  });
  test("Alle Daten löschen und Neubeginn nehmen die Fragen mit", async () => {
    const sp = speicher();
    await frageSpeichern(sp, frage(4));
    await allesLoeschen(sp, speicher(), { archivBehalten: true });
    expect(await fragenLaden(sp)).toEqual([]);
    await frageSpeichern(sp, frage(4));
    await alleFragenLoeschen(sp);
    expect(sp.daten.size).toBe(0);
  });
});

describe("Antwort zur Arztfrage", () => {
  test("wird mitgespeichert, bleibt unter 2 KB, alte Einträge ohne Antwort gehen weiter", () => {
    const f = { platz: 3, text: "Ä".repeat(200), erledigt: true, am: "2026-12-29T10:00:00.000Z", antwort: "ü".repeat(500) };
    const roh = serialisiereFrage(f);
    expect(new TextEncoder().encode(roh).length).toBeLessThan(2048);
    expect(deserialisiereFrage(roh)!.antwort).toHaveLength(ANTWORT_MAX);
    expect(deserialisiereFrage(JSON.stringify({ version: 1, platz: 1, text: "Eisen?", erledigt: false, am: "2026-12-29T10:00:00.000Z" }))!.antwort).toBeUndefined();
  });
  test("Zeilenumbrüche bleiben, Leerraum wird ruhig", () => {
    expect(antwortBereinigen("  Wert gut  \n\n\n\nnochmal   in 4 Wochen ")).toBe("Wert gut\n\nnochmal in 4 Wochen");
  });
  test("steht im Export unter der Frage", () => {
    const z = fragenExportZeilen([{ platz: 0, text: "Eisen?", erledigt: true, am: "2026-12-29T10:00:00.000Z", antwort: "Gut\nweiter so" }], () => "29.12.2026");
    expect(z).toContain("  Antwort: Gut / weiter so");
  });
});
