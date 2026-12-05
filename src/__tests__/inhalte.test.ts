import { dateiQuelle, ERSTE_WOCHE, LETZTE_WOCHE, landinfo, pruefeInhalte, wocheninhalt } from "../inhalte/quelle";
import { Inhaltsquelle, Wocheninhalt } from "../inhalte/typen";
import { masseText, terminText } from "../logik/anzeige";

describe("Inhaltsquelle", () => {
  test("content/*.json ist vollständig und gültig", () => {
    expect(() => pruefeInhalte(dateiQuelle.wochen(), dateiQuelle.laender())).not.toThrow();
  });
  test("jede Woche 4–42 hat Inhalt, ausserhalb wird begrenzt", () => {
    for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) expect(wocheninhalt(dateiQuelle, w, "CH").woche).toBe(w);
    expect(wocheninhalt(dateiQuelle, 2, "DE").woche).toBe(ERSTE_WOCHE);
    expect(wocheninhalt(dateiQuelle, 45, "AT").woche).toBe(LETZTE_WOCHE);
  });
  test("länderspezifischer Eintrag geht vor 'alle'", () => {
    const basis = dateiQuelle.wochen();
    const at: Wocheninhalt = { ...basis[0], land: "AT", ueberblick: "Nur Österreich" };
    const quelle: Inhaltsquelle = { wochen: () => [...basis, at], laender: dateiQuelle.laender };
    expect(wocheninhalt(quelle, at.woche, "AT").ueberblick).toBe("Nur Österreich");
    expect(wocheninhalt(quelle, at.woche, "CH").ueberblick).not.toBe("Nur Österreich");
  });
  test("geprüfte Inhalte brauchen Prüfvermerk", () => {
    const w = { ...dateiQuelle.wochen()[0], status: "geprueft" as const };
    expect(() => pruefeInhalte([w, ...dateiQuelle.wochen().slice(1)], dateiQuelle.laender())).toThrow(/geprueftVon/);
  });
  test("Notrufnummern je Land (S-5)", () => {
    expect(landinfo(dateiQuelle, "CH").notruf).toBe("144");
    expect(landinfo(dateiQuelle, "DE").notruf).toBe("112");
    expect(landinfo(dateiQuelle, "AT").notruf).toBe("112");
    expect(landinfo(dateiQuelle, "CH").notrufAlternativ).toBe("112");
  });
});

describe("Anzeige", () => {
  test("Masse", () => {
    expect(masseText({ laengeCm: 7.4, gewichtG: 23 })).toBe("ca. 7,4 cm · ca. 23 g");
    expect(masseText({ laengeCm: 51.2, gewichtG: 3400 })).toBe("ca. 51,2 cm · ca. 3,4 kg");
    expect(masseText({ laengeCm: 0.1, gewichtG: null })).toBe("ca. 0,1 cm");
  });
  test("Termintext ohne Druck", () => {
    expect(terminText(10)).toBe("Noch 10 Tage bis zum Geburtstermin");
    expect(terminText(0)).toBe("Heute ist der Geburtstermin");
    expect(terminText(-3)).toBe("Der Geburtstermin war vor 3 Tagen");
  });
});
