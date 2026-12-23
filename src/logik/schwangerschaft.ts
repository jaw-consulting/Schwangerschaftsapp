import { Kalenderdatum, heute, plusTage, tagesnummer } from "./datum";

/** Naegele-Regel: Geburtstermin = erster Tag der letzten Periode + 280 Tage. */
export const TRAGZEIT_TAGE = 280;
/** Spätestens 42+0: danach ist eine Angabe nicht mehr plausibel. */
export const MAX_TAGE = 42 * 7;

export type Trimester = 1 | 2 | 3;

export type Stand = {
  /** Vollendete Schwangerschaftswochen (z. B. 14 bei "SSW 14+3"). */
  woche: number;
  /** Tage seit Beginn der aktuellen Woche (0–6). */
  tag: number;
  trimester: Trimester;
  /** Tage bis zum Geburtstermin (negativ = überschritten). */
  tageBisTermin: number;
};

export function terminAusPeriode(periode: Kalenderdatum): Kalenderdatum {
  return plusTage(periode, TRAGZEIT_TAGE);
}

/** Trimester nach im deutschsprachigen Raum üblicher Einteilung: bis 12+6, 13+0 bis 27+6, ab 28+0. */
export function trimesterFuer(woche: number): Trimester {
  if (woche < 13) return 1;
  if (woche < 28) return 2;
  return 3;
}

/** Länge der drei Trimester in Tagen und wie viel davon vorbei ist (0 bis 1). */
export function trimesterAnteile(tageBisTermin: number): { tage: number; anteil: number }[] {
  const vergangen = TRAGZEIT_TAGE - tageBisTermin;
  const grenzen = [0, 13 * 7, 28 * 7, TRAGZEIT_TAGE];
  return [0, 1, 2].map((i) => {
    const tage = grenzen[i + 1] - grenzen[i];
    return { tage, anteil: Math.min(1, Math.max(0, (vergangen - grenzen[i]) / tage)) };
  });
}

export function standAm(termin: Kalenderdatum, datum: Kalenderdatum): Stand {
  const tageBisTermin = tagesnummer(termin) - tagesnummer(datum);
  const vergangen = TRAGZEIT_TAGE - tageBisTermin;
  const tage = Math.max(0, vergangen);
  const woche = Math.floor(tage / 7);
  return { woche, tag: tage % 7, trimester: trimesterFuer(woche), tageBisTermin };
}

/** Höchste Woche, die die App anzeigt (bis "Baby ist da" gebaut ist, QA Q-4). */
export const LETZTE_ANZEIGEWOCHE = 42;

export function standAlsText(s: Stand): string {
  if (s.woche > LETZTE_ANZEIGEWOCHE || (s.woche === LETZTE_ANZEIGEWOCHE && s.tag > 0)) return `über SSW ${LETZTE_ANZEIGEWOCHE}`;
  return `SSW ${s.woche}+${s.tag}`;
}

/** Woche für Inhalte, Pfad und Sperren: nie über SSW 42. */
export function anzeigewoche(s: Stand): number {
  return Math.min(s.woche, LETZTE_ANZEIGEWOCHE);
}

export type Pruefergebnis = { ok: true } | { ok: false; grund: string };

/**
 * Plausibilität eines Geburtstermins: Die Schwangerschaft muss begonnen haben
 * (Termin höchstens 280 Tage entfernt) und darf nicht über 42+0 hinaus sein.
 */
export function pruefeTermin(termin: Kalenderdatum, datum: Kalenderdatum): Pruefergebnis {
  const tageBisTermin = tagesnummer(termin) - tagesnummer(datum);
  if (tageBisTermin > TRAGZEIT_TAGE) {
    return { ok: false, grund: "Dieser Termin liegt mehr als 40 Wochen in der Zukunft. Magst du ihn noch einmal prüfen?" };
  }
  if (TRAGZEIT_TAGE - tageBisTermin > MAX_TAGE) {
    return { ok: false, grund: "Dieser Termin liegt mehr als zwei Wochen zurück. Magst du ihn noch einmal prüfen?" };
  }
  return { ok: true };
}

/**
 * Woche, in der die Person eingestiegen ist: aus dem Zeitpunkt der Einwilligung und dem aktuellen Termin.
 * Wird nicht gespeichert, sondern berechnet; eine Terminänderung (S-3) verschiebt sie mit.
 */
export function einstiegswoche(termin: Kalenderdatum, einwilligungAm: string): number {
  const zeitpunkt = new Date(einwilligungAm);
  if (Number.isNaN(zeitpunkt.getTime())) return 0;
  return standAm(termin, heute(zeitpunkt)).woche;
}
