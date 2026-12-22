import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DUNKEL, Farben, HELL } from "../ui/farben";

function helligkeit(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function kontrast(a: string, b: string): number {
  const [x, y] = [helligkeit(a), helligkeit(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Alle Paare aus Schrift und Grund, die in der App vorkommen. */
const paare = (f: Farben): [string, string][] => [
  ...Object.values(f.felder).map((feld): [string, string] => [f.text, feld]),
  ...[f.hintergrund, f.flaeche, f.akzentFlaeche, f.entwurfFlaeche, f.notfallFlaeche, f.wegDran, f.leer].map((g): [string, string] => [f.text, g]),
  [f.textLeise, f.hintergrund],
  [f.textLeise, f.flaeche],
  [f.textLeise, f.leer],
  [f.akzent, f.hintergrund],
  [f.akzent, f.flaeche],
  [f.akzent, f.akzentFlaeche],
  [f.gut, f.flaeche],
  [f.gut, f.gutFlaeche],
  [f.text, f.gutFlaeche],
  [f.akzentText, f.akzent],
  [f.akzentText, f.akzentDunkel],
  [f.notfall, f.hintergrund],
  [f.notfall, f.flaeche],
  [f.notfall, f.notfallFlaeche],
  [f.notrufText, f.notruf],
  [f.entwurf, f.entwurfFlaeche],
  [f.tinte, f.sonne],
  [f.tinte, f.spross],
];

test.each([
  ["hell", HELL],
  ["dunkel", DUNKEL],
])("Texte sind auf allen Flächen gut lesbar, mindestens 4,5:1 (%s)", (_, f) => {
  const schwach = paare(f).filter(([a, b]) => kontrast(a, b) < 4.5);
  expect(schwach).toEqual([]);
});

test("Bildschirme nutzen keine festen Farben, sonst passen sie nicht zur dunklen Fassung", () => {
  const src = join(__dirname, "..");
  const dateien = ["app", "ui"].flatMap((o) => readdirSync(join(src, o), { recursive: true, encoding: "utf8" }).map((d) => join(src, o, d))).filter((d) => d.endsWith(".tsx"));
  expect(dateien.length).toBeGreaterThan(20);
  const treffer = dateien.filter((d) => /["'](#[0-9a-f]{3,8}|rgba?\()/i.test(readFileSync(d, "utf8")));
  expect(treffer).toEqual([]);
});
