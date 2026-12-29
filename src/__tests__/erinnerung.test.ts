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
const basis = { termin, beendet: false, heute, stunde: 12, minute: 0 };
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

  test("T-57: Ist das Wochenpaket fertig, bis zur neuen Woche keine täglichen Texte", () => {
    const woche = standAm(termin, heute).woche;
    const plan = erinnerungsplan({ ...basis, einstellung: beides, fertigeWochen: [woche] });
    expect(plan.filter((g) => g.art === "taeglich" && standAm(termin, g.datum).woche === woche)).toEqual([]);
    expect(plan.some((g) => g.art === "taeglich" && standAm(termin, g.datum).woche === woche + 1)).toBe(true);
    expect(plan.some((g) => g.art === "woche" && standAm(termin, g.datum).woche === woche + 1)).toBe(true);
  });

  test("Wochenhinweis am ersten Tag der Woche, ersetzt an dem Tag die tägliche", () => {
    const plan = erinnerungsplan({ ...basis, einstellung: beides });
    const wochen = plan.filter((g) => g.art === "woche");
    expect(wochen).toHaveLength(4);
    expect(standAm(termin, wochen[0].datum)).toMatchObject({ woche: 14, tag: 0 });
    const proTag = new Map<string, number>();
    for (const g of plan) proTag.set(alsIso(g.datum), (proTag.get(alsIso(g.datum)) ?? 0) + 1);
    expect(Math.max(...proTag.values())).toBe(1);
  });

  test("S-3: Terminkorrektur verschiebt die Wochenhinweise", () => {
    const spaeter = erinnerungsplan({ ...basis, termin: plusTage(termin, 3), einstellung: { ...beides, taeglich: false } });
    expect(alsIso(spaeter[0].datum)).toBe(alsIso(wochenbeginn(plusTage(termin, 3), 13)));
    expect(standAm(plusTage(termin, 3), spaeter[0].datum)).toMatchObject({ woche: 13, tag: 0 });
  });

  test("nach SSW 42 keine Erinnerungen mehr", () => {
    const spaet = plusTage(termin, 13); // SSW 41+6
    const plan = erinnerungsplan({ ...basis, heute: spaet, einstellung: beides });
    expect(plan.every((g) => standAm(termin, g.datum).woche <= 42)).toBe(true);
    expect(plan.length).toBeLessThanOrEqual(8);
    expect(erinnerungsplan({ ...basis, heute: plusTage(termin, 30), einstellung: beides })).toEqual([]);
  });

  test("Q-19/Q-20: Sperrbildschirm verrät keine Schwangerschaft und passt für beide Rollen", () => {
    const plan = erinnerungsplan({ ...basis, einstellung: beides });
    const alle = plan.map((g) => `${g.titel} ${g.text}`).join(" ").toLowerCase();
    for (const wort of ["ssw", "baby", "schwanger", "kugel", "bauch", "woche", "geburt", "euer", "wochenpaket"]) expect(alle).not.toContain(wort);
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
