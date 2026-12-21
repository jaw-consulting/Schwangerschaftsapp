import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { dateiQuelle, PERSONEN, THEMEN } from "../inhalte/quelle";

type Feld = { name: string; options?: (string | { value: string })[]; types?: { name: string; fields: Feld[] }[]; fields?: Feld[] };
type Sammlung = { name: string; fields?: Feld[]; files?: { fields: Feld[] }[] };

const config = load(readFileSync(join(__dirname, "../../cms/config.yml"), "utf8")) as { collections: Sammlung[] };
const sammlung = (name: string) => config.collections.find((c) => c.name === name)!;
const namen = (f: Feld[]) => f.map((x) => x.name).sort();
const ohneId = (o: object) => Object.keys(o).filter((k) => k !== "id").sort();

// Die Redaktionsoberfläche muss genau die Felder schreiben, die die App liest.
describe("Redaktionsoberfläche (cms/config.yml)", () => {
  test("Lektionen: gleiche Felder wie die Inhaltsdateien", () => {
    expect(namen(sammlung("lektionen").fields!)).toEqual(ohneId(dateiQuelle.lektionen()[0]));
  });
  test("Fragetypen und ihre Felder", () => {
    const fragen = sammlung("lektionen").fields!.find((f) => f.name === "fragen")!;
    expect(fragen.types!.map((t) => t.name).sort()).toEqual(["quiz", "wahrfalsch", "wischen"]);
    for (const l of dateiQuelle.lektionen()) {
      for (const f of l.fragen) {
        const typ = fragen.types!.find((t) => t.name === f.typ)!;
        expect([...namen(typ.fields), "typ"].sort()).toEqual(Object.keys(f).sort());
      }
    }
  });
  test("Themen stimmen mit der App überein", () => {
    const thema = sammlung("lektionen").fields!.find((f) => f.name === "thema")!;
    expect(thema.options).toEqual([...THEMEN]);
  });
  test("Wochen: gleiche Felder wie die Inhaltsdateien", () => {
    expect(namen(sammlung("wochen").fields!)).toEqual(ohneId(dateiQuelle.wochen()[0]));
  });
  test("Länder: gleiche Felder wie die Inhaltsdatei", () => {
    const liste = sammlung("laender").files![0].fields[0];
    expect(namen(liste.fields!)).toEqual(Object.keys(dateiQuelle.laender()[0]).sort());
  });
});

test("Darf ich: gleiche Felder wie die Inhaltsdateien", () => {
  expect(namen(sammlung("darfich").fields!)).toEqual(ohneId(dateiQuelle.darfIch()[0]));
});

test("Aussehen des Babys: gleiche Felder wie die Inhaltsdateien", () => {
  expect(namen(sammlung("entwicklung").fields!)).toEqual(ohneId(dateiQuelle.entwicklung()[0]));
});

test("Wochenfakten: gleiche Felder wie die Inhaltsdateien", () => {
  const felder = sammlung("fakten").fields!;
  const beispiel = dateiQuelle.fakten()[0];
  expect(namen(felder)).toEqual(ohneId(beispiel));
  for (const person of PERSONEN) expect(namen(felder.find((f) => f.name === person)!.fields!)).toEqual(Object.keys(beispiel[person]).sort());
});
