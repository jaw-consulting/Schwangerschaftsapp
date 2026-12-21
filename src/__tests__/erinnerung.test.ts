import { alsIso, plusTage } from "../logik/datum";
import {
  ERINNERUNG_AUS,
  FENSTER_TAGE,
  TAGESTEXTE,
  deserialisiereErinnerung,
  erinnerungsplan,
  serialisiereErinnerung,
  uhrzeitVerschieben,
  wochenbeginn,
} from "../logik/erinnerung";
import { standAm } from "../logik/schwangerschaft";

const heute = { jahr: 2027, monat: 1, tag: 10 };
// Heute = SSW 13+2: Termin so wählen, dass 13*7+2 = 93 Tage vergangen sind.
const termin = plusTage(heute, 280 - 93);
const basis = { termin, beendet: false, heute, stunde: 12, minute: 0, vergleich: (w: number) => (w === 14 ? "eine Zitrone" : null) };
const beides = { taeglich: true, stunde: 19, minute: 0, neueWoche: true };

describe("Erinnerungen (F-09, A-5)", () => {
  test("Standard aus: nichts eingeplant", () => {
    expect(erinnerungsplan({ ...basis, einstellung: ERINNERUNG_AUS })).toEqual([]);
  });

  test("S-1: nach dem Ende nie eine Erinnerung", () => {
    expect(erinnerungsplan({ ...basis, beendet: true, einstellung: beides })).toEqual([]);
  });

  test("täglich im Fenster von 28 Tagen, heute nur wenn die Uhrzeit noch kommt", () => {
    const plan = erinnerungsplan({ ...basis, einstellung: { ...beides, neueWoche: false } });
    expect(plan).toHaveLength(FENSTER_TAGE);
    expect(alsIso(plan[0].datum)).toBe(alsIso(heute));
    const abends = erinnerungsplan({ ...basis, stunde: 20, einstellung: { ...beides, neueWoche: false } });
    expect(alsIso(abends[0].datum)).toBe(alsIso(plusTage(heute, 1)));
  });

  test("Wochenhinweis am ersten Tag der Woche, mit Baby-Grösse, ersetzt an dem Tag die tägliche", () => {
    const plan = erinnerungsplan({ ...basis, einstellung: beides });
    const wochen = plan.filter((g) => g.art === "woche");
    expect(wochen.map((g) => g.titel)).toEqual(["SSW 14 beginnt", "SSW 15 beginnt", "SSW 16 beginnt", "SSW 17 beginnt"]);
    expect(wochen[0].text).toContain("eine Zitrone");
    expect(standAm(termin, wochen[0].datum)).toMatchObject({ woche: 14, tag: 0 });
    const proTag = new Map<string, number>();
    for (const g of plan) proTag.set(alsIso(g.datum), (proTag.get(alsIso(g.datum)) ?? 0) + 1);
    expect(Math.max(...proTag.values())).toBe(1);
  });

  test("S-3: Terminkorrektur verschiebt die Wochenhinweise", () => {
    const spaeter = erinnerungsplan({ ...basis, termin: plusTage(termin, 3), einstellung: { ...beides, taeglich: false } });
    expect(alsIso(spaeter[0].datum)).toBe(alsIso(wochenbeginn(plusTage(termin, 3), 13)));
    expect(spaeter[0].titel).toBe("SSW 13 beginnt");
  });

  test("nach SSW 42 keine Erinnerungen mehr", () => {
    const spaet = plusTage(termin, 13); // SSW 41+6
    const plan = erinnerungsplan({ ...basis, heute: spaet, einstellung: beides });
    expect(plan.every((g) => standAm(termin, g.datum).woche <= 42)).toBe(true);
    expect(plan.length).toBeLessThanOrEqual(8);
    expect(erinnerungsplan({ ...basis, heute: plusTage(termin, 30), einstellung: beides })).toEqual([]);
  });

  test("Ton: nie vorwurfsvoll, keine Serie", () => {
    const alle = [...TAGESTEXTE, ...erinnerungsplan({ ...basis, einstellung: beides }).map((g) => g.text)].join(" ").toLowerCase();
    for (const wort of ["verpasst", "vergessen", "serie", "streak", "noch nicht", "schon lange", "musst"]) expect(alle).not.toContain(wort);
  });

  test("Uhrzeit in 15-Minuten-Schritten, über Mitternacht", () => {
    expect(uhrzeitVerschieben(23, 45, 15)).toEqual({ stunde: 0, minute: 0 });
    expect(uhrzeitVerschieben(0, 0, -15)).toEqual({ stunde: 23, minute: 45 });
  });

  test("Speichern und Laden, kaputte Daten gelten als aus", () => {
    expect(deserialisiereErinnerung(serialisiereErinnerung(beides))).toEqual(beides);
    expect(deserialisiereErinnerung("{kaputt")).toEqual(ERINNERUNG_AUS);
    expect(deserialisiereErinnerung(JSON.stringify({ version: 1, taeglich: true, stunde: 30, minute: 0 }))).toEqual(ERINNERUNG_AUS);
  });
});
