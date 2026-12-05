import laenderDatei from "../../content/laender.json";
import wochenDatei from "../../content/wochen.json";
import { Inhaltsquelle, Landinfo, LAENDER, Land, Pruefstatus, Wocheninhalt } from "./typen";

export const ERSTE_WOCHE = 4;
export const LETZTE_WOCHE = 42;

function pruefePruefstatus(e: Pruefstatus, wo: string) {
  if (e.status !== "entwurf" && e.status !== "geprueft") throw new Error(`${wo}: status ungültig`);
  if (e.status === "geprueft" && (!e.geprueftVon || !e.geprueftAm)) {
    throw new Error(`${wo}: geprüfte Inhalte brauchen "geprueftVon" und "geprueftAm"`);
  }
}

/** Prüft die Inhalte beim Laden, damit Fehler in der Inhaltsquelle sofort auffallen. */
export function pruefeInhalte(wochen: Wocheninhalt[], laender: Landinfo[]): void {
  for (const w of wochen) {
    const wo = `Woche ${w.woche} (${w.land})`;
    if (!Number.isInteger(w.woche) || w.woche < ERSTE_WOCHE || w.woche > LETZTE_WOCHE) throw new Error(`${wo}: Woche ausserhalb ${ERSTE_WOCHE}–${LETZTE_WOCHE}`);
    if (w.land !== "alle" && !LAENDER.includes(w.land)) throw new Error(`${wo}: Land ungültig`);
    if (!w.vergleich || !w.ueberblick) throw new Error(`${wo}: Text fehlt`);
    pruefePruefstatus(w, wo);
  }
  for (let woche = ERSTE_WOCHE; woche <= LETZTE_WOCHE; woche++) {
    if (!wochen.some((w) => w.woche === woche && w.land === "alle")) {
      throw new Error(`Woche ${woche}: Eintrag für "alle" Länder fehlt`);
    }
  }
  for (const land of LAENDER) {
    const l = laender.find((x) => x.code === land);
    if (!l) throw new Error(`Land ${land} fehlt`);
    if (!l.notruf) throw new Error(`Land ${land}: Notrufnummer fehlt`);
    pruefePruefstatus(l, `Land ${land}`);
  }
}

export const dateiQuelle: Inhaltsquelle = {
  wochen: () => wochenDatei.wochen as Wocheninhalt[],
  laender: () => laenderDatei.laender as Landinfo[],
};

/** Inhalt für eine Woche und ein Land. Länderspezifische Einträge gehen vor "alle". */
export function wocheninhalt(quelle: Inhaltsquelle, woche: number, land: Land): Wocheninhalt {
  const w = Math.min(LETZTE_WOCHE, Math.max(ERSTE_WOCHE, woche));
  const alle = quelle.wochen().filter((x) => x.woche === w);
  const treffer = alle.find((x) => x.land === land) ?? alle.find((x) => x.land === "alle");
  if (!treffer) throw new Error(`Kein Inhalt für Woche ${w}`);
  return treffer;
}

export function landinfo(quelle: Inhaltsquelle, land: Land): Landinfo {
  const l = quelle.laender().find((x) => x.code === land);
  if (!l) throw new Error(`Keine Länderdaten für ${land}`);
  return l;
}
