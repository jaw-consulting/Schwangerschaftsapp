import { dateiQuelle, wochenpaket } from "../inhalte/quelle";
import {
  LEER,
  albumWochen,
  gesehen,
  deserialisiereFortschritt,
  lektionAbschliessen,
  meilensteine,
  punkte,
  schrittMerken,
  serialisiereFortschritt,
} from "../logik/fortschritt";
import { aufloesung, dauerMinuten, dauerText, paketDauerText, paketVorschau, istRichtig, richtigeAntwortText, rueckmeldung, schritte } from "../logik/lektion";
import { einstiegswoche } from "../logik/schwangerschaft";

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
    expect(Object.keys(LEER).sort()).toEqual(["abzeichen", "angefangen", "karten", "lektionen", "ungesehen", "version"]);
  });
  test("angefangene Lektion merkt sich den Schritt und vergisst ihn nach Abschluss", () => {
    const f = schrittMerken(LEER, paket[0].id, 3);
    expect(f.angefangen[paket[0].id]).toBe(3);
    expect(schrittMerken(f, paket[0].id, 1).angefangen[paket[0].id]).toBe(3);
    const fertig = lektionAbschliessen(f, paket[0], paket, am).fortschritt;
    expect(fertig.angefangen[paket[0].id]).toBeUndefined();
    expect(schrittMerken(fertig, paket[0].id, 1)).toBe(fertig);
  });
  test("Trimester-Meilensteine nach erreichter Woche, auch beim späten Einstieg", () => {
    expect(meilensteine(LEER, 12, am).neu).toEqual([]);
    const a = meilensteine(LEER, 30, am);
    expect(a.neu).toEqual(["trimester-2", "trimester-3"]);
    expect(meilensteine(a.fortschritt, 31, am).neu).toEqual([]);
    // Q-12: beim Einstieg ab SSW 28 nur das aktuelle Trimester feiern
    expect(a.fortschritt.ungesehen).toEqual(["trimester-3"]);
    const b = meilensteine(LEER, 20, am);
    expect(b.fortschritt.ungesehen).toEqual(["trimester-2"]);
    expect(meilensteine(b.fortschritt, 28, am).fortschritt.ungesehen).toEqual(["trimester-2", "trimester-3"]);
    expect(gesehen(a.fortschritt).ungesehen).toEqual([]);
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
    expect(aufloesung(wi)).toBe("Richtig ist: Besser meiden.");
    expect(aufloesung({ typ: "wahrfalsch", aussage: "a", wahr: false, erklaerung: "e" })).toBe("Die Aussage stimmt nicht.");
  });
  test("Dauer: jede Lektion ist kurz, mindestens eine Minute", () => {
    for (const l of dateiQuelle.lektionen()) {
      expect(dauerMinuten(l)).toBeGreaterThanOrEqual(1);
      expect(dauerMinuten(l)).toBeLessThanOrEqual(3);
      expect(dauerText(l)).toMatch(/^etwa (1 Minute|[23] Minuten)$/);
    }
  });
  test("Vorschau und Dauer eines Pakets", () => {
    const alle = dateiQuelle.lektionen();
    const warn = alle.find((l) => l.warnzeichen)!;
    const [a, b] = alle.filter((l) => !l.warnzeichen && l.thema !== "Körper & Baby");
    const baby = alle.find((l) => !l.warnzeichen && l.thema === "Körper & Baby")!;
    expect(paketVorschau([a])).toBe(`„${a.titel}“`);
    expect(paketVorschau([warn, a, b])).toBe(`„${a.titel}“ und 2 weitere`);
    expect(paketVorschau([baby, a])).toBe(`„${a.titel}“ und eine weitere`);
    expect(paketVorschau([baby])).toBe(`„${baby.titel}“`);
    expect(paketVorschau([warn])).toBe("");
    expect(paketVorschau([])).toBe("");
    expect(paketDauerText([a])).toBe(`1 Lektion, ${dauerText(a)}`);
    expect(paketDauerText([a, b])).toBe(`2 Lektionen, zusammen etwa ${dauerMinuten(a) + dauerMinuten(b)} Minuten`);
  });
  test("Rückmeldung bei falscher Antwort ist freundlich", () => {
    expect(rueckmeldung(false)).toBe("Das denken viele.");
  });
});

describe("Album (F-11)", () => {
  test("beginnt bei der Einstiegswoche", () => {
    const w = albumWochen(20, [], 4, 42);
    expect(w[0]).toBe(20);
    expect(w.at(-1)).toBe(42);
    expect(w).toHaveLength(23);
  });
  test("frühere Karten erscheinen, wenn ein früheres Paket gemacht wurde", () => {
    expect(albumWochen(20, [13, 21], 4, 42)[0]).toBe(13);
  });
  test("Einstieg vor SSW 4 beginnt bei SSW 4", () => {
    expect(albumWochen(2, [], 4, 42)[0]).toBe(4);
  });
  test("Einstiegswoche aus Einwilligung und Termin, verschiebt sich mit dem Termin", () => {
    // Termin 08.06.2027 → am 11.12.2026 ist SSW 14+3
    expect(einstiegswoche({ jahr: 2027, monat: 6, tag: 8 }, "2026-12-11T12:00:00")).toBe(14);
    expect(einstiegswoche({ jahr: 2027, monat: 6, tag: 1 }, "2026-12-11T12:00:00")).toBe(15);
    expect(einstiegswoche({ jahr: 2027, monat: 6, tag: 8 }, "kaputt")).toBe(0);
  });
});

test("Testkunden T-11: Einstieg mitten im Trimester feiert nicht, ein späterer Wechsel schon", () => {
  const spaet = meilensteine(LEER, 31, "2026-12-23", 31);
  expect(spaet.fortschritt.abzeichen["trimester-3"]).toBeTruthy();
  expect(spaet.fortschritt.ungesehen).toEqual([]);
  const frueh = meilensteine(LEER, 28, "2026-12-23", 26);
  expect(frueh.fortschritt.ungesehen).toEqual(["trimester-3"]);
});
