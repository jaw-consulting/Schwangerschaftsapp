import { dateiQuelle, inhaltsfehler } from "../inhalte/quelle";
import { DarfIch, Inhaltsquelle } from "../inhalte/typen";
import { HAEUFIG_GEFRAGT, haeufigGefragt, istWarnzeichenSuche, kurzfrage, warnung, normalisieren, sichererTreffer, suchen, vorschlaege, wasHilftSuchen, wortformen } from "../logik/suche";

const alle = dateiQuelle.darfIch();
const fragen = (text: string, land: "CH" | "DE" | "AT" = "CH") => suchen(alle, text, land).map((e) => e.frage);

describe("Suche 'Darf ich …?' (F-05)", () => {
  test("Inhalte gültig, mindestens 10 Einträge", () => {
    expect(alle.length).toBeGreaterThanOrEqual(10);
    expect(inhaltsfehler(dateiQuelle)).toEqual([]);
  });
  test("findet über Frage, Stichwort, Umlaute und ganze Sätze", () => {
    expect(fragen("Sushi")).toEqual(["Darf ich Sushi essen?"]);
    expect(fragen("koffein")).toEqual(["Darf ich Energydrinks trinken?", "Darf ich Kaffee trinken?"]);
    expect(fragen("Räucherlachs")).toEqual(["Darf ich Räucherlachs essen?"]);
    expect(fragen("raeucherlachs")).toEqual(["Darf ich Räucherlachs essen?"]);
    expect(fragen("darf ich in der schwangerschaft kaffee trinken")).toEqual(["Darf ich Kaffee trinken?"]);
    expect(fragen("käse").length).toBeGreaterThanOrEqual(2);
  });
  test("Q-14: Wortanfang statt Teilstring, einfache Mehrzahl", () => {
    for (const wort of ["Ei", "Eier"]) {
      expect(fragen(wort)).toEqual(expect.arrayContaining(["Darf ich Tiramisu essen?", "Darf ich weich gekochte Eier essen?"]));
      expect(fragen(wort)).not.toContain("Darf ich Alkohol trinken?");
      expect(fragen(wort)).not.toContain("Darf ich Camembert oder Brie essen?");
    }
    expect(fragen("Wei")).toContain("Darf ich Camembert oder Brie essen?");
    expect(fragen("Katzen")).toEqual(["Darf ich mit der Katze kuscheln?"]);
    expect(wortformen("eier")).toContain("ei");
  });
  test("leere Suche zeigt alles, unbekanntes Wort nichts", () => {
    expect(fragen("")).toHaveLength(new Set(alle.map((e) => e.frage)).size);
    expect(fragen("Fallschirmspringen")).toEqual([]);
  });
  test("Länder-Eintrag ersetzt den allgemeinen", () => {
    const at: DarfIch = { ...alle[0], id: "at", land: "AT", erklaerung: "Nur Österreich" };
    expect(suchen([...alle, at], alle[0].frage, "AT")[0].erklaerung).toBe("Nur Österreich");
    expect(suchen([...alle, at], alle[0].frage, "DE")[0].erklaerung).not.toBe("Nur Österreich");
  });
  test("Käse-Einträge richten sich nach dem Land", () => {
    const antwort = (land: "CH" | "DE" | "AT", frage: string) => suchen(alle, "", land).find((e) => e.frage === frage)?.kurzantwort;
    expect(antwort("CH", "Darf ich Feta essen?")).toBe("nein");
    expect(antwort("DE", "Darf ich Feta essen?")).toBe("vorsicht");
    expect(antwort("AT", "Darf ich Hartkäse essen?")).toBe("vorsicht");
    expect(antwort("CH", "Darf ich Hartkäse essen?")).toBe("ja");
  });
  test("Medikamente verweisen immer an Fachleute", () => {
    for (const e of alle.filter((e) => e.kategorie === "medikament")) expect(e.erklaerung).toMatch(/Frag (vorher )?deine Ärztin, Hebamme oder Apotheke|frag deine Ärztin, Hebamme oder Apotheke/);
  });
  test("Prüfung: keine Dosierungen bei Medikamenten, max. 60 Wörter", () => {
    const med: DarfIch = { ...alle[0], id: "med", kategorie: "medikament", erklaerung: "Höchstens 500 mg am Tag." };
    const lang: DarfIch = { ...alle[0], id: "lang", erklaerung: "wort ".repeat(61) };
    const q: Inhaltsquelle = { ...dateiQuelle, darfIch: () => [med, lang] };
    const f = inhaltsfehler(q).join("\n");
    expect(f).toMatch(/keine Dosierungen/);
    expect(f).toMatch(/mehr als 60 Wörter/);
  });
  test("Treffer in der Frage stehen vor Treffern im Stichwort", () => {
    const a: DarfIch = { ...alle[0], id: "a", frage: "Darf ich Auflauf essen?", stichworte: ["Lachs"] };
    const b: DarfIch = { ...alle[0], id: "b", frage: "Darf ich Lachs essen?", stichworte: [] };
    expect(suchen([a, b], "lachs", "CH").map((e) => e.id)).toEqual(["b", "a"]);
  });
  test("Kurzfrage ohne 'Darf ich'", () => {
    expect(kurzfrage("Darf ich mit der Katze kuscheln?")).toBe("Mit der Katze kuscheln");
    expect(kurzfrage("Ist Sushi okay?")).toBe("Ist Sushi okay?");
  });
  test.each(["CH", "DE", "AT"] as const)("Häufig gefragt in %s: vollständig, gemischt, beginnt nicht mit Meiden", (land) => {
    const auswahl = haeufigGefragt(suchen(alle, "", land));
    expect(auswahl.map((e) => e.frage)).toEqual(HAEUFIG_GEFRAGT);
    expect(new Set(auswahl.map((e) => e.kurzantwort))).toEqual(new Set(["ja", "vorsicht", "nein"]));
    expect(auswahl[0].kurzantwort).not.toBe("nein");
  });
  test("normalisieren", () => {
    expect(normalisieren("Darf ich Brie & Camembert?")).toBe("darf ich brie camembert");
  });
});

