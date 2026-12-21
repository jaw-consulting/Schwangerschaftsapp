import { dateiQuelle, ERSTE_WOCHE, inhaltsfehler, LETZTE_WOCHE, PERSONEN, wochenfakten } from "../inhalte/quelle";
import { Wochenfakten } from "../inhalte/typen";

const mitFakten = (fakten: Wochenfakten[]) => inhaltsfehler({ ...dateiQuelle, fakten: () => fakten }).join("\n");

test("jede Woche hat je einen Fakt zu Mutter, Vater und Kind, ohne Wiederholung", () => {
  const texte = new Set<string>();
  for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) for (const p of PERSONEN) texte.add(wochenfakten(dateiQuelle, w)[p].text);
  expect(texte.size).toBe((LETZTE_WOCHE - ERSTE_WOCHE + 1) * 3);
});

test("ausserhalb von SSW 4 bis 42 gelten die ersten oder letzten Fakten", () => {
  expect(wochenfakten(dateiQuelle, 1).woche).toBe(ERSTE_WOCHE);
  expect(wochenfakten(dateiQuelle, 45).woche).toBe(LETZTE_WOCHE);
});

test("meldet fehlende Woche, Wiederholung, fehlende Quelle und zu langen Text", () => {
  const [a, b, ...rest] = dateiQuelle.fakten();
  expect(mitFakten([a, ...rest])).toMatch(/SSW 5: genau ein Eintrag/);
  expect(mitFakten([a, { ...b, vater: a.vater }, ...rest])).toMatch(/SSW 5, vater: Fakt kommt schon/);
  expect(mitFakten([a, { ...b, kind: { ...b.kind, quellen: [] } }, ...rest])).toMatch(/SSW 5, kind: Quelle/);
  expect(mitFakten([a, { ...b, mutter: { ...b.mutter, text: "Wort ".repeat(36) } }, ...rest])).toMatch(/mehr als 35 Wörter/);
});
