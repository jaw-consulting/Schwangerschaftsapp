import { alsText, heute } from "../logik/datum";
import { Profil } from "../daten/profil";
import { ERINNERUNG_AUS } from "../logik/erinnerung";
import { datenExport } from "../logik/export";
import { LEER } from "../logik/fortschritt";

const profil: Profil = { land: "CH", rolle: "schwanger", termin: { jahr: 2027, monat: 6, tag: 26 }, einwilligungAm: "2026-12-21T10:00:00.000Z", beendetAm: null, vaterFakten: false, mehrlinge: false, geburt: null, nachfrageAb: null };
const namen = { app: "Sprössling", land: "Schweiz", lektion: (id: string) => (id === "a" ? "Käse: Was geht?" : undefined) };

describe("D-5 Datenexport", () => {
  test("enthält alle gespeicherten Angaben lesbar und als JSON", () => {
    const f = { ...LEER, lektionen: { a: { am: "2026-12-22T08:00:00.000Z" } }, karten: [13], abzeichen: { "erste-lektion": "2026-12-22T08:00:00.000Z" } };
    const text = datenExport(profil, f, { taeglich: true, stunde: 19, minute: 30, neueWoche: false }, namen, new Date("2026-12-23T12:00:00Z"));
    // Datum in Ortszeit (Q-35): in UTC+14 ist 10:00 UTC schon der nächste Tag. Darum hier aus der Ortszeit gerechnet.
    const ort = (iso: string) => alsText(heute(new Date(iso)));
    for (const teil of ["Schweiz", "26.06.2027", "Ich bin schwanger", ort("2026-12-21T10:00:00.000Z"), `Käse: Was geht?, am ${ort("2026-12-22T08:00:00.000Z")}`, "10 Punkte", "Erste Lektion", "SSW 13", "ja, um 19:30", "Neue Woche: aus"]) expect(text).toContain(teil);
    const json = JSON.parse(text.slice(text.lastIndexOf("\n") + 1));
    expect(json.profil.termin).toBe("2027-06-26");
    expect(json.fortschritt.lektionen.a.am).toBe("2026-12-22T08:00:00.000Z");
  });

  test("nach S-1 steht das Ende drin, ohne Fortschritt ein klarer Satz", () => {
    const text = datenExport({ ...profil, beendetAm: "2027-01-05T09:00:00.000Z" }, LEER, ERINNERUNG_AUS, namen, new Date());
    expect(text).toContain("Schwangerschaft beendet am: 05.01.2027");
    expect(text).toContain("Noch keine Lektion abgeschlossen");
  });
});

test("Q-35: Daten in Ortszeit, nicht UTC", () => {
  const spaet = new Date(2026, 11, 22, 0, 30); // 22.12. 00:30 Ortszeit
  const text = datenExport({ ...profil, einwilligungAm: spaet.toISOString() }, LEER, ERINNERUNG_AUS, namen, spaet);
  expect(text).toContain("Erstellt am 22.12.2026");
  expect(text).toContain("Einwilligung am: 22.12.2026");
});
