import { entwicklungsstufe, ERSTE_WOCHE, inhalte, LETZTE_WOCHE } from "../inhalte";
import { babySvg } from "../ui/bilder/baby";
import { svg, wochenbild } from "../ui/bilder/fruechte";
import { sproesslingSvg } from "../ui/bilder/sproessling";

const wochen = Array.from({ length: LETZTE_WOCHE - ERSTE_WOCHE + 1 }, (_, i) => ERSTE_WOCHE + i);

test("jede Woche hat ein eigenes, vollständiges Bild", () => {
  const namen = wochen.map((w) => wochenbild(w).bild);
  expect(new Set(namen).size).toBe(wochen.length);
  for (const n of namen) expect(svg(n)).not.toMatch(/undefined|NaN/);
  for (const stufe of [1, 2, 3] as const) expect(sproesslingSvg(stufe, "froh")).not.toMatch(/undefined|NaN/);
});

test("das Farbfeld wechselt jede Woche", () => {
  for (const w of wochen.slice(1)) expect(wochenbild(w).feld).not.toBe(wochenbild(w - 1).feld);
});

test("jede Woche bis SSW 40 hat ein eigenes Babybild und eine Entwicklungsstufe", () => {
  const bilder = wochen.map((w) => babySvg(w));
  for (const b of bilder) expect(b).not.toMatch(/undefined|NaN/);
  // Ab SSW 40 ist das Baby ausgewachsen, das Bild bleibt gleich.
  expect(new Set(bilder).size).toBe(40 - ERSTE_WOCHE + 1);
  for (const w of wochen) expect(entwicklungsstufe(inhalte, w).text).toBeTruthy();
});
