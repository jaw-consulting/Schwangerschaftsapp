import { deserialisiere as profilLesen, serialisiere } from "../daten/profil";
import { deserialisiereBrief } from "../logik/brief";
import { deserialisiereErinnerung, ERINNERUNG_AUS } from "../logik/erinnerung";
import { datenExport } from "../logik/export";
import { deserialisiereFortschritt, LEER, punkte } from "../logik/fortschritt";

/** Robustheit: Was auch immer im Speicher liegt (alte Version, halb geschrieben, fremd), die App stürzt nicht. */
const MUELL = ["", "null", "[]", "{}", "42", '"text"', "{kaputt", '{"version":2}', '{"version":1}', '{"version":1,"lektionen":null}', "\u0000", "x".repeat(5000)];

describe("Robustheit gespeicherter Daten", () => {
  test("Kein Leser wirft, egal was im Speicher liegt", () => {
    for (const m of MUELL) {
      expect(() => profilLesen(m)).not.toThrow();
      expect(() => deserialisiereFortschritt(m)).not.toThrow();
      expect(() => deserialisiereErinnerung(m)).not.toThrow();
      expect(() => deserialisiereBrief(m)).not.toThrow();
    }
    expect(deserialisiereErinnerung("{kaputt")).toEqual(ERINNERUNG_AUS);
    expect(deserialisiereFortschritt("{kaputt")).toEqual(LEER);
  });

  test("Altes Profil vom ersten Stand (ohne Vater-Fakten, Mehrlinge, Geburt) lädt mit sicheren Vorgaben", () => {
    const alt = JSON.stringify({ version: 1, land: "DE", rolle: "partner", termin: "2027-05-01", einwilligungAm: "2026-12-05T09:00:00.000Z" });
    const p = profilLesen(alt)!;
    expect(p).toMatchObject({ land: "DE", rolle: "partner", vaterFakten: false, mehrlinge: false, geburt: null, beendetAm: null, nachfrageAb: null });
    expect(profilLesen(serialisiere(p))).toEqual(p);
  });

  test("Fortschritt mit einzelnen kaputten Einträgen: gute bleiben, Export und Punkte laufen", () => {
    const f = deserialisiereFortschritt(
      JSON.stringify({
        version: 1,
        lektionen: { gut: { am: "2026-12-22T08:00:00.000Z" }, kaputt: null, ohneDatum: {} },
        angefangen: { a: 2, b: "drei", c: -1 },
        karten: [12, "13", 14.5],
        abzeichen: { "erste-lektion": "2026-12-22T08:00:00.000Z", schrott: 5 },
        ungesehen: ["gibt-es-nicht"],
      }),
    );
    expect(Object.keys(f.lektionen)).toEqual(["gut"]);
    expect(f.angefangen).toEqual({ a: 2 });
    expect(f.karten).toEqual([12]);
    expect(Object.keys(f.abzeichen)).toEqual(["erste-lektion"]);
    expect(f.ungesehen).toEqual([]);
    expect(() => punkte(f)).not.toThrow();
    const p = profilLesen(JSON.stringify({ version: 1, land: "CH", rolle: "schwanger", termin: "2027-05-01", einwilligungAm: "2026-12-05T09:00:00.000Z" }))!;
    expect(() => datenExport(p, f, ERINNERUNG_AUS, { app: "Sprössling", land: "Schweiz", lektion: () => undefined }, new Date())).not.toThrow();
  });

  test("Unbekanntes Land oder Rolle aus einer künftigen Version gilt als kein Profil, statt falsche Notrufnummern zu zeigen", () => {
    expect(profilLesen(JSON.stringify({ version: 1, land: "IT", rolle: "schwanger", termin: "2027-05-01", einwilligungAm: "x" }))).toBeNull();
  });
});
