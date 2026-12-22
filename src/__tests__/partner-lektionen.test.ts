import { dateiQuelle, ERSTE_WOCHE, LETZTE_WOCHE, wochenpaket } from "../inhalte/quelle";
import { LAENDER } from "../inhalte/typen";

const partner = dateiQuelle.lektionen().filter((l) => l.zielgruppe === "partner");
const woerter = (t: string) => t.trim().split(/\s+/).length;
const texte = (l: (typeof partner)[number]) => [
  l.titel,
  l.lernziel,
  ...l.karten.map((k) => k.text),
  ...l.fragen.flatMap((f) => [f.erklaerung, ...(f.typ === "quiz" ? [f.frage, ...f.antworten] : [f.aussage])]),
];

describe("Lektionen für Partner:innen", () => {
  test("jede Woche und jedes Land hat 2 bis 3 Lektionen", () => {
    for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
      for (const land of LAENDER) {
        const n = wochenpaket(dateiQuelle, w, land, "partner").length;
        expect([w, land, n >= 2 && n <= 3]).toEqual([w, land, true]);
      }
    }
  });
  test.each(partner.map((l) => [l.id, l] as const))("%s hält den Redaktionsleitfaden ein", (_, l) => {
    expect(woerter(l.titel)).toBeLessThanOrEqual(6);
    expect(l.karten.length).toBeGreaterThanOrEqual(2);
    for (const k of l.karten) expect(woerter(k.text)).toBeLessThanOrEqual(40);
    if (!l.warnzeichen) {
      expect(l.fragen.length).toBeGreaterThanOrEqual(3);
      expect(l.fragen.length).toBeLessThanOrEqual(5);
    }
    // Die Erklärung steht nach richtiger und falscher Antwort (Q-39).
    for (const f of l.fragen) expect(f.erklaerung).not.toMatch(/^(Genau|Ja|Nein|Richtig|Falsch|Stimmt)\b/);
    expect(l.quellen?.some((q) => q.url && q.abgerufenAm)).toBe(true);
    expect(texte(l).join(" ")).not.toMatch(/ß/);
  });
  test("ausserhalb von Recht & Geld spricht kein Text nur Männer an (S-7)", () => {
    const nurMann = partner.filter((l) => l.thema !== "Recht & Geld" && /werdende[rn]? Vater|als (Mann|Vater|Papa)\b/i.test(texte(l).join(" ")));
    expect(nurMann.map((l) => l.id)).toEqual([]);
  });
  test("Blutung und Fruchtwasser kommen nur in Lektionen ohne Quiz vor, die den Notruf nennen", () => {
    const mit = partner.filter((l) => /blutung|blutet|fruchtwasser/i.test(l.karten.map((k) => k.text).join(" ")) && !/Fruchtwasser und die Lage/.test(l.karten.map((k) => k.text).join(" ")));
    expect(mit.length).toBeGreaterThan(0);
    for (const l of mit) {
      expect([l.id, l.warnzeichen]).toEqual([l.id, true]);
      expect(l.karten.map((k) => k.text).join(" ")).toMatch(/Notruf/);
    }
  });
});
