import { dateiQuelle, wochenpaket } from "../inhalte/quelle";
import {
  LEER,
  deserialisiereFortschritt,
  lektionAbschliessen,
  meilensteine,
  punkte,
  schrittMerken,
  serialisiereFortschritt,
} from "../logik/fortschritt";
import { istRichtig, richtigeAntwortText, rueckmeldung, schritte } from "../logik/lektion";

const paket = wochenpaket(dateiQuelle, 13, "CH", "schwanger");
const am = "2026-12-05T10:00:00.000Z";

describe("Fortschritt", () => {
  test("Punkte nur beim ersten Abschluss, erstes Abzeichen", () => {
    const a = lektionAbschliessen(LEER, paket[0], paket, am);
    expect(a.ereignisse).toEqual({ punkte: 10, karte: null, abzeichen: ["erste-lektion"] });
    expect(punkte(a.fortschritt)).toBe(10);
    const b = lektionAbschliessen(a.fortschritt, paket[0], paket, am);
    expect(b.ereignisse.punkte).toBe(0);
    expect(b.fortschritt).toBe(a.fortschritt);
  });
  test("ganzes Wochenpaket: Sammelkarte und Abzeichen, genau einmal", () => {
    let f = LEER;
    const alle = paket.map((l) => {
      const r = lektionAbschliessen(f, l, paket, am);
      f = r.fortschritt;
      return r.ereignisse;
    });
    expect(alle.slice(0, -1).every((e) => e.karte === null)).toBe(true);
    expect(alle.at(-1)).toEqual({ punkte: 10, karte: 13, abzeichen: ["erstes-wochenpaket"] });
    expect(f.karten).toEqual([13]);
    expect(punkte(f)).toBe(10 * paket.length);
  });
  test("keine Serie, kein Verlust: Fortschritt kennt nur Hinzufügen", () => {
    expect(Object.keys(LEER).sort()).toEqual(["abzeichen", "angefangen", "karten", "lektionen", "version"]);
  });
  test("angefangene Lektion merkt sich den Schritt und vergisst ihn nach Abschluss", () => {
    const f = schrittMerken(LEER, paket[0].id, 3);
    expect(f.angefangen[paket[0].id]).toBe(3);
    const fertig = lektionAbschliessen(f, paket[0], paket, am).fortschritt;
    expect(fertig.angefangen[paket[0].id]).toBeUndefined();
    expect(schrittMerken(fertig, paket[0].id, 1)).toBe(fertig);
  });
  test("Trimester-Meilensteine nach erreichter Woche, auch beim späten Einstieg", () => {
    expect(meilensteine(LEER, 12, am).neu).toEqual([]);
    const a = meilensteine(LEER, 30, am);
    expect(a.neu).toEqual(["trimester-2", "trimester-3"]);
    expect(meilensteine(a.fortschritt, 31, am).neu).toEqual([]);
  });
  test("Terminänderung (S-3): Fortschritt hängt an Lektionen und Wochen, nicht am Termin", () => {
    let f = LEER;
    for (const l of paket) f = lektionAbschliessen(f, l, paket, am).fortschritt;
    // Ein früherer Termin verändert den gespeicherten Fortschritt nicht, nur die angezeigte Woche.
    const zurueck = deserialisiereFortschritt(serialisiereFortschritt(f));
    expect(zurueck).toEqual(f);
    expect(meilensteine(zurueck, 10, am).fortschritt.karten).toEqual([13]);
  });
  test("kaputte Daten ergeben leeren Fortschritt", () => {
    expect(deserialisiereFortschritt("{")).toEqual(LEER);
    expect(deserialisiereFortschritt(JSON.stringify({ version: 9 }))).toEqual(LEER);
  });
});

describe("Lektionsablauf", () => {
  test("Karten, dann Fragen, dann Abschluss", () => {
    const l = paket[0];
    const s = schritte(l);
    expect(s.filter((x) => x.art === "karte")).toHaveLength(l.karten.length);
    expect(s.filter((x) => x.art === "frage")).toHaveLength(l.fragen.length);
    expect(s.at(-1)).toEqual({ art: "ende" });
  });
  test("Antworten auswerten", () => {
    const quiz = { typ: "quiz" as const, frage: "?", antworten: ["a", "b", "c"], richtig: 2, erklaerung: "e" };
    expect(istRichtig(quiz, 2)).toBe(true);
    expect(istRichtig(quiz, 1)).toBe(false);
    expect(richtigeAntwortText(quiz)).toBe("b");
    const wf = { typ: "wahrfalsch" as const, aussage: "x", wahr: false, erklaerung: "e" };
    expect(istRichtig(wf, false)).toBe(true);
    const wi = { typ: "wischen" as const, aussage: "x", okay: false, erklaerung: "e" };
    expect(istRichtig(wi, true)).toBe(false);
    expect(richtigeAntwortText(wi)).toBe("Besser meiden");
  });
  test("Rückmeldung bei falscher Antwort ist freundlich", () => {
    expect(rueckmeldung(false)).toBe("Gute Frage, viele denken das.");
  });
});
