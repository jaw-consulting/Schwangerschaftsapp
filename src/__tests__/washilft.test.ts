import gebuendelt from "../inhalte/generiert/inhalte.json";
import { inhalte, WasHilft } from "../inhalte";
import { dateiQuelle, inhaltsfehler } from "../inhalte/quelle";
import { wasHilftSuchen } from "../logik/suche";

const karten = inhalte.wasHilft();

test("14 Karten, alle als Entwurf, Prüfnotiz bleibt aus der App", () => {
  expect(karten).toHaveLength(14);
  expect(karten.every((k) => k.status === "entwurf")).toBe(true);
  expect(JSON.stringify(gebuendelt.wasHilft)).not.toContain("pruefnotiz");
});

test("jede Karte hat Hilfe-Teil, Hausmittel-Teil und Quellen mit Link", () => {
  for (const k of karten) {
    expect(k.holDirHilfe.length).toBeGreaterThan(0);
    expect(k.kannGuttun.length).toBeGreaterThan(0);
    expect(k.quellen.every((q) => q.url)).toBe(true);
  }
});

test("Suche über Beschwerde und Stichworte", () => {
  expect(wasHilftSuchen(karten, "Sodbrennen", "CH").map((k) => k.beschwerde)).toEqual(["Sodbrennen"]);
  expect(wasHilftSuchen(karten, "Kopfweh", "CH").map((k) => k.beschwerde)).toEqual(["Kopfschmerzen"]);
  expect(wasHilftSuchen(karten, "was hilft bei Übelkeit", "DE").map((k) => k.beschwerde)).toEqual(["Übelkeit und Erbrechen"]);
  expect(wasHilftSuchen(karten, "Wadenkrampf", "AT").map((k) => k.beschwerde)).toEqual(["Wadenkrämpfe"]);
  expect(wasHilftSuchen(karten, "Sushi", "CH")).toEqual([]);
  expect(wasHilftSuchen(karten, "", "CH")).toHaveLength(14);
});

test("Prüfung meldet Dosierungen, Heilversprechen und fehlende Links", () => {
  const k = karten[0];
  const mit = (aenderung: Partial<WasHilft>) => ({ ...dateiQuelle, wasHilft: () => [{ ...k, ...aenderung }] });
  expect(inhaltsfehler(mit({ kannGuttun: ["Nimm 500 mg davon."] })).join()).toContain("keine Dosierungen");
  expect(inhaltsfehler(mit({ kannGuttun: ["Ingwer heilt das."] })).join()).toContain("nie \"heilt\"");
  expect(inhaltsfehler(mit({ quellen: [{ titel: "X", url: null, abgerufenAm: null, stand: null }] })).join()).toContain("Titel und Link");
  expect(inhaltsfehler(mit({ holDirHilfe: [] })).join()).toContain("Hol dir Hilfe");
});
