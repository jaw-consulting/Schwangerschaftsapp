import { dateiQuelle, inhaltsfehler } from "../inhalte/quelle";
import { DarfIch, Inhaltsquelle } from "../inhalte/typen";
import { normalisieren, suchen, wortformen } from "../logik/suche";

const alle = dateiQuelle.darfIch();
const fragen = (text: string, land: "CH" | "DE" | "AT" = "CH") => suchen(alle, text, land).map((e) => e.frage);

describe("Suche 'Darf ich …?' (F-05)", () => {
  test("Inhalte gültig, mindestens 10 Einträge", () => {
    expect(alle.length).toBeGreaterThanOrEqual(10);
    expect(inhaltsfehler(dateiQuelle)).toEqual([]);
  });
  test("findet über Frage, Stichwort, Umlaute und ganze Sätze", () => {
    expect(fragen("Sushi")).toEqual(["Darf ich Sushi essen?"]);
    expect(fragen("koffein")).toEqual(["Darf ich Kaffee trinken?"]);
    expect(fragen("Räucherlachs")).toEqual(["Darf ich Räucherlachs essen?"]);
    expect(fragen("raeucherlachs")).toEqual(["Darf ich Räucherlachs essen?"]);
    expect(fragen("darf ich in der schwangerschaft kaffee trinken")).toEqual(["Darf ich Kaffee trinken?"]);
    expect(fragen("käse").length).toBeGreaterThanOrEqual(2);
  });
  test("Q-14: Wortanfang statt Teilstring, einfache Mehrzahl", () => {
    expect(fragen("Ei")).toEqual(["Darf ich Tiramisu essen?"]);
    expect(fragen("Eier")).toEqual(["Darf ich Tiramisu essen?"]);
    expect(fragen("Wei")).toContain("Darf ich Camembert oder Brie essen?");
    expect(fragen("Katzen")).toEqual(["Darf ich mit der Katze kuscheln?"]);
    expect(wortformen("eier")).toContain("ei");
  });
  test("leere Suche zeigt alles, unbekanntes Wort nichts", () => {
    expect(fragen("")).toHaveLength(alle.length);
    expect(fragen("Fallschirmspringen")).toEqual([]);
  });
  test("Länder-Eintrag ersetzt den allgemeinen", () => {
    const at: DarfIch = { ...alle[0], id: "at", land: "AT", erklaerung: "Nur Österreich" };
    expect(suchen([...alle, at], alle[0].frage, "AT")[0].erklaerung).toBe("Nur Österreich");
    expect(suchen([...alle, at], alle[0].frage, "DE")[0].erklaerung).not.toBe("Nur Österreich");
  });
  test("Prüfung: keine Dosierungen bei Medikamenten, max. 60 Wörter", () => {
    const med: DarfIch = { ...alle[0], id: "med", kategorie: "medikament", erklaerung: "Höchstens 500 mg am Tag." };
    const lang: DarfIch = { ...alle[0], id: "lang", erklaerung: "wort ".repeat(61) };
    const q: Inhaltsquelle = { ...dateiQuelle, darfIch: () => [med, lang] };
    const f = inhaltsfehler(q).join("\n");
    expect(f).toMatch(/keine Dosierungen/);
    expect(f).toMatch(/mehr als 60 Wörter/);
  });
  test("normalisieren", () => {
    expect(normalisieren("Darf ich Brie & Camembert?")).toBe("darf ich brie camembert");
  });
});
