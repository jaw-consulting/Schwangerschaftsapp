import { alsIso, ausEingabe, ausIso, istGueltig, plusTage } from "../logik/datum";
import { pruefeTermin, standAlsText, standAm, terminAusPeriode, trimesterAnteile, trimesterFuer } from "../logik/schwangerschaft";

const d = (jahr: number, monat: number, tag: number) => ({ jahr, monat, tag });

describe("Datum", () => {
  test("Eingabe TT.MM.JJJJ wird gelesen", () => {
    expect(ausEingabe("14.06.2027")).toEqual(d(2027, 6, 14));
    expect(ausEingabe("1.2.2027")).toEqual(d(2027, 2, 1));
  });
  test("ungültige Eingaben werden abgelehnt", () => {
    expect(ausEingabe("31.02.2027")).toBeNull();
    expect(ausEingabe("2027-06-14")).toBeNull();
    expect(ausEingabe("")).toBeNull();
    expect(istGueltig(d(2028, 2, 29))).toBe(true);
    expect(istGueltig(d(2027, 2, 29))).toBe(false);
  });
  test("ISO hin und zurück", () => {
    expect(ausIso(alsIso(d(2027, 3, 5)))).toEqual(d(2027, 3, 5));
  });
  test("Tage addieren über Monats- und Jahresgrenzen und Zeitumstellung", () => {
    expect(plusTage(d(2026, 12, 30), 3)).toEqual(d(2027, 1, 2));
    expect(plusTage(d(2027, 3, 27), 2)).toEqual(d(2027, 3, 29));
  });
});

describe("Schwangerschaft", () => {
  test("Termin aus letzter Periode: +280 Tage", () => {
    expect(terminAusPeriode(d(2026, 9, 1))).toEqual(d(2027, 6, 8));
  });
  test("SSW und Tag", () => {
    const termin = d(2027, 6, 8); // Periode 01.09.2026
    expect(standAlsText(standAm(termin, d(2026, 9, 1)))).toBe("SSW 0+0");
    expect(standAlsText(standAm(termin, d(2026, 12, 11)))).toBe("SSW 14+3");
    const amTermin = standAm(termin, termin);
    expect(standAlsText(amTermin)).toBe("SSW 40+0");
    expect(amTermin.tageBisTermin).toBe(0);
  });
  test("Trimester-Grenzen 12+6 / 13+0 und 27+6 / 28+0", () => {
    expect(trimesterFuer(12)).toBe(1);
    expect(trimesterFuer(13)).toBe(2);
    expect(trimesterFuer(27)).toBe(2);
    expect(trimesterFuer(28)).toBe(3);
  });
  test("Weg durch die drei Trimester: passt zu den Grenzen und läuft nie über", () => {
    const anteile = (woche: number) => trimesterAnteile(280 - woche * 7).map((a) => a.anteil);
    expect(anteile(0)).toEqual([0, 0, 0]);
    expect(anteile(13)).toEqual([1, 0, 0]);
    expect(anteile(28)).toEqual([1, 1, 0]);
    expect(anteile(34)).toEqual([1, 1, 0.5]);
    expect(anteile(41)).toEqual([1, 1, 1]);
  });
  test("Plausibilität: höchstens 40 Wochen voraus, höchstens 42+0", () => {
    const heute = d(2026, 12, 5);
    expect(pruefeTermin(plusTage(heute, 280), heute).ok).toBe(true);
    expect(pruefeTermin(plusTage(heute, 281), heute).ok).toBe(false);
    expect(pruefeTermin(plusTage(heute, -14), heute).ok).toBe(true);
    expect(pruefeTermin(plusTage(heute, -15), heute).ok).toBe(false);
  });
});
