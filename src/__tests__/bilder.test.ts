import { entwicklungsstufe, ERSTE_WOCHE, inhalte, LETZTE_WOCHE } from "../inhalte";
import { babySvg } from "../ui/bilder/baby";
import { svg, wochenbild } from "../ui/bilder/fruechte";
import { sproesslingSvg } from "../ui/bilder/sproessling";
import { farben } from "../ui/farben";

const wochen = Array.from({ length: LETZTE_WOCHE - ERSTE_WOCHE + 1 }, (_, i) => ERSTE_WOCHE + i);

function helligkeit(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function kontrast(a: string, b: string): number {
  const [x, y] = [helligkeit(a), helligkeit(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

test("jede Woche hat ein eigenes, vollständiges Bild", () => {
  const namen = wochen.map((w) => wochenbild(w).bild);
  expect(new Set(namen).size).toBe(wochen.length);
  for (const n of namen) expect(svg(n)).not.toMatch(/undefined|NaN/);
  for (const stufe of [1, 2, 3] as const) expect(sproesslingSvg(stufe, "froh")).not.toMatch(/undefined|NaN/);
});

test("das Farbfeld wechselt jede Woche", () => {
  for (const w of wochen.slice(1)) expect(wochenbild(w).feld).not.toBe(wochenbild(w - 1).feld);
});

test("Texte sind auf allen Flächen gut lesbar (mindestens 4,5:1)", () => {
  for (const w of wochen) expect(kontrast(farben.text, wochenbild(w).feld)).toBeGreaterThanOrEqual(4.5);
  const paare: [string, string][] = [
    [farben.textLeise, farben.hintergrund],
    [farben.textLeise, farben.flaeche],
    [farben.textLeise, "#E9F0E4"],
    [farben.akzentText, farben.akzent],
    [farben.akzent, farben.akzentFlaeche],
    [farben.akzentText, farben.notfall],
    [farben.notfall, farben.notfallFlaeche],
    [farben.notfall, farben.hintergrund],
    [farben.entwurf, farben.entwurfFlaeche],
    [farben.text, farben.sonne],
    [farben.text, farben.spross],
  ];
  for (const [a, b] of paare) expect(kontrast(a, b)).toBeGreaterThanOrEqual(4.5);
});

test("jede Woche bis SSW 40 hat ein eigenes Babybild und eine Entwicklungsstufe", () => {
  const bilder = wochen.map(babySvg);
  for (const b of bilder) expect(b).not.toMatch(/undefined|NaN/);
  // Ab SSW 40 ist das Baby ausgewachsen, das Bild bleibt gleich.
  expect(new Set(bilder).size).toBe(40 - ERSTE_WOCHE + 1);
  for (const w of wochen) expect(entwicklungsstufe(inhalte, w).text).toBeTruthy();
});
