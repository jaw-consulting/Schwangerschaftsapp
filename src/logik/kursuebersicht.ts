import type { Lektion } from "../inhalte/typen";
import { dauerMinuten } from "./lektion";
import { trimesterFuer } from "./schwangerschaft";

/** T-77: Titel mit Thema, weil viele Titel allein wenig sagen. `warnThemen`: Themen der Warnzeichen-Lektionen dieser Woche (ohne Titel). */
export type UebersichtWoche = { woche: number; titel: { titel: string; thema: string }[]; warnThemen: string[]; anzahl: number };
export type UebersichtTrimester = { nr: 1 | 2 | 3; von: number; bis: number; wochen: UebersichtWoche[] };
export type Kursuebersicht = {
  anzahl: number;
  minuten: number;
  von: number;
  bis: number;
  themen: { thema: string; anzahl: number }[];
  trimester: UebersichtTrimester[];
};

/**
 * Wunsch Testkundschaft (Lea): vor dem Kauf sehen, was im ganzen Kurs steckt.
 * Nur Titel, keine Inhalte. Warnzeichen-Lektionen erscheinen nicht mit Titel (wie paketVorschau und T-61),
 * nur als Hinweis "und worauf du achten solltest", damit niemand schon Wochen vorher über Warnzeichen liest.
 */
export function kursuebersicht(pakete: { woche: number; lektionen: Lektion[] }[]): Kursuebersicht {
  const mitInhalt = pakete.filter((p) => p.lektionen.length > 0);
  const alle = mitInhalt.flatMap((p) => p.lektionen);
  const themen = new Map<string, number>();
  for (const l of alle) themen.set(l.thema, (themen.get(l.thema) ?? 0) + 1);
  const trimester: UebersichtTrimester[] = [];
  for (const p of mitInhalt) {
    const nr = trimesterFuer(p.woche);
    let t = trimester.find((x) => x.nr === nr);
    if (!t) trimester.push((t = { nr, von: p.woche, bis: p.woche, wochen: [] }));
    t.bis = p.woche;
    t.wochen.push({
      woche: p.woche,
      titel: p.lektionen.filter((l) => !l.warnzeichen).map((l) => ({ titel: l.titel, thema: l.thema })),
      warnThemen: [...new Set(p.lektionen.filter((l) => l.warnzeichen).map((l) => l.thema))],
      anzahl: p.lektionen.length,
    });
  }
  return {
    anzahl: alle.length,
    minuten: alle.reduce((n, l) => n + dauerMinuten(l), 0),
    von: mitInhalt[0]?.woche ?? 0,
    bis: mitInhalt[mitInhalt.length - 1]?.woche ?? 0,
    themen: [...themen].map(([thema, anzahl]) => ({ thema, anzahl })).sort((a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema)),
    trimester,
  };
}

/** T-78: nur die Wochen mit Lektionen zu diesem Thema, Warnzeichen weiter ohne Titel. */
export function nachThema(u: Kursuebersicht, thema: string): UebersichtWoche[] {
  return u.trimester
    .flatMap((t) => t.wochen)
    .map((w) => ({ ...w, titel: w.titel.filter((x) => x.thema === thema), warnThemen: w.warnThemen.filter((x) => x === thema) }))
    .filter((w) => w.titel.length > 0 || w.warnThemen.length > 0);
}

/** Minuten pro Wochenpaket im Schnitt, gerundet, mindestens 1. Sagt mehr als die Summe über 39 Wochen. */
export function minutenProWoche(u: Kursuebersicht): number {
  const wochen = u.trimester.reduce((n, t) => n + t.wochen.length, 0);
  return wochen ? Math.max(1, Math.round(u.minuten / wochen)) : 0;
}
