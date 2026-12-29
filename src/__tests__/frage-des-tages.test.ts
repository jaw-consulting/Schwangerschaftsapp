import { inhalte } from "../inhalte";
import { datenExport } from "../logik/export";
import { frageDesTages, istWarnzeichenSuche, suchen } from "../logik/suche";
import { ERINNERUNG_AUS } from "../logik/erinnerung";
import { LEER } from "../logik/fortschritt";

describe("Frage des Tages (T-59)", () => {
  const liste = suchen(inhalte.darfIch(), "", "CH");
  test("pro Tag fest, am nächsten Tag eine andere", () => {
    expect(frageDesTages(liste, 20000)).toBe(frageDesTages(liste, 20000));
    expect(frageDesTages(liste, 20001)?.frage).not.toBe(frageDesTages(liste, 20000)?.frage);
  });
  test("nie Medikamente oder Warnzeichen, über viele Tage", () => {
    for (let t = 0; t < 400; t++) {
      const f = frageDesTages(liste, t)!;
      expect(f.kategorie).not.toBe("medikament");
      expect(istWarnzeichenSuche(f.frage)).toBe(false);
    }
  });
  test("leere Liste ergibt nichts", () => expect(frageDesTages([], 5)).toBeNull());
});

describe("Export mit Kliniktasche (T-64)", () => {
  test("abgehakte Punkte stehen im Text und im JSON", () => {
    const p = { land: "CH", rolle: "schwanger", termin: { jahr: 2027, monat: 3, tag: 1 }, einwilligungAm: "2026-12-01T10:00:00.000Z", beendetAm: null, vaterFakten: false, mehrlinge: false, geburt: null, nachfrageAb: null } as never;
    const t = datenExport(p, LEER, ERINNERUNG_AUS, { app: "Sprössling", land: "Schweiz", lektion: () => undefined }, new Date("2026-12-29T10:00:00Z"), [], [], [], ["Krankenkassenkarte"]);
    expect(t).toContain("Kliniktasche: abgehakt");
    expect(t).toContain('"kliniktasche":["Krankenkassenkarte"]');
  });
});
