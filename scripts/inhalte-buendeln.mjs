// Fasst die Inhaltsdateien aus content/ zu einer Datei zusammen, die die App einbindet.
// Läuft automatisch vor start, test, typecheck und in EAS-Builds (siehe package.json).
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const wurzel = new URL("..", import.meta.url).pathname;
const inhalt = join(wurzel, "content");

function ordner(name) {
  const pfad = join(inhalt, name);
  return readdirSync(pfad)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const text = readFileSync(join(pfad, f), "utf8");
      try {
        return { id: basename(f, ".json"), ...JSON.parse(text) };
      } catch (e) {
        throw new Error(`content/${name}/${f} ist kein gültiges JSON: ${e.message}`);
      }
    });
}

const laender = JSON.parse(readFileSync(join(inhalt, "laender.json"), "utf8")).laender;
// Der Hinweis ist nur für Autorin und Hebamme.
const { _hinweis: _k, ...kliniktasche } = JSON.parse(readFileSync(join(inhalt, "kliniktasche.json"), "utf8"));
const { _hinweis: _g, ...geburtswuensche } = JSON.parse(readFileSync(join(inhalt, "geburtswuensche.json"), "utf8"));
const daten = { wochen: ordner("wochen"), lektionen: ordner("lektionen"), darfIch: ordner("darf-ich"),
  // Die Prüfnotiz ist nur für Autorin und Hebamme, sie kommt nicht in die App.
  brief: ordner("brief"),
  wasHilft: ordner("was-hilft").map(({ pruefnotiz: _intern, ...k }) => k), entwicklung: ordner("entwicklung"), fakten: ordner("fakten"), laender, kliniktasche, geburtswuensche };

const ziel = join(wurzel, "src", "inhalte", "generiert");
mkdirSync(ziel, { recursive: true });
writeFileSync(join(ziel, "inhalte.json"), JSON.stringify(daten));
console.log(`Inhalte gebündelt: ${daten.wochen.length} Wochen, ${daten.lektionen.length} Lektionen, ${daten.darfIch.length} "Darf ich"-Einträge, ${daten.wasHilft.length} "Was hilft bei"-Karten, ${daten.brief.length} Briefwochen, ${daten.entwicklung.length} Entwicklungsstufen, ${daten.fakten.length} Wochen mit Fakten, ${laender.length} Länder`);