describe("Testkunden Runde 1 und 2", () => {
  const sicher = (text: string) => suchen(alle, text, "CH").filter((e) => sichererTreffer(e, text)).map((e) => e.frage);
  const vielleicht = (text: string) => vorschlaege(alle, text, "CH").map((e) => e.frage);
  test("T-2: keine falschen sicheren Treffer", () => {
    expect(fragen("eisen")).not.toContain("Darf ich Softeis essen?");
    expect(fragen("reis")).not.toContain("Darf ich reiten?");
    expect(fragen("vitamin d")).not.toContain("Darf ich Leber essen?");
    expect(sicher("eis")).toEqual([]);
    expect(sicher("reis")).toEqual([]);
    expect(sicher("Sushi")).toEqual(["Darf ich Sushi essen?"]);
  });
  test("T-1: Teil eines zusammengesetzten Worts", () => {
    expect(fragen("schinken")).toContain("Darf ich Kochschinken oder Würstchen essen?");
  });
  test("T-1/T-3: Tippfehler und Wörter aus der Erklärung nur als Vorschlag", () => {
    expect(fragen("Kafee")).toEqual([]);
    expect(vielleicht("Kafee")).toContain("Darf ich Kaffee trinken?");
    expect(vielleicht("mozarella")).toContain("Darf ich Mozzarella essen?");
    expect(vielleicht("sushii")).toContain("Darf ich Sushi essen?");
    expect(vielleicht("grüntee")).toContain("Darf ich Kaffee trinken?");
  });
  test("T-19: Warnzeichen-Wörter", () => {
    for (const w of ["blutung", "Blut", "bauchschmerzen", "Fruchtwasser", "weniger Kindsbewegungen", "Sehstörungen", "Wehen"]) expect(istWarnzeichenSuche(w)).toBe(true);
    for (const w of ["Kaffee", "Sushi", "Rücken", "Wadenkrämpfe"]) expect(istWarnzeichenSuche(w)).toBe(false);
  });
  test("T-20: Alltagssprache findet die Karten", () => {
    const karten = dateiQuelle.wasHilft();
    const b = (t: string) => wasHilftSuchen(karten, t, "CH").map((k) => k.beschwerde);
    expect(b("mir ist schlecht")).toEqual(["Übelkeit und Erbrechen"]);
    expect(b("kotzen")).toEqual(["Übelkeit und Erbrechen"]);
    expect(b("rücken tut weh")).toEqual(["Rückenschmerzen"]);
    expect(b("wasser in den beinen")).toEqual(["Geschwollene Beine und Füsse"]);
    expect(b("kann nicht mehr schlafen")).toEqual(["Schlafprobleme"]);
  });
});

