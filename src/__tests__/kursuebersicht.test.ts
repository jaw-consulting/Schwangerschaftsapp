import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wochenpaket } from "../inhalte";
import { kursuebersicht, minutenProWoche, nachThema } from "../logik/kursuebersicht";

const pakete = (rolle: "schwanger" | "partner") =>
  Array.from({ length: LETZTE_WOCHE - ERSTE_WOCHE + 1 }, (_, i) => ({ woche: ERSTE_WOCHE + i, lektionen: wochenpaket(inhalte, ERSTE_WOCHE + i, "CH", rolle) }));

describe("Kursübersicht vor dem Kauf", () => {
  test("zählt alle Lektionen der Rolle und teilt sie in drei Trimester", () => {
    const u = kursuebersicht(pakete("schwanger"));
    const summe = pakete("schwanger").reduce((n, p) => n + p.lektionen.length, 0);
    expect(u.anzahl).toBe(summe);
    expect(u.trimester.map((t) => t.nr)).toEqual([1, 2, 3]);
    expect(u.trimester[0].von).toBe(ERSTE_WOCHE);
    expect(u.trimester[1].von).toBe(13);
    expect(u.trimester[2].von).toBe(28);
    expect(u.themen.reduce((n, t) => n + t.anzahl, 0)).toBe(summe);
    expect(u.minuten).toBeGreaterThan(60);
  });

  test("Warnzeichen-Lektionen stehen nicht mit Titel da, nur als Hinweis", () => {
    const warn = pakete("schwanger").flatMap((p) => p.lektionen).filter((l) => l.warnzeichen);
    expect(warn.length).toBeGreaterThan(0);
    const u = kursuebersicht(pakete("schwanger"));
    const titel = u.trimester.flatMap((t) => t.wochen.flatMap((w) => w.titel.map((x) => x.titel)));
    for (const l of warn) expect(titel).not.toContain(l.titel);
    expect(u.trimester.some((t) => t.wochen.some((w) => w.warnThemen.length > 0))).toBe(true);
  });

  test("Partner:innen sehen ihre eigenen Lektionen", () => {
    const u = kursuebersicht(pakete("partner"));
    expect(u.anzahl).toBeGreaterThan(0);
    expect(u.anzahl).toBeLessThan(kursuebersicht(pakete("schwanger")).anzahl);
  });

  test("leere Wochen fallen weg, Dauer gut lesbar", () => {
    expect(kursuebersicht([{ woche: 5, lektionen: [] }]).trimester).toEqual([]);
    expect(minutenProWoche(kursuebersicht([]))).toBe(0);
    expect(minutenProWoche(kursuebersicht(pakete("schwanger")))).toBeGreaterThanOrEqual(1);
  });

  test("T-78: nach Thema filtern, Warnzeichen ohne Titel", () => {
    const u = kursuebersicht(pakete("schwanger"));
    const ern = nachThema(u, "Ernährung");
    expect(ern.reduce((n, w) => n + w.titel.length, 0)).toBe(
      pakete("schwanger").flatMap((p) => p.lektionen).filter((l) => l.thema === "Ernährung" && !l.warnzeichen).length,
    );
    expect(ern.every((w) => w.titel.every((x) => x.thema === "Ernährung"))).toBe(true);
    expect(nachThema(u, "gibt es nicht")).toEqual([]);
  });
});
