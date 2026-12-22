import { ausEingabe, eingabeFormatieren, plusTage } from "../logik/datum";
import { anzeigewoche, standAlsText, standAm } from "../logik/schwangerschaft";
import { endeEintrag, endeTitel } from "../logik/texte";

test("Q-9: Datum wird beim Tippen formatiert", () => {
  expect(eingabeFormatieren("1")).toBe("1");
  expect(eingabeFormatieren("1406")).toBe("14.06");
  expect(eingabeFormatieren("14062027")).toBe("14.06.2027");
  expect(eingabeFormatieren("14.06.2027")).toBe("14.06.2027");
  expect(eingabeFormatieren("140620271")).toBe("14.06.2027");
});

test("Q-4: nach 42+0 keine weiteren Wochen", () => {
  const termin = { jahr: 2027, monat: 6, tag: 8 };
  const s42 = standAm(termin, plusTage(termin, 14));
  expect(standAlsText(s42)).toBe("SSW 42+0");
  const s44 = standAm(termin, plusTage(termin, 30));
  expect(standAlsText(s44)).toBe("über SSW 42");
  expect(anzeigewoche(s44)).toBe(42);
});

test("Q-7: Ansprache für Partner:in", () => {
  expect(endeEintrag("schwanger")).toBe("Meine Schwangerschaft hat geendet");
  expect(endeEintrag("partner")).toBe("Die Schwangerschaft hat geendet");
  expect(endeTitel("partner")).toBe("Die Schwangerschaft hat geendet");
});

test("Testkunden T-9: getippte Punkte schliessen Tag und Monat ab, zweistellige Jahre", () => {
  expect(eingabeFormatieren("14.6.27")).toBe("14.06.27");
  expect(eingabeFormatieren("1.6.2027")).toBe("01.06.2027");
  expect(eingabeFormatieren("1.")).toBe("01.");
  expect(eingabeFormatieren("14.")).toBe("14.");
  expect(eingabeFormatieren("14")).toBe("14");
  expect(eingabeFormatieren("14.0")).toBe("14.0");
  expect(eingabeFormatieren("1/6/2027")).toBe("01.06.2027");
  // T-31: ohne Punkte, Monat einstellig
  expect(eingabeFormatieren("1462027")).toBe("14.06.2027");
  expect(eingabeFormatieren("14062027")).toBe("14.06.2027");
  expect(eingabeFormatieren("3")).toBe("3");
  expect(ausEingabe("14.06.27")).toEqual({ tag: 14, monat: 6, jahr: 2027 });
});
