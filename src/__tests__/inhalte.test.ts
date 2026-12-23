import { dateiQuelle, ERSTE_WOCHE, inhaltsfehler, LETZTE_WOCHE, landinfo, wocheninhalt, wochenpaket } from "../inhalte/quelle";
import { Inhaltsquelle, LAENDER, Lektion, Wocheninhalt } from "../inhalte/typen";
import { masseText, naechstesPaketText, terminText, wochenErklaerung, wochentext } from "../logik/anzeige";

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
  test("SSW 4–42 haben in jedem Land 5 bis 7 Lektionen für Schwangere (A-3)", () => {
    for (let w = 4; w <= 42; w++) {
      for (const land of LAENDER) {
        const n = wochenpaket(dateiQuelle, w, land, "schwanger").length;
        expect(n).toBeGreaterThanOrEqual(5);
        expect(n).toBeLessThanOrEqual(7);
      }
    }
  });
  test("kein Wochentext ist mehr ein Platzhalter, jeder hat eine Quelle mit Link", () => {
    for (const w of dateiQuelle.wochen()) {
      expect(w.ueberblick + w.sammelkarte).not.toMatch(/Platzhalter/);
      expect(w.quellen.some((q) => q.url)).toBe(true);
    }
  });
  test("Umfang nach Redaktionsleitfaden: Titel höchstens 6, Karten höchstens 40 Wörter", () => {
    const woerter = (t: string) => t.trim().split(/\s+/).length;
    for (const l of dateiQuelle.lektionen()) {
      expect(woerter(l.titel)).toBeLessThanOrEqual(6);
      for (const k of l.karten) expect(woerter(k.text)).toBeLessThanOrEqual(40);
    }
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
    expect(masseText({ woche: 13, laengeCm: 7.4, gewichtG: 23 })).toBe("ca. 7,4 cm (Scheitel bis Po) · ca. 23 g");
    expect(masseText({ woche: 40, laengeCm: 51.2, gewichtG: 3400 })).toBe("ca. 51 cm (Kopf bis Fuss) · ca. 3,4 kg");
    expect(masseText({ woche: 4, laengeCm: 0.1, gewichtG: null })).toBe("ca. 0,1 cm (Scheitel bis Po)");
  });
  test("Wochentext in der Ansprache der Rolle, sonst der gemeinsame Text", () => {
    const w = { ueberblick: "dein Bauch", ueberblickPartner: "ihr Bauch" };
    expect(wochentext(w, "schwanger")).toBe("dein Bauch");
    expect(wochentext(w, "partner")).toBe("ihr Bauch");
    expect(wochentext({ ueberblick: "dein Bauch" }, "partner")).toBe("dein Bauch");
  });
  test("SSW in Worten und nächstes Paket", () => {
    expect(wochenErklaerung(8, 3)).toBe("SSW heisst Schwangerschaftswoche. 8+3 bedeutet: 8 Wochen und 3 Tage sind vorbei, jetzt läuft die 9. Woche.");
    expect(wochenErklaerung(20, 0)).toBe("SSW heisst Schwangerschaftswoche. 20+0 bedeutet: 20 Wochen sind vorbei, jetzt läuft die 21. Woche.");
    expect(naechstesPaketText(13, 6)).toBe("Das nächste Paket öffnet sich morgen, mit SSW 14.");
    expect(naechstesPaketText(13, 0)).toBe("Das nächste Paket öffnet sich in 7 Tagen, mit SSW 14.");
  });
  test("Termintext ohne Druck", () => {
    expect(terminText(10)).toBe("Noch 10 Tage bis zum Termin");
    expect(terminText(0)).toBe("Heute ist der Geburtstermin");
    expect(terminText(-3)).toBe("Der Geburtstermin war vor 3 Tagen");
  });
});
