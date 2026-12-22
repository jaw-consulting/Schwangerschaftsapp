import { dateiQuelle, ERSTE_WOCHE, inhaltsfehler, LETZTE_WOCHE, landinfo, wocheninhalt, wochenpaket } from "../inhalte/quelle";
import { Inhaltsquelle, Lektion, Wocheninhalt } from "../inhalte/typen";
import { masseText, terminText } from "../logik/anzeige";

const mit = (aenderung: Partial<Inhaltsquelle>): Inhaltsquelle => ({ ...dateiQuelle, ...aenderung });
const ersteLektion = () => dateiQuelle.lektionen()[0];

describe("Inhaltsquelle", () => {
  test("content/ ist vollständig und gültig", () => {
    expect(inhaltsfehler(dateiQuelle)).toEqual([]);
  });
  test("jede Woche 4–42 hat Inhalt und Sammelkarte, ausserhalb wird begrenzt", () => {
    for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
      const inhalt = wocheninhalt(dateiQuelle, w, "CH");
      expect(inhalt.woche).toBe(w);
      expect(inhalt.sammelkarte).toBeTruthy();
    }
    expect(wocheninhalt(dateiQuelle, 2, "DE").woche).toBe(ERSTE_WOCHE);
    expect(wocheninhalt(dateiQuelle, 45, "AT").woche).toBe(LETZTE_WOCHE);
  });
  test("länderspezifischer Wocheneintrag geht vor 'alle'", () => {
    const basis = dateiQuelle.wochen();
    const at: Wocheninhalt = { ...basis[0], id: "at", land: "AT", ueberblick: "Nur Österreich" };
    const q = mit({ wochen: () => [...basis, at] });
    expect(wocheninhalt(q, at.woche, "AT").ueberblick).toBe("Nur Österreich");
    expect(wocheninhalt(q, at.woche, "CH").ueberblick).not.toBe("Nur Österreich");
  });
  test("geprüfte Inhalte brauchen Prüfvermerk", () => {
    const w = { ...dateiQuelle.wochen()[0], status: "geprueft" as const };
    expect(inhaltsfehler(mit({ wochen: () => [w, ...dateiQuelle.wochen().slice(1)] })).join()).toMatch(/geprueftVon/);
  });
  test("Notrufnummern und Hilfsangebote je Land", () => {
    expect(landinfo(dateiQuelle, "CH").notruf).toBe("144");
    expect(landinfo(dateiQuelle, "CH").notrufAlternativ).toBe("112");
    expect(landinfo(dateiQuelle, "DE").notruf).toBe("112");
    expect(landinfo(dateiQuelle, "AT").notruf).toBe("144");
    expect(landinfo(dateiQuelle, "AT").notrufAlternativ).toBe("112");
    for (const land of ["CH", "DE", "AT"] as const) expect(landinfo(dateiQuelle, land).hilfsangebote.length).toBeGreaterThan(0);
  });
});

describe("Lektionen", () => {
  test("SSW 12–14 haben je mindestens 5 Lektionen für Schwangere", () => {
    for (const w of [12, 13, 14]) expect(wochenpaket(dateiQuelle, w, "CH", "schwanger").length).toBeGreaterThanOrEqual(5);
  });
  test("Wochenpaket: sortiert, nur passendes Land und passende Zielgruppe", () => {
    const basis = dateiQuelle.lektionen();
    const de: Lektion = { ...basis[0], id: "nur-de", zielgruppe: "schwanger", land: "DE", reihenfolge: 0 };
    const partner: Lektion = { ...basis[0], id: "partner", zielgruppe: "partner", land: "alle" };
    const q = mit({ lektionen: () => [...basis, de, partner] });
    const paketDe = wochenpaket(q, de.ssw, "DE", "schwanger").map((l) => l.id);
    expect(paketDe[0]).toBe("nur-de");
    expect(paketDe).not.toContain("partner");
    expect(wochenpaket(q, de.ssw, "CH", "schwanger").map((l) => l.id)).not.toContain("nur-de");
    expect(wochenpaket(q, de.ssw, "CH", "partner").map((l) => l.id)).toContain("partner");
  });
  test("verständliche Fehler bei kaputten Lektionen", () => {
    const l = ersteLektion();
    const kaputt: Lektion = {
      ...l,
      id: "kaputt",
      thema: "Kochen",
      fragen: [{ typ: "quiz", frage: "?", antworten: ["a", "b"], richtig: 4, erklaerung: "" }],
    };
    const fehler = inhaltsfehler(mit({ lektionen: () => [kaputt] })).join("\n");
    expect(fehler).toMatch(/unbekanntes Thema/);
    expect(fehler).toMatch(/genau 3 Antworten/);
    expect(fehler).toMatch(/1, 2 oder 3/);
    expect(fehler).toMatch(/Erklärung fehlt/);
  });
  test("Warnzeichen-Lektionen dürfen keine Fragen haben (QA Q-1)", () => {
    const l = { ...ersteLektion(), warnzeichen: true };
    expect(l.fragen.length).toBeGreaterThan(0);
    expect(inhaltsfehler(mit({ lektionen: () => [l] })).join()).toMatch(/keine Fragen/);
    for (const x of dateiQuelle.lektionen().filter((x) => x.warnzeichen)) expect(x.fragen).toEqual([]);
  });
  test("Fragen sind Pflicht, ausser bei Warnzeichen-Lektionen", () => {
    const l = { ...ersteLektion(), fragen: [] };
    expect(inhaltsfehler(mit({ lektionen: () => [{ ...l, warnzeichen: false }] })).join()).toMatch(/mindestens eine Frage/);
    expect(inhaltsfehler(mit({ lektionen: () => [{ ...l, warnzeichen: true }] }))).toEqual([]);
  });
  test("geprüfte Lektion braucht Quelle mit Link", () => {
    const l: Lektion = { ...ersteLektion(), status: "geprueft", geprueftVon: "Hebamme X", geprueftAm: "2026-12-05", quellen: [{ titel: "Ohne Link", url: null, abgerufenAm: null }] };
    expect(inhaltsfehler(mit({ lektionen: () => [l] })).join()).toMatch(/Quelle mit Link/);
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
