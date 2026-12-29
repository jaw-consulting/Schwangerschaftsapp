import { inhalte, wochenpaket } from "../inhalte";
import { ausschnitt, lektionenSuchen } from "../logik/lektionssuche";

const bis = (woche: number, rolle: "schwanger" | "partner" = "schwanger") => Array.from({ length: woche - 3 }, (_, i) => wochenpaket(inhalte, i + 4, "CH", rolle)).flat();

describe("Suche in den Lektionen", () => {
  test("findet Titel zuerst, ganze Wörter vor Wortteilen", () => {
    const t = lektionenSuchen(bis(40), "Eisen");
    expect(t[0].lektion.titel).toMatch(/Eisen/);
    const rohe = t.findIndex((x) => x.lektion.titel === "Rohe Eier");
    if (rohe >= 0) expect(rohe).toBeGreaterThan(t.findIndex((x) => /Eisen/.test(x.lektion.titel)));
  });

  test("findet Wörter in den Karten mit Ausschnitt", () => {
    const t = lektionenSuchen(bis(40), "Kliniktasche");
    expect(t.length).toBeGreaterThan(0);
    for (const x of t) expect(x.ausschnitt.length).toBeLessThanOrEqual(115);
  });

  test("nur Lektionen, die man schon sehen darf", () => {
    expect(lektionenSuchen(bis(20), "Kliniktasche")).toEqual([]);
  });

  test("Füllwörter und leere Suche ergeben nichts", () => {
    expect(lektionenSuchen(bis(40), "")).toEqual([]);
    expect(lektionenSuchen(bis(40), "dein Baby")).toEqual([]);
  });

  test("Rolle zählt: Partner sehen eigene Lektionen", () => {
    const p = lektionenSuchen(bis(40, "partner"), "Kliniktasche");
    for (const x of p) expect(x.lektion.zielgruppe).toBe("partner");
  });

  test("Ausschnitt kürzt auf ganze Wörter und markiert Auslassungen", () => {
    const lang = "Eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig Fruchtwasser ende";
    const a = ausschnitt(lang, "fruchtwasser");
    expect(a).toMatch(/^… /);
    expect(a).toContain("Fruchtwasser");
    expect(a.length).toBeLessThanOrEqual(115);
  });
});