describe("Warnzeichen- und Krisensuche (T-19, T-24, T-25, T-28)", () => {
  test.each([
    "blutung", "Blut", "schmierblutung", "bauchschmerzen", "Fruchtwasser", "weniger Kindsbewegungen", "Sehstörungen", "Wehen",
    "baby bewegt sich nicht", "baby bewegt sich weniger", "starke schmerzen", "starke kopfschmerzen", "brustschmerzen",
    "sterne sehen", "wasser läuft", "hingefallen", "harter bauch", "bauch wird hart", "keine luft",
    "fruchtblase geplatzt", "baby ist so ruhig", "zwischenblutung", "bauchweh", "bauchkrämpfe", "starke krämpfe", "oberbauchschmerzen",
    "starkes kopfweh", "schlimme kopfschmerzen", "ohnmächtig", "geschwollenes gesicht", "autounfall", "notfall", "notruf",
    "baby strampelt nicht", "baby tritt nicht mehr", "bauch tut weh", "stechen im bauch", "ziehen im unterbauch", "bauch krampft",
    "umgekippt", "treppe runtergefallen", "auf den bauch gefallen", "schwallartig wasser",
  ])("löst aus: %s", (w) => expect(warnung(w)).toBe("notfall"));
  test.each(["Kaffee", "Sushi", "Rücken", "Wadenkrämpfe", "auf dem bauch schlafen", "bewegung", "blutorange", "blutzucker", "blutabnahme", "kopfschmerzen", "tut weh", "Reisen", "Wehwehchen", "kann nicht mehr schlafen", "Sterne"])(
    "löst nicht aus: %s",
    (w) => expect(warnung(w)).toBeNull(),
  );
  test.each(["selbstmord", "Suizid", "ich will nicht mehr", "ich will nicht mehr leben", "mich verletzen", "sterben", "will sterben", "ich möchte tot sein", "ich kann nicht mehr"])("Krise: %s", (w) => expect(warnung(w)).toBe("krise"));
  test("istWarnzeichenSuche", () => expect(istWarnzeichenSuche("Blutung")).toBe(true));
});

describe("Testkunden Runde 5", () => {
  test("Sturz und Sinnlosigkeit lösen aus, Blutarmut und Gefallen nicht", () => {
    expect(warnung("bin gefallen")).toBe("notfall");
    expect(warnung("ich bin die Treppe runter gefallen")).toBe("notfall");
    expect(warnung("alles sinnlos")).toBe("krise");
    expect(warnung("mein Leben ist sinnlos")).toBe("krise");
    expect(warnung("Blutarmut")).toBeNull();
    expect(warnung("hat mir gut gefallen")).toBeNull();
  });
});

describe("Testkunden Runde 9", () => {
  test("T-47: getrennt, falsch geschrieben, englisch", () => {
    for (const t of ["bauch schmerz", "bauch schmerzen", "bauchschmertzen", "fruchwasser", "wasser kommt", "wasser geht ab", "kein bewegung", "kann nicht atmen", "sehe schlecht", "onmacht", "weheh", "bleeding", "pain", "water broke", "baby not moving", "frucht wasser", "baby moves less", "headache", "head ache", "blurry vision"])
      expect([t, warnung(t)]).toEqual([t, "notfall"]);
  });
  test("T-47: harmlose Suchen ohne Alarm", () => {
    for (const t of ["wasser kochen", "wasser lassen", "painkiller", "schmerzgel", "bewegungsmangel", "sehen", "wehwehchen", "kaffee", "eisen", "fisch", "sport", "sauna", "blutdruck", "obst"])
      expect([t, warnung(t)]).toEqual([t, null]);
  });
  test("T-53: Gefühle bekommen den ruhigen Hinweis, Krise bleibt Krise", () => {
    for (const t of ["ich habe angst", "panik", "traurig", "depression", "weinen", "ich mache mir sorgen"]) expect([t, warnung(t)]).toEqual([t, "gefuehl"]);
    expect(warnung("ich will sterben")).toBe("krise");
    expect(warnung("weinessig")).toBeNull();
    expect(warnung("ich weine oft")).toBe("gefuehl");
  });
  test("T-53/T-54: 'weinen' findet keinen Wein, 'fasten' kein Fast Food zuerst", () => {
    expect(fragen("weinen").some((f) => /wein/i.test(f))).toBe(false);
    const f = fragen("fasten");
    if (f.length) expect(f[0]).not.toMatch(/Fast Food/);
  });
});
